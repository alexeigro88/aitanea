// Crawl and deterministic measurements.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import robotsParser from "robots-parser";
import type { Browser, Page } from "playwright";
import { guardedContext, USER_AGENT_TOKEN } from "./browser";
import { COLLECT, FOCUS_PROBE, TAP_TARGETS } from "./page-scripts";
import { SourceRegistry } from "./sources";
import { isPublicHost } from "../lib/url-guard";
import { VIEWPORTS, type BlockedPage, type CrawledPage, type Evidence, type PageKind, type Screenshot, type Viewport } from "../lib/types";
import { getStore } from "../lib/store";

const require = createRequire(import.meta.url);
const AXE_SOURCE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

export const LIMITS = { pages: 15, keyPagesWithAxe: 6, navTimeoutMs: 25_000 };

export interface Collected {
  data: ReturnType<typeof emptyData>;
  ctaCandidates: Map<string, { mobile: Cta[]; desktop: Cta[]; vh: Record<Viewport, number> }>; // by page id
}

export interface Cta {
  text: string;
  top: number;
  w: number;
  h: number;
  filled: boolean;
  href: string | null;
}

interface PageData {
  title: string;
  text: string;
  links: { href: string; text: string }[];
  meta: Record<string, string | string[] | null>;
  forms: { method: string; action: string | null; inputs: string[]; hasPassword: boolean; hasTextarea: boolean; hasEmailOrTel: boolean; searchParam: string | null }[];
  ctas: (Cta & { score: number })[];
  cards: null | { count: number; missingPrice: number; missingImage: number; missingTitle: number; titles: string[]; hrefs: string[] };
  resultsText: string | null;
  viewportHeight: number;
  docHeight: number;
}

function emptyData() {
  return {};
}

const STORE_HOSTS = /^(apps\.apple\.com|play\.google\.com)$/;
const SKIP_EXT = /\.(pdf|zip|jpg|jpeg|png|gif|webp|svg|mp4|mp3|xml|json|rss|css|js|ico|dmg|exe|apk)(\?|$)/i;
const ACTION_RE = /\b(contact|call|message|chat|buy|add to (cart|bag|basket)|checkout|order|book|reserve|get started|start (free|now|trial)|sign ?up|try (it )?(free|now)|request (a )?demo|apply|get quote|write to seller|show phone)\b/i;

export function normaliseUrl(href: string): string | null {
  try {
    const u = new URL(href);
    u.hash = "";
    for (const p of [...u.searchParams.keys()]) if (/^(utm_|gclid|fbclid|ref$|ref_)/i.test(p)) u.searchParams.delete(p);
    let s = u.href;
    if (s.endsWith("/") && u.pathname !== "/") s = s.slice(0, -1);
    return s;
  } catch {
    return null;
  }
}

export function guessKind(url: string, data?: PageData, isHome = false): PageKind {
  const u = new URL(url);
  const p = u.pathname.toLowerCase();
  if (STORE_HOSTS.test(u.hostname)) return "store_listing";
  if (isHome || p === "/" || p === "") return "home";
  if (/^\/(docs|help|faq|support|guides?|kb|knowledge)\b/.test(p)) return "help";
  if (/(sign-?up|register|join|get-started|onboarding)/.test(p)) return "signup";
  if (data?.forms.some((f) => f.hasPassword) || /(log-?in|sign-?in|auth)\b/.test(p)) return "login";
  if (/(cart|checkout|basket|bag)\b/.test(p)) return "checkout";
  if (/(pricing|plans|price)\b/.test(p)) return "pricing";
  if (/\/search(\/|$)/.test(p) || /[?&](q|query|search|s|k)=/.test(u.search)) return "search";
  if (/(contact|support|demo|sales)\b/.test(p) || data?.forms.some((f) => f.hasTextarea)) return "contact";
  if (/(help|faq|docs|guide)\b/.test(p)) return "help";
  if (/(about|company|team|careers)\b/.test(p)) return "about";
  if (/(catalog|category|categories|shop|collections|browse|listings|products|apps|marketplace|integrations)\b/.test(p)) return "catalogue";
  if (/(features|product|solutions|how-it-works|use-cases|platform)\b/.test(p)) return "features";
  if (/^\/(blog|news|articles|changelog)\b/.test(p)) return "other";
  if (data?.cards && data.cards.count >= 8) return "catalogue";
  if (p.split("/").filter(Boolean).length >= 2 && /\d{3,}|-[a-z0-9]+-[a-z0-9]+/.test(p)) return "item";
  return "other";
}

