// Lighthouse lab runs in the worker's own Chromium.
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";
import { launchBrowser } from "./browser";
import type { SourceRegistry } from "./sources";

const PORT = 9333;

export async function runLighthouse(
  runs: { url: string; formFactor: "mobile" | "desktop"; label: string }[],
  reg: SourceRegistry,
  notes: string[],
  deadline: number,
) {
  const browser = await launchBrowser([`--remote-debugging-port=${PORT}`]);
  try {
    for (const run of runs) {
      if (Date.now() > deadline - 60_000) {
        notes.push(`Lighthouse ${run.formFactor} on ${run.url}: Not measured. The report's time limit was reached.`);
        continue;
      }
      try {
        const result = await lighthouse(
          run.url,
          { port: PORT, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "seo", "best-practices"], maxWaitForLoad: 35_000 },
          run.formFactor === "desktop" ? desktopConfig : undefined,
        );
        const lhr = result?.lhr;
        if (!lhr) throw new Error("no result");
        if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
        const method = `Lighthouse ${lhr.lighthouseVersion}, ${run.formFactor} lab run (simulated throttling), single run`;
        const opts = { url: lhr.finalDisplayedUrl ?? run.url, viewport: run.formFactor, method } as const;
        const cat = (k: string, name: string) => {
          const s = lhr.categories[k]?.score;
          if (typeof s === "number") reg.measurement(`Lighthouse ${name} score, ${run.label}`, Math.round(s * 100), "score", opts);
        };
        cat("performance", "performance");
        cat("accessibility", "accessibility");
        cat("seo", "SEO");
        cat("best-practices", "best practices");
        const num = (id: string) => lhr.audits[id]?.numericValue;
        const lcp = num("largest-contentful-paint");
        if (typeof lcp === "number") reg.measurement(`Largest Contentful Paint (lab), ${run.label}`, Math.round(lcp), "ms", opts);
        const cls = num("cumulative-layout-shift");
        if (typeof cls === "number") reg.measurement(`Cumulative Layout Shift (lab), ${run.label}`, Math.round(cls * 1000) / 1000, "score", opts);
        const tbt = num("total-blocking-time");
        if (typeof tbt === "number") reg.measurement(`Total Blocking Time (lab), ${run.label}`, Math.round(tbt), "ms", opts);
        const weight = num("total-byte-weight");
        if (typeof weight === "number") reg.measurement(`Page weight in KB, ${run.label}`, Math.round(weight / 1024), "count", opts);
      } catch (e) {
        notes.push(`Lighthouse ${run.formFactor} on ${run.url}: Not measured (${(e as Error).message.slice(0, 120)}).`);
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
