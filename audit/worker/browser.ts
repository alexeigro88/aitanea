// Read-only browser: every non-GET/HEAD request and every request to a private
// address is aborted. No cookies or storage are kept between jobs.
import { chromium, type Browser, type BrowserContext } from "playwright";
import { isPublicHost } from "../lib/url-guard";
import { VIEWPORTS, type Evidence, type Viewport } from "../lib/types";

export const USER_AGENT_TOKEN = "ProductAuditBot";
const UA_SUFFIX = `${USER_AGENT_TOKEN}/1.0 (+read-only product audit; never submits forms)`;

export function proxyOption() {
  const p = process.env.HTTPS_PROXY || process.env.https_proxy;
  return p ? { server: p } : undefined;
}

export async function launchBrowser(extraArgs: string[] = []): Promise<Browser> {
  return chromium.launch({
    headless: true,
    proxy: proxyOption(),
    args: ["--disable-dev-shm-usage", ...extraArgs],
    ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  });
}

export async function guardedContext(
  browser: Browser,
  viewport: Viewport,
  log: Evidence["requestLog"],
): Promise<BrowserContext> {
  const vp = VIEWPORTS[viewport];
  const base = viewport === "mobile"
    ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
    : "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0 Safari/537.36";
  const ctx = await browser.newContext({
    viewport: vp,
    deviceScaleFactor: 1,
    isMobile: viewport === "mobile",
    hasTouch: viewport === "mobile",
    userAgent: `${base} ${UA_SUFFIX}`,
    acceptDownloads: false,
    serviceWorkers: "block",
    permissions: [],
    locale: "en-US",
  });
  await ctx.route("**/*", async (route) => {
    const req = route.request();
    const method = req.method();
    if (method !== "GET" && method !== "HEAD") {
      log.blockedNonGet++;
      return route.abort("blockedbyclient");
    }
    let u: URL;
    try {
      u = new URL(req.url());
    } catch {
      return route.abort("blockedbyclient");
    }
    if (u.protocol === "data:" || u.protocol === "blob:") return route.continue();
    if ((u.protocol !== "http:" && u.protocol !== "https:") || !(await isPublicHost(u.hostname))) {
      log.blockedUnsafe++;
      return route.abort("blockedbyclient");
    }
    log.allowed++;
    return route.continue();
  });
  // Never open popups; never let a page open dialogs that need an answer.
  ctx.on("page", (p) => {
    p.on("dialog", (d) => d.dismiss().catch(() => {}));
  });
  return ctx;
}