const KIND_PRIORITY: Record<PageKind, number> = {
  home: 100, catalogue: 90, search: 85, item: 88, pricing: 86, features: 70, contact: 80, checkout: 75, signup: 78,
  login: 40, help: 45, about: 35, store_listing: 100, other: 20,
};

function isBotWall(title: string, text: string, status: number): boolean {
  return /just a moment|attention required|access denied|are you a robot|captcha/i.test(title) ||
    (status === 403 || status === 429) && text.length < 600;
}

export async function collect(opts: {
  jobId: string;
  browser: Browser;
  startUrl: URL;
  reg: SourceRegistry;
  evidence: Evidence;
  onProgress: (msg: string) => Promise<void>;
  deadline: number;
}): Promise<Collected["ctaCandidates"]> {
  const { jobId, browser, startUrl, reg, evidence, onProgress, deadline } = opts;
  const store = getStore();
  const log = evidence.requestLog;
  const desktopCtx = await guardedContext(browser, "desktop", log);
  const mobileCtx = await guardedContext(browser, "mobile", log);
  const ctaCandidates: Collected["ctaCandidates"] = new Map();
  let shotN = 0;

  formsByPage.clear();
  dataByPage.clear();
  try {
    // ---- robots.txt ----
    const robotsUrl = new URL("/robots.txt", startUrl).href;
    let robots = robotsParser(robotsUrl, "");
    let crawlDelay = 0;
    try {
      const res = await desktopCtx.request.get(robotsUrl, { timeout: 15_000, maxRedirects: 3 });
      const body = await res.text();
      evidence.robots = { url: robotsUrl, fetched: true, status: res.status() };
      if (res.status() >= 500) throw new Error(`robots.txt returned ${res.status()}`);
      if ((res.status() === 403 || res.status() === 429) && /just a moment|cf-chl|captcha/i.test(body)) {
        evidence.blocked.push({ url: robotsUrl, reason: "bot_protection", detail: "The site shows a bot check to automated visitors" });
        throw new BotWallError();
      }
      if (res.ok()) robots = robotsParser(robotsUrl, body);
      crawlDelay = Math.min(Number(robots.getCrawlDelay(USER_AGENT_TOKEN) ?? 0) || 0, 5);
    } catch (e) {
      if (e instanceof BotWallError) throw e;
      evidence.robots = { url: robotsUrl, fetched: false };
      throw new Error(`Could not read robots.txt (${(e as Error).message}). We only crawl sites whose robots.txt we can read.`);
    }
    const allowed = (u: string) => robots.isAllowed(u, USER_AGENT_TOKEN) !== false;

    const isStore = STORE_HOSTS.test(startUrl.hostname);
    evidence.isStoreListing = isStore;
    const bare = (h: string) => h.replace(/^www\./, "");
    const siteHost = bare(startUrl.hostname);
    const internal = (u: string) => {
      try {
        const x = new URL(u);
        return (x.protocol === "https:" || x.protocol === "http:") && bare(x.hostname) === siteHost;
      } catch {
        return false;
      }
    };

    // ---- crawl ----
    const desktop = await desktopCtx.newPage();
    const mobile = await mobileCtx.newPage();
    const visited = new Set<string>();
    const queue = new Map<string, { depth: number; hint: PageKind }>();
    const kindCount: Partial<Record<PageKind, number>> = {};
    const start = normaliseUrl(startUrl.href)!;
    queue.set(start, { depth: 0, hint: isStore ? "store_listing" : "home" });
    let axeRuns = 0;
    let cardPages = 0;
    const axeKinds = new Set<string>();
    const maxPages = isStore ? 1 : LIMITS.pages;

    const pick = () => {
      let best: [string, { depth: number; hint: PageKind }] | null = null;
      let bestScore = -Infinity;
      for (const [u, q] of queue) {
        const score = KIND_PRIORITY[q.hint] - 45 * (kindCount[q.hint] ?? 0) - 4 * q.depth;
        if (score > bestScore) {
          bestScore = score;
          best = [u, q];
        }
      }
      if (best) queue.delete(best[0]);
      return best;
    };

    while (evidence.pages.length < maxPages && Date.now() < deadline) {
      const next = pick();
      if (!next) break;
      const [url, { depth, hint }] = next;
      if (visited.has(url)) continue;
      visited.add(url);
      if (!allowed(url)) {
        evidence.blocked.push({ url, reason: "robots", detail: "Disallowed by robots.txt" });
        continue;
      }
      if (!(await isPublicHost(new URL(url).hostname))) {
        evidence.blocked.push({ url, reason: "unsafe" });
        continue;
      }
      await onProgress(`${evidence.pages.length + 1} of up to ${maxPages} pages: ${new URL(url).pathname}`);
      if (crawlDelay) await new Promise((r) => setTimeout(r, crawlDelay * 1000));

      const loaded = await load(desktop, url);
      if (!loaded.ok) {
        evidence.blocked.push({ url, reason: loaded.timeout ? "timeout" : "http_error", detail: loaded.detail });
        if (evidence.pages.length === 0) throw new Error(`The start page could not be opened (${loaded.detail}).`);
        continue;
      }
      const finalUrl = normaliseUrl(desktop.url()) ?? url;
      if (finalUrl !== url && (!internal(finalUrl) && !isStore)) {
        evidence.blocked.push({ url, reason: "http_error", detail: `Redirects off-site to ${finalUrl}` });
        continue;
      }
      if (finalUrl !== url && visited.has(finalUrl) && evidence.pages.length > 0) continue;
      visited.add(finalUrl);
      const d = (await desktop.evaluate(COLLECT)) as PageData;
      if (isBotWall(d.title, d.text, loaded.status)) {
        evidence.blocked.push({ url, reason: "bot_protection", detail: d.title });
        if (evidence.pages.length === 0) throw new BotWallError();
        continue;
      }
      const isHome = evidence.pages.length === 0;
      let kind = isStore ? "store_listing" : guessKind(finalUrl, d, isHome);
      if (hint === "item" && kind === "other") kind = "item";
      const pageId = `pg${evidence.pages.length + 1}`;
      const loginWall = kind === "login" && hint !== "login";
      if (loginWall) evidence.blocked.push({ url, reason: "login", detail: `Redirected to a sign-in page (${finalUrl})` });
      kindCount[kind as PageKind] = (kindCount[kind as PageKind] ?? 0) + 1;

      const page: CrawledPage = {
        id: pageId,
        url,
        finalUrl,
        status: loaded.status,
        title: d.title,
        kind: kind as PageKind,
        depth,
        links: [],
        text: d.text,
        fetchedAt: new Date().toISOString(),
        loginWall,
      };
      const pgSource = reg.page(finalUrl, `${d.title || finalUrl} (${kind})`, page.fetchedAt);

      // Screenshots: first screen at 1440 and 390.
      const shoot = async (p: Page, viewport: Viewport, kindShot: Screenshot["kind"]) => {
        const id = `s${++shotN}`;
        const vp = VIEWPORTS[viewport];
        const buf = kindShot === "first_screen"
          ? await p.screenshot({ type: "jpeg", quality: 70 })
          : await p.screenshot({ type: "jpeg", quality: 60, fullPage: true, clip: { x: 0, y: 0, width: vp.width, height: Math.min(d.docHeight || vp.height, vp.height * 4) } }).catch(() => p.screenshot({ type: "jpeg", quality: 60 }));
        const file = `${jobId}/shots/${id}.jpg`;
        const publicUrl = await store.putFile(file, buf, "image/jpeg");
        const s: Screenshot = { id, pageId, url: finalUrl, viewport, kind: kindShot, file, publicUrl };
        evidence.screenshots.push(s);
        return s;
      };
      await shoot(desktop, "desktop", "first_screen");

      // Mobile pass.
      const m = await load(mobile, finalUrl);
      let mData: PageData | null = null;
      if (m.ok) {
        mData = (await mobile.evaluate(COLLECT)) as PageData;
        await shoot(mobile, "mobile", "first_screen");
        if (isHome) await shoot(mobile, "mobile", "full_page");
      }
      ctaCandidates.set(pageId, {
        desktop: d.ctas,
        mobile: mData?.ctas ?? [],
        vh: { desktop: d.viewportHeight, mobile: mData?.viewportHeight ?? VIEWPORTS.mobile.height },
      });

      // ---- per-page measurements ----
      const label = (what: string) => `${what}, ${kind} page`;
      if (isHome) {
        const keys = ["title", "description", "canonical", "ogTitle", "ogDescription", "ogImage", "twitterCard", "viewport", "lang"] as const;
        const missing = keys.filter((k) => !d.meta[k]);
        reg.measurement(`Missing meta and OG tags on the home page (checked: ${keys.join(", ")}; missing: ${missing.join(", ") || "none"})`, missing.length, "count", { url: finalUrl, viewport: "desktop", method: "Read from the page head" });
        const h1 = (d.meta.h1 as string[]) ?? [];
        reg.measurement(`Visible H1 headings on the home page (${h1.map((h) => `"${h}"`).join(", ") || "none"})`, h1.length, "count", { url: finalUrl, viewport: "desktop", method: "Counted visible h1 elements" });
      }

      if (m.ok && axeRuns < LIMITS.keyPagesWithAxe && kind !== "login" && (isHome || kind !== "other") && !axeKinds.has(kind)) {
        axeRuns++;
        axeKinds.add(kind);
        await measureA11y(mobile, finalUrl, kind, reg, label);
        if (isHome) await measureFocus(mobile, finalUrl, reg);
      }

      if (d.cards && d.cards.count >= 6 && (kind === "catalogue" || kind === "search" || kind === "home") && cardPages < 2) {
        cardPages++;
        const c = d.cards;
        const pct = (x: number) => (x / c.count) * 100;
        reg.measurement(label("Cards checked for key fields"), c.count, "count", { url: finalUrl, viewport: "desktop", method: "Largest group of repeated card elements with links" });
        reg.measurement(label("Share of cards without a visible price"), pct(c.missingPrice), "percent", { url: finalUrl, viewport: "desktop", method: `Cards with no currency amount in their text (${c.missingPrice} of ${c.count})` });
        reg.measurement(label("Share of cards without an image"), pct(c.missingImage), "percent", { url: finalUrl, viewport: "desktop", method: `Cards with no img, picture or background image (${c.missingImage} of ${c.count})` });
        reg.measurement(label("Share of cards without a title"), pct(c.missingTitle), "percent", { url: finalUrl, viewport: "desktop", method: `Cards with no heading or link text (${c.missingTitle} of ${c.count})` });
        for (const h of c.hrefs) {
          const n = normaliseUrl(h);
          if (n && internal(n) && !visited.has(n) && !queue.has(n)) queue.set(n, { depth: depth + 1, hint: "item" });
        }
      }
      void pgSource;

      // ---- links ----
      const links = new Set<string>();
      for (const l of d.links) {
        const n = normaliseUrl(l.href);
        if (!n || !internal(n) || SKIP_EXT.test(n)) continue;
        links.add(n);
        if (!visited.has(n) && !queue.has(n) && depth < 3) {
          let h = guessKind(n);
          if (/(log ?in|sign ?in)/i.test(l.text)) h = "login";
          if (/(sign ?up|register|get started)/i.test(l.text)) h = "signup";
          if (/pricing|plans/i.test(l.text)) h = "pricing";
          if (/contact/i.test(l.text)) h = "contact";
          queue.set(n, { depth: depth + 1, hint: h });
        }
      }
      page.links = [...links];
      evidence.pages.push(page);

      // Keep the forms description for search and contact detection.
      formsByPage.set(pageId, d.forms);
      dataByPage.set(pageId, { d, m: mData });
    }

    // ---- steps to contact or purchase (shortest click path over crawled links) ----
    measureSteps(evidence, reg);

    // ---- typo search ----
    if (!isStore && Date.now() < deadline) await measureTypoSearch(mobile, evidence, reg, allowed, internal, async (p) => {
      const id = `s${++shotN}`;
      const file = `${jobId}/shots/${id}.jpg`;
      const buf = await p.screenshot({ type: "jpeg", quality: 70 });
      const publicUrl = await store.putFile(file, buf, "image/jpeg");
      const pageId = "search";
      evidence.screenshots.push({ id, pageId, url: p.url(), viewport: "mobile", kind: "first_screen", file, publicUrl });
    });
  } finally {
    await desktopCtx.close().catch(() => {});
    await mobileCtx.close().catch(() => {});
  }
  return ctaCandidates;
}

