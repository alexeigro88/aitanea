// Per-IP limits: 3 reports per 24 hours, 1 active at a time.
export const LIMIT_PER_DAY = 3;

const memory = new Map<string, number[]>();

import { createHash } from "node:crypto";

/** IPs are only ever stored hashed. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "audit"}:${ip}`).digest("hex").slice(0, 32);
}

export async function checkRateLimit(rawIp: string): Promise<{ ok: boolean; reason?: string }> {
  const ip = hashIp(rawIp);
  if (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) {
    const { Ratelimit } = await import("@upstash/ratelimit");
    const { Redis } = await import("@upstash/redis");
    const redis = new Redis({
      url: (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)!,
      token: (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN)!,
    });
    const rl = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(LIMIT_PER_DAY, "24 h"), prefix: "rl:audit" });
    const r = await rl.limit(ip);
    if (!r.success) return { ok: false, reason: `You can run ${LIMIT_PER_DAY} reports per day. Try again tomorrow.` };
    const active = await redis.get<string>(`active:${ip}`);
    const activeJob = active ? await redis.get<{ status: string }>(`job:${active}`) : null;
    if (activeJob && (activeJob.status === "queued" || activeJob.status === "running")) return { ok: false, reason: "A report for you is already running. Wait for it to finish." };
    return { ok: true };
  }
  const now = Date.now();
  const list = (memory.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  if (list.length >= LIMIT_PER_DAY && process.env.NODE_ENV === "production") {
    return { ok: false, reason: `You can run ${LIMIT_PER_DAY} reports per day. Try again tomorrow.` };
  }
  list.push(now);
  memory.set(ip, list);
  return { ok: true };
}

export async function markActive(rawIp: string, jobId: string) {
  const ip = hashIp(rawIp);
  if (!(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)) return;
  const { Redis } = await import("@upstash/redis");
  const redis = new Redis({
    url: (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)!,
    token: (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN)!,
  });
  await redis.set(`active:${ip}`, jobId, { ex: 20 * 60 });
}
