import type { Source, Viewport } from "../lib/types";
import { formatNum } from "../lib/validate";
import type { NumUnit } from "../lib/types";

/** Registry of sources. Every number in the report must point to one of these. */
export class SourceRegistry {
  sources: Source[] = [];
  private counters: Record<string, number> = {};

  private next(prefix: string) {
    this.counters[prefix] = (this.counters[prefix] ?? 0) + 1;
    return `${prefix}${this.counters[prefix]}`;
  }

  measurement(
    label: string,
    value: number,
    unit: NumUnit,
    opts: { url?: string; viewport?: Viewport; method: string; display?: string },
  ): string {
    const id = this.next("m-");
    const v = Math.round(value * 100) / 100;
    this.sources.push({
      id,
      type: "measurement",
      label,
      value: v,
      unit,
      display: opts.display ?? formatNum(v, unit),
      url: opts.url,
      viewport: opts.viewport,
      method: opts.method,
      at: new Date().toISOString(),
    });
    return id;
  }

  page(url: string, label: string, at: string): string {
    const id = this.next("pg-");
    this.sources.push({ id, type: "page", label, url, at, method: "Opened in headless Chromium, read-only" });
    return id;
  }

  user(label: string, text: string): string {
    const id = this.next("u-");
    this.sources.push({ id, type: "user_input", label, text, method: "Entered by the user in the request form" });
    return id;
  }

  publicSource(label: string, url: string): string {
    const id = this.next("p-");
    this.sources.push({ id, type: "public", label, url, at: new Date().toISOString(), method: "Public web page found via web search" });
    return id;
  }

  target(): string {
    const existing = this.sources.find((s) => s.type === "target");
    if (existing) return existing.id;
    const id = "t-report";
    this.sources.push({
      id,
      type: "target",
      label: "Target set in this report before testing (thresholds and durations are fixed in advance, not adjusted later)",
      method: "Set by the analysis; checked by the validator",
    });
    return id;
  }
}
