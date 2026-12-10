// One audit job, end to end.
import { launchBrowser } from "./browser";
import { BotWallError, collect, pageData, type Cta } from "./collect";
import { runLighthouse } from "./lighthouse";
import { collectCompetitor } from "./competitors";
import { analyze, discoverCompetitors, hostOf, labelScreenshot, repair, ANALYSIS_MODEL, LABEL_MODEL, type AnalysisImage } from "./claude";
import { SourceRegistry } from "./sources";
import { buildReportSchema } from "../lib/schema";
import { validateReport } from "../lib/validate";
import { buildPlan } from "../lib/plan";
import { standaloneHtml } from "../lib/render/html";
import { renderMarkdown } from "../lib/render/md";
import { getStore, setStep } from "../lib/store";
import { assertSafeUrl } from "../lib/url-guard";
import type { Evidence, Job, PageKind, ReportDoc, Screenshot, ValidatorEntry, Viewport } from "../lib/types";

export const TIME_LIMIT_COLLECT_MS = 7 * 60_000; // crawl, measurements, Lighthouse, competitors

export async function runJob(job: Job): Promise<void> {
  const store = getStore();
  const t0 = Date.now();
  const deadline = t0 + TIME_LIMIT_COLLECT_MS;
  job.status = "running";
  job.startedAt = new Date().toISOString();
  await store.saveJob(job);

  const reg = new SourceRegistry();
  const input = job.input;
  const startUrl = await assertSafeUrl(input.url);
  const evidence: Evidence = {
    input,
    startedAt: job.startedAt,
    productUrl: startUrl.href,
    isStoreListing: false,
    robots: { url: "", fetched: false },
    pages: [],
    blocked: [],
    screenshots: [],
    sources: reg.sources,
    measurementNotes: [],
    competitors: [],
    requestLog: { allowed: 0, blockedNonGet: 0, blockedUnsafe: 0 },
  };
  if (input.goal) reg.user("Goal given by the user", input.goal);
  if (input.market) reg.user("Market or country given by the user", input.market);
  if (input.numbers) reg.user("Numbers given by the user", input.numbers);
  if (input.competitors?.length) reg.user("Competitors named by the user", input.competitors.join(", "));
  reg.target();

  const browser = await launchBrowser();
  let current: Parameters<typeof setStep>[1] = "robots";
  try {
    // ---- robots + crawl + measurements ----
    await setStep(job, "robots", "running");
    let robotsDone = false;
    const ctas = await collect({
      jobId: job.id,
      browser,
      startUrl,
      reg,
      evidence,
      deadline,
      onProgress: async (msg) => {
        if (!robotsDone) {
          robotsDone = true;
          await setStep(job, "robots", "done", evidence.robots.status ? `robots.txt read (HTTP ${evidence.robots.status})` : "robots.txt read");
          current = "crawl";
        }
        await setStep(job, "crawl", "running", msg);
      },
    });
    const productPages = evidence.pages.length;
    await setStep(job, "crawl", "done", `${productPages} pages opened, ${evidence.blocked.length} not opened`);
    current = "measure";
    await setStep(job, "measure", "done", `${reg.sources.filter((s) => s.type === "measurement").length} measurements`);

    // ---- Lighthouse ----
    current = "lighthouse";
    await setStep(job, "lighthouse", "running", "Home page, mobile and desktop");
    const home = evidence.pages[0];
    const key = evidence.pages.find((p) => ["catalogue", "pricing", "item", "search"].includes(p.kind) && p.id !== home.id);
    await runLighthouse(
      [
        { url: home.finalUrl, formFactor: "mobile", label: "home page, mobile" },
        { url: home.finalUrl, formFactor: "desktop", label: "home page, desktop" },
        ...(key ? [{ url: key.finalUrl, formFactor: "mobile" as const, label: `${key.kind} page, mobile` }] : []),
      ],
      reg,
      evidence.measurementNotes,
      deadline + 90_000,
    );
    await setStep(job, "lighthouse", "done");

    // ---- competitors ----
    current = "competitors";
    await setStep(job, "competitors", "running");
    const given = (input.competitors ?? []).map((s) => s.trim()).filter(Boolean).slice(0, 3);
    const givenUrls = given.filter((g) => /\.[a-z]{2,}/i.test(g) && !/\s/.test(g));
    const givenNames = given.filter((g) => !givenUrls.includes(g));
    const list: { name: string; url: string; origin: "user_provided" | "suggested"; why?: string }[] = givenUrls.map((u) => ({
      name: hostOf(u.startsWith("http") ? u : `https://${u}`) || u,
      url: u.startsWith("http") ? u : `https://${u}`,
      origin: "user_provided",
    }));
    if (list.length < 4 || givenNames.length) {
      const homeData = pageData(home.id)?.d;
      const found = await discoverCompetitors({
        productUrl: startUrl.href,
        title: home.title,
        description: `${homeData?.meta.description ?? ""}\n${home.text.slice(0, 1000)}`,
        market: input.market,
        known: given,
        want: Math.max(1, 4 - list.length),
      }).catch((e) => {
        evidence.measurementNotes.push(`Competitor search failed (${(e as Error).message.slice(0, 100)}).`);
        return { list: [], seenUrls: [] };
      });
      const own = hostOf(startUrl.href);
      for (const c of found.list) {
        if (list.length >= 5 || hostOf(c.url) === own || list.some((x) => hostOf(x.url) === hostOf(c.url))) continue;
        const named = givenNames.find((n) => n.toLowerCase().includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(n.toLowerCase()));
        list.push({ name: c.name, url: c.url, origin: named ? "user_provided" : "suggested", why: c.why });
      }
    }
    let shotCounter = evidence.screenshots.length;
    for (const [i, c] of list.entries()) {
      if (Date.now() > deadline + 120_000) {
        evidence.measurementNotes.push(`Competitor ${c.name}: page not opened, time limit reached.`);
        continue;
      }
      await setStep(job, "competitors", "running", `${i + 1} of ${list.length}: ${c.name}`);
      const ev = await collectCompetitor(c, {
        jobId: job.id,
        browser,
        reg,
        evidence,
        shotN: () => `s${++shotCounter + 1000}`,
      });
      evidence.competitors.push(ev);
    }
    await setStep(job, "competitors", "done", `${evidence.competitors.filter((c) => c.reachable).length} of ${evidence.competitors.length} competitor pages opened`);
  } catch (e) {
    await setStep(job, current, "failed", (e as Error).message);
    throw e instanceof BotWallError ? e : e;
  } finally {
    await browser.close().catch(() => {});
  }

  // ---- labels (Haiku) ----
  current = "label";
  await setStep(job, "label", "running");
  const firstScreens = evidence.screenshots.filter((s) => s.kind === "first_screen").slice(0, 30);
  await pool(firstScreens, 4, async (s) => {
    const buf = await store.getFile(s.file);
    if (!buf) return;
    const title = evidence.pages.find((p) => p.id === s.pageId)?.title ?? "";
    s.label = (await labelScreenshot(s, buf, title).catch(() => null)) ?? undefined;
  });
  measureCta(evidence, reg, ctaCache);
  await setStep(job, "label", "done", `${firstScreens.filter((s) => s.label).length} screenshots labelled`);

  // ---- analysis ----
  await setStep(job, "analyze", "running", "This usually takes a few minutes");
  const schema = buildReportSchema(reg.sources.map((s) => s.id), evidence.screenshots.map((s) => s.id));
  const images = await pickImages(evidence);
  let result = await analyze(evidenceText(evidence), images, schema).catch(async (e) => {
    await setStep(job, "analyze", "failed", (e as Error).message);
    throw e;
  });
  await setStep(job, "analyze", "done");

  // ---- validation ----
  await setStep(job, "validate", "running");
  const ctx = { sources: reg.sources, pages: evidence.pages, screenshotIds: evidence.screenshots.map((s) => s.id), extraNames: evidence.competitors.map((c) => c.name) };
  let v = validateReport(result.report, ctx);
  const allEntries: ValidatorEntry[] = [...v.entries];
  if (v.fatal.length) {
    await setStep(job, "validate", "running", `Fixing ${v.fatal.length} problems`);
    result = await repair(result, v.fatal, schema);
    v = validateReport(result.report, ctx);
    allEntries.push({ path: "repair", issue: "One repair pass was run", action: "fixed" }, ...v.entries);
  }
  if (v.fatal.length) {
    const msg = `The analysis did not pass validation: ${v.fatal.slice(0, 3).join("; ")}`;
    await setStep(job, "validate", "failed", msg);
    throw new Error(msg);
  }
  const dropped = allEntries.filter((e) => e.action.startsWith("dropped")).length;
  await setStep(job, "validate", "done", dropped ? `${dropped} unsourced statements removed` : "Every number has a source");

  // ---- render ----
  await setStep(job, "render", "running");
  const doc: ReportDoc = {
    id: job.id,
    generatedAt: new Date().toISOString(),
    input,
    productUrl: startUrl.href,
    report: v.report,
    sources: reg.sources,
    screenshots: evidence.screenshots,
    pages: evidence.pages.map(({ id, url, finalUrl, title, kind, fetchedAt, status }) => ({ id, url, finalUrl, title, kind, fetchedAt, status })),
    blocked: evidence.blocked,
    measurementNotes: evidence.measurementNotes,
    plan: buildPlan(v.report),
    validator: { entries: allEntries, ok: true },
    requestLog: evidence.requestLog,
    models: { analysis: ANALYSIS_MODEL, labels: LABEL_MODEL },
    durationSec: Math.round((Date.now() - t0) / 1000),
  };
  const files = await renderAndStore(doc);
  job.files = files;
  await setStep(job, "render", "done");
  job.status = "done";
  job.finishedAt = new Date().toISOString();
  await store.saveJob(job);
}

