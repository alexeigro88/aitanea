// Run one audit locally: npm run audit -- <url> [--goal "..."] [--market "..."] [--competitors a.com,b.com] [--numbers "..."]
import { getStore } from "../lib/store";
import { runJob } from "./pipeline";
import type { JobInput } from "../lib/types";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const url = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!url) {
  console.error("usage: npm run audit -- <url> [--goal ...] [--market ...] [--competitors a,b] [--numbers ...]");
  process.exit(1);
}
const input: JobInput = {
  url,
  goal: flag("goal"),
  market: flag("market"),
  competitors: flag("competitors")?.split(",").map((s) => s.trim()).filter(Boolean),
  numbers: flag("numbers"),
};
const store = getStore();
const job = await store.createJob(input);
console.log("job", job.id);
const timer = setInterval(async () => {
  const j = await store.getJob(job.id);
  const s = j?.steps.find((x) => x.state === "running");
  if (s) console.log(`  ${s.label}${s.detail ? `: ${s.detail}` : ""}`);
}, 5000);
try {
  await runJob(job);
  const j = await store.getJob(job.id);
  console.log("done", JSON.stringify(j?.files));
} catch (e) {
  console.error("failed:", (e as Error).message);
  const j = (await store.getJob(job.id))!;
  j.status = "failed";
  j.error = (e as Error).message;
  await store.saveJob(j);
  process.exitCode = 1;
} finally {
  clearInterval(timer);
}