export class BotWallError extends Error {
  constructor() {
    super("The site shows a bot check to automated visitors, so we cannot open its pages. We do not bypass bot protection.");
  }
}

const formsByPage = new Map<string, PageData["forms"]>();
const dataByPage = new Map<string, { d: PageData; m: PageData | null }>();
export function pageData(pageId: string) {
  return dataByPage.get(pageId);
}

async function load(p: Page, url: string): Promise<{ ok: boolean; status: number; timeout?: boolean; detail?: string }> {
  try {
    const res = await p.goto(url, { waitUntil: "domcontentloaded", timeout: LIMITS.navTimeoutMs });
    await p.waitForLoadState("networkidle", { timeout: 6_000 }).catch(() => {});
    await p.waitForTimeout(700);
    const status = res?.status() ?? 0;
    if (status >= 400 && status !== 403 && status !== 429) return { ok: false, status, detail: `HTTP ${status}` };
    return { ok: true, status };
  } catch (e) {
    const msg = (e as Error).message.split("\n")[0];
    return { ok: false, status: 0, timeout: /timeout/i.test(msg), detail: msg.slice(0, 160) };
  }
}

async function measureA11y(p: Page, url: string, kind: string, reg: SourceRegistry, label: (s: string) => string) {
  try {
    await p.evaluate(AXE_SOURCE);
    const res = (await p.evaluate(`axe.run(document, { runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"] }, resultTypes: ["violations"] }).then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, ratios: v.id === "color-contrast" ? v.nodes.map(n => (n.any[0] && n.any[0].data && n.any[0].data.contrastRatio) || null).filter(Boolean) : [] })))`)) as { id: string; impact: string; help: string; nodes: number; ratios: number[] }[];
    const method = "axe-core 4 (WCAG 2.2 A and AA rules) on the mobile viewport";
    const byId = new Map(res.map((v) => [v.id, v]));
    const contrast = byId.get("color-contrast");
    reg.measurement(label("Text elements failing WCAG AA contrast"), contrast?.nodes ?? 0, "count", { url, viewport: "mobile", method });
    if (contrast?.ratios.length) reg.measurement(label("Lowest text contrast ratio found"), Math.min(...contrast.ratios), "ratio", { url, viewport: "mobile", method: `${method}; AA needs 4.5:1 for body text` });
    reg.measurement(label("Images without alt text"), byId.get("image-alt")?.nodes ?? 0, "count", { url, viewport: "mobile", method });
    reg.measurement(label(`Accessibility rules failed (${res.map((v) => v.id).join(", ") || "none"})`), res.length, "count", { url, viewport: "mobile", method });
    const tap = (await p.evaluate(TAP_TARGETS)) as { total: number; under24: number; under44: number };
    const tm = "Bounding boxes of visible interactive elements at 390 px; inline text links exempt";
    reg.measurement(label("Interactive elements checked for tap size"), tap.total, "count", { url, viewport: "mobile", method: tm });
    reg.measurement(label("Tap targets smaller than 24 by 24 px (WCAG 2.2 AA minimum)"), tap.under24, "count", { url, viewport: "mobile", method: tm });
    reg.measurement(label("Tap targets smaller than 44 by 44 px (platform guideline)"), tap.under44, "count", { url, viewport: "mobile", method: tm });
    void kind;
  } catch (e) {
    console.warn("a11y measurement failed", url, (e as Error).message);
  }
}