export async function renderAndStore(doc: ReportDoc) {
  const store = getStore();
  const json = await store.putFile(`${doc.id}/report.json`, JSON.stringify(doc, null, 2), "application/json");
  const md = await store.putFile(`${doc.id}/report.md`, renderMarkdown(doc), "text/markdown; charset=utf-8");
  const html = await store.putFile(`${doc.id}/report.html`, standaloneHtml(doc), "text/html; charset=utf-8");
  let pdf: string | undefined;
  try {
    const dataUris = new Map<string, string>();
    for (const s of doc.screenshots) {
      const b = await store.getFile(s.file);
      if (b) dataUris.set(s.id, `data:image/jpeg;base64,${b.toString("base64")}`);
    }
    const browser = await launchBrowser();
    try {
      const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
      await page.route("**/*", (r) => (r.request().url().startsWith("data:") ? r.continue() : r.abort()));
      await page.setContent(standaloneHtml(doc, { imageSrc: (s) => dataUris.get(s.id) ?? "" }), { waitUntil: "load" });
      const buf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" } });
      pdf = await store.putFile(`${doc.id}/report.pdf`, buf, "application/pdf");
    } finally {
      await browser.close();
    }
  } catch (e) {
    console.warn("PDF render failed", (e as Error).message);
  }
  return { json, md, html, pdf };
}

