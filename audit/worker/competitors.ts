// Competitor evidence: public home page only, robots.txt respected, no login.
import robotsParser from "robots-parser";
import type { Browser } from "playwright";
import { guardedContext, USER_AGENT_TOKEN } from "./browser";
import { COLLECT } from "./page-scripts";
import type { SourceRegistry } from "./sources";
import { checkUrlSyntax, isPublicHost } from "../lib/url-guard";
import { getStore } from "../lib/store";
import type { CompetitorEvidence, Evidence } from "../lib/types";

export async function collectCompetitor(
  c: { name: string; url: string; origin: CompetitorEvidence["origin"]; why?: string },
  ctx: { jobId: string; browser: Browser; reg: SourceRegistry; evidence: Evidence; shotN: () => string },
): Promise<CompetitorEvidence> {
  const { jobId, browser, reg, evidence } = ctx;
  const base: CompetitorEvidence = { name: c.name, url: c.url, origin: c.origin, why: c.why, sourceId: "", reachable: false, screenshotIds: [] };
  let url: URL;
  try {
    url = checkUrlSyntax(c.url);
    if (!(await isPublicHost(url.hostname))) throw new Error("unsafe");
  } catch {
    base.sourceId = reg.publicSource(`${c.name}: address could not be used`, c.url);
    return base;
  }
  const store = getStore();
  const fallback = (why: string) => {
    base.sourceId = reg.publicSource(`${c.name} (${why}; only the search result was used)`, url.href);
    return base;
  };
  for (const viewport of ["desktop", "mobile"] as const) {
    const context = await guardedContext(browser, viewport, evidence.requestLog);
    try {
      if (viewport === "desktop") {
        const robotsUrl = new URL("/robots.txt", url).href;
        const res = await context.request.get(robotsUrl, { timeout: 12_000 }).catch(() => null);
        if (!res || res.status() >= 500) return fallback("robots.txt could not be read");
        const body = await res.text();
        if (res.status() === 403 && /just a moment|cf-chl|captcha/i.test(body)) return fallback("site shows a bot check");
        const robots = robotsParser(robotsUrl, res.ok() ? body : "");
        if (robots.isAllowed(url.href, USER_AGENT_TOKEN) === false) return fallback("disallowed by robots.txt");
      }
      const page = await context.newPage();
      const r = await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 25_000 }).catch(() => null);
      if (!r || r.status() >= 400) return viewport === "desktop" ? fallback(`page returned ${r?.status() ?? "no response"}`) : base;
      await page.waitForLoadState("networkidle", { timeout: 6_000 }).catch(() => {});
      await page.waitForTimeout(600);
      const d = (await page.evaluate(COLLECT)) as { title: string; text: string };
      if (/just a moment|attention required|captcha/i.test(d.title)) return viewport === "desktop" ? fallback("site shows a bot check") : base;
      const id = ctx.shotN();
      const file = `${jobId}/shots/${id}.jpg`;
      const publicUrl = await store.putFile(file, await page.screenshot({ type: "jpeg", quality: 70 }), "image/jpeg");
      evidence.screenshots.push({ id, pageId: `competitor:${c.name}`, url: page.url(), viewport, kind: "first_screen", file, publicUrl });
      base.screenshotIds.push(id);
      if (viewport === "desktop") {
        base.reachable = true;
        base.text = d.text.slice(0, 2500);
        base.sourceId = reg.page(page.url(), `${c.name} home page (competitor)`, new Date().toISOString());
        evidence.pages.push({
          id: `cp${evidence.competitors.length + 1}`,
          url: url.href,
          finalUrl: page.url(),
          status: r.status(),
          title: d.title,
          kind: "home",
          depth: 0,
          links: [],
          text: d.text,
          fetchedAt: new Date().toISOString(),
          loginWall: false,
        });
      }
    } finally {
      await context.close().catch(() => {});
    }
  }
  return base;
}
