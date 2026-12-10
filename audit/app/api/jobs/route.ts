import { NextResponse } from "next/server";
import { checkUrlSyntax, assertSafeUrl, UnsafeUrlError } from "@/lib/url-guard";
import { getStore } from "@/lib/store";
import { checkRateLimit, markActive } from "@/lib/ratelimit";
import type { JobInput } from "@/lib/types";

export const runtime = "nodejs";

const clip = (s: unknown, n: number) => (typeof s === "string" ? s.trim().slice(0, n) || undefined : undefined);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  let url: URL;
  try {
    url = checkUrlSyntax(String(body.url ?? ""));
    await assertSafeUrl(url.href);
  } catch (e) {
    const msg = e instanceof UnsafeUrlError ? e.message : "This link cannot be analyzed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const rl = await checkRateLimit(ip);
  if (!rl.ok) return NextResponse.json({ error: rl.reason }, { status: 429 });

  const competitors = Array.isArray(body.competitors)
    ? body.competitors.map((c) => clip(c, 200)).filter((c): c is string => Boolean(c)).slice(0, 3)
    : undefined;
  const input: JobInput = {
    url: url.href,
    goal: clip(body.goal, 300),
    market: clip(body.market, 120),
    competitors: competitors?.length ? competitors : undefined,
    numbers: clip(body.numbers, 600),
  };
  const store = getStore();
  const job = await store.createJob(input);
  await store.enqueue(job.id);
  await markActive(ip, job.id);
  return NextResponse.json({ id: job.id });
}