// ---------- helpers ----------

const ctaCache = new Map<string, unknown>();

function measureCta(evidence: Evidence, reg: SourceRegistry, _cache: Map<string, unknown>) {
  void _cache;
  const targets = evidence.pages.filter((p) => p.kind === "home" || p.kind === "pricing" || p.kind === "item").slice(0, 3);
  for (const p of targets) {
    const pd = pageData(p.id);
    if (!pd) continue;
    for (const viewport of ["mobile", "desktop"] as Viewport[]) {
      const list: Cta[] = viewport === "mobile" ? pd.m?.ctas ?? [] : pd.d.ctas;
      const vh = viewport === "mobile" ? pd.m?.viewportHeight ?? 844 : pd.d.viewportHeight;
      if (!list.length) continue;
      const label = evidence.screenshots.find((s) => s.pageId === p.id && s.viewport === viewport && s.kind === "first_screen")?.label;
      const want = label?.primary_cta_text?.trim().toLowerCase();
      const match = (want && list.find((c) => c.text.toLowerCase() === want)) || (want && list.find((c) => c.text.toLowerCase().includes(want) || want.includes(c.text.toLowerCase()))) || list[0];
      const screens = Math.floor((match.top + match.h) / vh);
      reg.measurement(
        `Screens to scroll before the primary CTA "${match.text}" is fully visible, ${p.kind} page (0 means it is on the first screen)`,
        screens,
        "screens",
        { url: p.finalUrl, viewport, method: `Primary CTA ${label?.primary_cta_text ? "named by the screenshot label and located in the DOM" : "chosen as the largest filled button"}; (top + height) / viewport height, rounded down` },
      );
      reg.measurement(`Primary CTA "${match.text}" size on the ${p.kind} page (height in px)`, match.h, "px", { url: p.finalUrl, viewport, method: "Bounding box of the CTA element" });
    }
  }
  // Visible blockers on the first screen (cookie banners, pop-ups) as page facts for the model.
}

