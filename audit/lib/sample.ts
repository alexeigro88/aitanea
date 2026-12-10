import { promises as fs } from "node:fs";
import path from "node:path";
import type { ReportDoc } from "./types";

const DIR = path.join(process.cwd(), "public", "sample");

export async function loadSampleDoc(): Promise<ReportDoc | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(DIR, "report.json"), "utf8")) as ReportDoc;
  } catch {
    return null;
  }
}

/** The sample report plus its three callouts, resolved to plain text. */
export async function loadSample() {
  const doc = await loadSampleDoc();
  if (!doc) return null;
  const nums = new Map(doc.report.numbers.map((n) => [n.id, n]));
  const resolve = (t: string) => t.replace(/\{\{n:([A-Za-z0-9_-]+)\}\}/g, (_, id) => nums.get(id)?.display ?? "");
  const callouts = [doc.report.audit.costliest_1, doc.report.audit.costliest_2, doc.report.audit.costliest_3].map((c) => ({
    finding_id: c.finding_id,
    display: nums.get(c.number_id)?.display ?? "",
    text: resolve(c.headline),
  }));
  return { ...doc, callouts };
}
