// Storage: jobs, queue and files.
// Cloud mode: Upstash Redis (REST) + Vercel Blob. Local mode: filesystem under DATA_DIR.
import { promises as fs } from "node:fs";
import path from "node:path";
import { STEP_LABELS, type Job, type JobInput, type JobStep, type StepKey, type StepState } from "./types";

export interface Store {
  createJob(input: JobInput): Promise<Job>;
  getJob(id: string): Promise<Job | null>;
  saveJob(job: Job): Promise<void>;
  enqueue(id: string): Promise<void>;
  dequeue(): Promise<string | null>;
  putFile(key: string, data: Buffer | string, contentType: string): Promise<string>; // returns public URL
  getFile(key: string): Promise<Buffer | null>;
}

const STEPS: StepKey[] = ["robots", "crawl", "measure", "lighthouse", "competitors", "label", "analyze", "validate", "render"];
const JOB_TTL_SEC = 60 * 60 * 24 * 90;

export function newJobId(): string {
  const b = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(b, (x) => x.toString(36).padStart(2, "0")).join("").slice(0, 16);
}

function freshJob(input: JobInput): Job {
  return {
    id: newJobId(),
    input,
    status: "queued",
    steps: STEPS.map((key) => ({ key, label: STEP_LABELS[key], state: "pending" as StepState })),
    createdAt: new Date().toISOString(),
  };
}

export function isValidJobId(id: string): boolean {
  return /^[a-z0-9]{8,32}$/.test(id);
}

// ---------- local filesystem ----------

class FsStore implements Store {
  constructor(private dir: string) {}
  private p(...parts: string[]) {
    return path.join(this.dir, ...parts);
  }
  async createJob(input: JobInput) {
    const job = freshJob(input);
    await this.saveJob(job);
    return job;
  }
  async getJob(id: string) {
    if (!isValidJobId(id)) return null;
    try {
      return JSON.parse(await fs.readFile(this.p("jobs", `${id}.json`), "utf8")) as Job;
    } catch {
      return null;
    }
  }
  async saveJob(job: Job) {
    await fs.mkdir(this.p("jobs"), { recursive: true });
    const tmp = this.p("jobs", `${job.id}.json.tmp`);
    await fs.writeFile(tmp, JSON.stringify(job, null, 2));
    await fs.rename(tmp, this.p("jobs", `${job.id}.json`));
  }
  async enqueue(id: string) {
    await fs.mkdir(this.p("queue"), { recursive: true });
    await fs.writeFile(this.p("queue", `${Date.now()}-${id}`), id);
  }
  async dequeue() {
    await fs.mkdir(this.p("queue"), { recursive: true });
    const items = (await fs.readdir(this.p("queue"))).sort();
    for (const f of items) {
      try {
        const id = await fs.readFile(this.p("queue", f), "utf8");
        await fs.unlink(this.p("queue", f));
        return id;
      } catch {
        // taken by another worker
      }
    }
    return null;
  }
  async putFile(key: string, data: Buffer | string) {
    const file = this.p("files", key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, data);
    return `/api/files/${key}`;
  }
  async getFile(key: string) {
    if (key.includes("..")) return null;
    try {
      return await fs.readFile(this.p("files", key));
    } catch {
      return null;
    }
  }
}

// ---------- cloud: Upstash Redis + Vercel Blob ----------

class CloudStore implements Store {
  private redisP = import("@upstash/redis").then(
    ({ Redis }) =>
      new Redis({
        url: (process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)!,
        token: (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN)!,
      }),
  );
  async createJob(input: JobInput) {
    const job = freshJob(input);
    await this.saveJob(job);
    return job;
  }
  async getJob(id: string) {
    if (!isValidJobId(id)) return null;
    const r = await this.redisP;
    return ((await r.get<Job>(`job:${id}`)) as Job | null) ?? null;
  }
  async saveJob(job: Job) {
    const r = await this.redisP;
    await r.set(`job:${job.id}`, job, { ex: JOB_TTL_SEC });
  }
  async enqueue(id: string) {
    const r = await this.redisP;
    await r.lpush("jobs:pending", id);
  }
  async dequeue() {
    const r = await this.redisP;
    return ((await r.rpop<string>("jobs:pending")) as string | null) ?? null;
  }
  async putFile(key: string, data: Buffer | string, contentType: string) {
    const { put } = await import("@vercel/blob");
    const res = await put(`audits/${key}`, data, { access: "public", contentType, addRandomSuffix: true });
    const r = await this.redisP;
    await r.set(`file:${key}`, res.url, { ex: JOB_TTL_SEC });
    return res.url;
  }
  async getFile(key: string) {
    const r = await this.redisP;
    const url = await r.get<string>(`file:${key}`);
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
  }
}

let store: Store | null = null;
export function getStore(): Store {
  if (!store) {
    const cloud = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) && process.env.BLOB_READ_WRITE_TOKEN;
    store = cloud ? new CloudStore() : new FsStore(process.env.DATA_DIR ?? path.join(process.cwd(), ".data"));
  }
  return store;
}

export async function setStep(job: Job, key: StepKey, state: StepState, detail?: string) {
  const s = job.steps.find((x: JobStep) => x.key === key)!;
  s.state = state;
  if (detail !== undefined) s.detail = detail;
  await getStore().saveJob(job);
}
