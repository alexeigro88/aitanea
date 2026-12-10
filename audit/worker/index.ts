// Queue worker: takes job ids from the queue and runs them one at a time.
import { getStore } from "../lib/store";
import { runJob } from "./pipeline";

const POLL_MS = 2000;
const HARD_LIMIT_MS = 20 * 60_000;

async function main() {
  const store = getStore();
  console.log("worker started");
  for (;;) {
    const id = await store.dequeue().catch((e) => {
      console.error("dequeue failed", e);
      return null;
    });
    if (!id) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      continue;
    }
    const job = await store.getJob(id);
    if (!job || job.status !== "queued") continue;
    console.log("job", id, job.input.url);
    let timer: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        runJob(job),
        new Promise((_, reject) => (timer = setTimeout(() => reject(new Error("The report took longer than the time limit.")), HARD_LIMIT_MS))),
      ]);
      console.log("job done", id);
    } catch (e) {
      console.error("job failed", id, e);
      job.status = "failed";
      job.error = (e as Error).message;
      job.finishedAt = new Date().toISOString();
      await store.saveJob(job).catch(() => {});
    } finally {
      clearTimeout(timer);
    }
  }
}

main();