async function measureFocus(p: Page, url: string, reg: SourceRegistry) {
  try {
    await p.evaluate("window.scrollTo(0,0); document.activeElement && document.activeElement.blur && document.activeElement.blur()");
    let checked = 0;
    let invisible = 0;
    for (let i = 0; i < 20; i++) {
      await p.keyboard.press("Tab");
      const r = (await p.evaluate(FOCUS_PROBE)) as null | { visible: boolean; offscreen?: boolean };
      if (!r) continue;
      if (r.offscreen) continue;
      checked++;
      if (!r.visible) invisible++;
    }
    if (checked) {
      const method = "Pressed Tab up to 20 times (no Enter, no clicks) and compared each element's focused and unfocused styles";
      reg.measurement("Elements reached by keyboard on the home page", checked, "count", { url, viewport: "mobile", method });
      reg.measurement("Of those, elements with no visible focus indicator", invisible, "count", { url, viewport: "mobile", method });
    }
  } catch (e) {
    console.warn("focus measurement failed", (e as Error).message);
  }
}

function measureSteps(evidence: Evidence, reg: SourceRegistry) {
  const pages = evidence.pages;
  if (!pages.length) return;
  const byUrl = new Map<string, CrawledPage>();
  for (const p of pages) {
    byUrl.set(p.url, p);
    byUrl.set(p.finalUrl, p);
  }
  const isTarget = (p: CrawledPage) => {
    const pd = dataByPage.get(p.id);
    if (!pd) return null;
    const ctas = [...(pd.m?.ctas ?? []), ...pd.d.ctas].filter((c) => ACTION_RE.test(c.text));
    if (pd.d.forms.some((f) => f.method === "post" && (f.hasTextarea || f.hasEmailOrTel) && !f.hasPassword)) return "a contact form";
    if (p.kind === "checkout") return "the checkout page";
    return ctas.length ? `the "${ctas[0].text}" action` : null;
  };
  const home = pages[0];
  const prev = new Map<string, string | null>([[home.id, null]]);
  const queue = [home];
  let found: { page: CrawledPage; what: string } | null = null;
  while (queue.length) {
    const p = queue.shift()!;
    const what = isTarget(p);
    if (what) {
      found = { page: p, what };
      break;
    }
    for (const l of p.links) {
      const q = byUrl.get(l);
      if (q && !prev.has(q.id)) {
        prev.set(q.id, p.id);
        queue.push(q);
      }
    }
  }
  if (!found) {
    evidence.measurementNotes.push("Steps to contact or purchase: Not measured. No contact or purchase action was found on the crawled public pages.");
    return;
  }
  const path: CrawledPage[] = [];
  for (let id: string | null = found.page.id; id; id = prev.get(id) ?? null) path.unshift(pages.find((x) => x.id === id)!);
  const steps = path.length - 1 + 1; // clicks between pages plus the action itself
  reg.measurement(
    `Clicks from the home page to the first contact or purchase action (${path.map((p) => new URL(p.finalUrl).pathname).join(" → ")}, then ${found.what})`,
    steps,
    "steps",
    { url: found.page.finalUrl, viewport: "desktop", method: "Shortest path over links between crawled public pages; nothing was clicked or submitted" },
  );
}