async function pickImages(evidence: Evidence): Promise<AnalysisImage[]> {
  const store = getStore();
  const order: PageKind[] = ["home", "catalogue", "search", "item", "pricing", "contact", "signup", "checkout", "features", "store_listing", "help", "about", "login", "other"];
  const chosen: Screenshot[] = [];
  const productShots = evidence.screenshots.filter((s) => !s.pageId.startsWith("competitor:"));
  const pageKind = (s: Screenshot) => evidence.pages.find((p) => p.id === s.pageId)?.kind ?? "search";
  const sorted = [...productShots].sort((a, b) => order.indexOf(pageKind(a)) - order.indexOf(pageKind(b)));
  const home = sorted.filter((s) => s.pageId === evidence.pages[0]?.id);
  chosen.push(...home);
  for (const s of sorted) {
    if (chosen.length >= 14) break;
    if (!chosen.includes(s) && (s.viewport === "mobile" || chosen.filter((c) => c.pageId === s.pageId).length === 0)) chosen.push(s);
  }
  for (const c of evidence.competitors) {
    const s = evidence.screenshots.find((x) => c.screenshotIds.includes(x.id) && x.viewport === "desktop");
    if (s) chosen.push(s);
  }
  const out: AnalysisImage[] = [];
  for (const s of chosen) {
    const data = await store.getFile(s.file);
    if (!data) continue;
    const page = evidence.pages.find((p) => p.id === s.pageId);
    out.push({ id: s.id, caption: `${s.viewport} ${s.kind.replace("_", " ")}, ${page ? `${page.kind} page` : s.pageId}, ${s.url}`, data });
  }
  return out;
}

function evidenceText(evidence: Evidence): string {
  const productPages = evidence.pages.filter((p) => p.id.startsWith("pg"));
  const pageSource = (url: string) => evidence.sources.find((s) => s.type === "page" && s.url === url)?.id;
  const pkg = {
    user_input: {
      url: evidence.input.url,
      goal: evidence.input.goal ?? null,
      market: evidence.input.market ?? null,
      competitors: evidence.input.competitors ?? [],
      numbers: evidence.input.numbers ?? null,
    },
    product: { url: evidence.productUrl, is_store_listing: evidence.isStoreListing, robots_txt: evidence.robots },
    pages: productPages.map((p, i) => ({
      id: p.id,
      source_id: pageSource(p.finalUrl),
      url: p.finalUrl,
      kind: p.kind,
      title: p.title,
      login_wall: p.loginWall,
      screenshots: evidence.screenshots.filter((s) => s.pageId === p.id).map((s) => ({ id: s.id, viewport: s.viewport, kind: s.kind, label: s.label ?? null })),
      text: p.text.slice(0, i < 6 ? 2500 : 700),
    })),
    other_screenshots: evidence.screenshots.filter((s) => s.pageId === "search").map((s) => ({ id: s.id, url: s.url, viewport: s.viewport, note: "Search results page for the typo query", label: s.label ?? null })),
    measurements: evidence.sources.filter((s) => s.type === "measurement").map((s) => ({ source_id: s.id, label: s.label, value: s.value, unit: s.unit, display: s.display, url: s.url, viewport: s.viewport, method: s.method })),
    not_measured: evidence.measurementNotes,
    pages_not_opened: evidence.blocked.slice(0, 30),
    competitors: evidence.competitors.map((c) => ({
      name: c.name,
      url: c.url,
      origin: c.origin,
      why_suggested: c.why ?? null,
      source_id: c.sourceId,
      page_opened: c.reachable,
      screenshots: evidence.screenshots.filter((s) => c.screenshotIds.includes(s.id)).map((s) => ({ id: s.id, viewport: s.viewport, label: s.label ?? null })),
      text: c.text?.slice(0, 2000) ?? null,
    })),
    other_sources: evidence.sources.filter((s) => s.type === "user_input" || s.type === "target" || s.type === "public").map((s) => ({ source_id: s.id, type: s.type, label: s.label, text: s.text ?? null, url: s.url ?? null })),
    service_facts: {
      viewports: "mobile 390 px wide, desktop 1440 px wide",
      never_did: "log in, fill or submit forms, click buy or call",
      blocked_non_get_requests: evidence.requestLog.blockedNonGet,
    },
  };
  return `EVIDENCE PACKAGE (JSON)\n${JSON.stringify(pkg, null, 1)}`;
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift()!);
  }));
}