async function measureTypoSearch(
  p: Page,
  evidence: Evidence,
  reg: SourceRegistry,
  allowed: (u: string) => boolean,
  internal: (u: string) => boolean,
  screenshot: (p: Page) => Promise<void>,
) {
  // Find a GET search URL pattern: a GET form with a search parameter.
  let pattern: { action: string; param: string } | null = null;
  for (const forms of formsByPage.values()) {
    const f = forms.find((x) => x.method === "get" && x.searchParam && x.action && internal(x.action));
    if (f) {
      pattern = { action: f.action!, param: f.searchParam! };
      break;
    }
  }
  if (!pattern) {
    for (const pg of evidence.pages) {
      const m = pg.links.map((l) => new URL(l)).find((u) => internal(u.href) && /search/.test(u.pathname) && [...u.searchParams.keys()].some((k) => /^(q|query|search|s|k|keyword)$/i.test(k)));
      if (m) {
        pattern = { action: `${m.origin}${m.pathname}`, param: [...m.searchParams.keys()].find((k) => /^(q|query|search|s|k|keyword)$/i.test(k))! };
        break;
      }
    }
  }
  if (!pattern) {
    evidence.measurementNotes.push("Typo search: Not measured. Site search is not available as a public GET address, and we never type into or submit forms.");
    return;
  }
  // Pick a real word from catalogue card titles.
  const titles = [...dataByPage.values()].flatMap((x) => x.d.cards?.titles ?? []);
  const word = titles.flatMap((t) => t.split(/\s+/)).map((w) => w.replace(/[^\p{L}]/gu, "")).filter((w) => w.length >= 5 && w.length <= 12).sort((a, b) => b.length - a.length)[0];
  if (!word) {
    evidence.measurementNotes.push("Typo search: Not measured. No catalogue item title was found to build a test query from.");
    return;
  }
  const typo = word[0] + word[2] + word[1] + word.slice(3); // swap two letters
  const make = (q: string) => {
    const u = new URL(pattern!.action);
    u.searchParams.set(pattern!.param, q.toLowerCase());
    return u.href;
  };
  const results: Record<string, number | null> = {};
  for (const [k, q] of [["correct", word], ["typo", typo]] as const) {
    const url = make(q);
    if (!allowed(url)) {
      evidence.measurementNotes.push("Typo search: Not measured. The search address is disallowed by robots.txt.");
      return;
    }
    const r = await load(p, url);
    if (!r.ok) {
      evidence.measurementNotes.push(`Typo search: Not measured. The search page did not load (${r.detail}).`);
      return;
    }
    const d = (await p.evaluate(COLLECT)) as PageData;
    const fromText = d.resultsText ? Number(d.resultsText.replace(/[^\d]/g, "")) : null;
    results[k] = fromText ?? d.cards?.count ?? 0;
    if (k === "typo") await screenshot(p);
    results[`${k}Url`] = null;
    (results as Record<string, unknown>)[`${k}Href`] = url;
  }
  const method = `Opened the site's own search address directly (no typing, no form submission). Counted the results number shown on the page, or result cards on the first page.`;
  reg.measurement(`Search results for a real catalogue word "${word.toLowerCase()}"`, results.correct ?? 0, "count", { url: make(word), viewport: "mobile", method });
  reg.measurement(`Search results for the same word with two letters swapped, "${typo.toLowerCase()}"`, results.typo ?? 0, "count", { url: make(typo), viewport: "mobile", method });
}
