// Scripts evaluated inside the page. Kept as plain JS strings so the TS
// transpiler cannot inject helpers that do not exist in the page context.
// None of these click, type into, or submit anything.

/** Collects text, links, meta, forms, CTA candidates and catalogue cards. */
export const COLLECT = String.raw`(() => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05;
  };
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  const abs = (h) => { try { return new URL(h, location.href).href; } catch { return null; } };

  const links = [];
  for (const a of document.querySelectorAll("a[href]")) {
    const h = abs(a.getAttribute("href"));
    if (h && /^https?:/.test(h)) links.push({ href: h, text: clean(a.innerText || a.getAttribute("aria-label") || "").slice(0, 80) });
  }

  const meta = (sel, attr = "content") => { const el = document.querySelector(sel); return el ? clean(el.getAttribute(attr)) : null; };
  const metaTags = {
    title: clean(document.title) || null,
    description: meta('meta[name="description"]'),
    canonical: meta('link[rel="canonical"]', "href"),
    ogTitle: meta('meta[property="og:title"]'),
    ogDescription: meta('meta[property="og:description"]'),
    ogImage: meta('meta[property="og:image"]'),
    twitterCard: meta('meta[name="twitter:card"]'),
    viewport: meta('meta[name="viewport"]'),
    lang: document.documentElement.getAttribute("lang"),
    h1: Array.from(document.querySelectorAll("h1")).filter(vis).map((h) => clean(h.innerText)).slice(0, 3),
  };

  // Forms: described, never touched.
  const forms = Array.from(document.querySelectorAll("form")).map((f) => {
    const inputs = Array.from(f.querySelectorAll("input,textarea,select"));
    const names = inputs.map((i) => (i.getAttribute("type") || i.tagName).toLowerCase() + ":" + (i.getAttribute("name") || ""));
    return {
      method: (f.getAttribute("method") || "get").toLowerCase(),
      action: abs(f.getAttribute("action") || location.href),
      inputs: names.slice(0, 20),
      hasPassword: inputs.some((i) => i.type === "password"),
      hasTextarea: inputs.some((i) => i.tagName === "TEXTAREA"),
      hasEmailOrTel: inputs.some((i) => i.type === "email" || i.type === "tel"),
      searchParam: (inputs.find((i) => i.type === "search" || /^(q|query|search|s|k|keyword|keywords|term)$/i.test(i.getAttribute("name") || "")) || {}).name || null,
    };
  });

  // CTA candidates: visible buttons and button-like links, scored by size and fill.
  const vh = innerHeight;
  const ctas = [];
  for (const el of document.querySelectorAll('a,button,[role="button"],input[type="submit"],input[type="button"]')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    const text = clean(el.innerText || el.value || el.getAttribute("aria-label") || "");
    if (!text || text.length > 40) continue;
    const cs = getComputedStyle(el);
    const filled = cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
    const top = r.top + scrollY;
    const score = r.width * r.height * (filled ? 3 : 1) * (top < vh ? 1.5 : 1);
    ctas.push({ text, top: Math.round(top), w: Math.round(r.width), h: Math.round(r.height), filled: !!filled, href: el.href || null, score });
  }
  ctas.sort((a, b) => b.score - a.score);

  // Catalogue cards: the largest group of >= 6 siblings with the same signature that each contain a link.
  const sig = (el) => el.tagName + "." + Array.from(el.classList).filter((c) => !/\d/.test(c)).sort().join(".");
  let best = null;
  for (const parent of document.querySelectorAll("ul,ol,div,section,main")) {
    if (parent.closest("nav,footer,header,[role=navigation],[role=contentinfo],[role=banner],[role=menu],[role=tablist]")) continue;
    const kids = Array.from(parent.children).filter((k) => {
      if (!(k.querySelector("a[href]") || k.matches("a[href]")) || !vis(k)) return false;
      const r = k.getBoundingClientRect();
      return r.width >= 120 && r.height >= 60 && clean(k.innerText).length >= 15;
    });
    if (kids.length < 6) continue;
    const groups = {};
    for (const k of kids) (groups[sig(k)] = groups[sig(k)] || []).push(k);
    for (const g of Object.values(groups)) {
      if (g.length >= 6 && (!best || g.length > best.length)) best = g;
    }
  }
  let cards = null;
  if (best) {
    const price = /([$€£¥₽₴]|\b(USD|EUR|GBP|MDL|lei|RUB|UAH|грн|руб)\b)\s?\d|\d[\d\s.,]*\s?([$€£¥₽₴]|\b(USD|EUR|GBP|MDL|lei|RUB|UAH|грн|руб)\b)/i;
    const items = best.slice(0, 60).map((c) => {
      const t = clean(c.innerText);
      const a = c.matches("a[href]") ? c : c.querySelector("a[href]");
      const title = clean((c.querySelector("h1,h2,h3,h4,[class*=title]") || a || c).innerText).slice(0, 120);
      return { hasPrice: price.test(t), hasImage: Array.from(c.querySelectorAll("img,picture,svg,[style*=background-image]")).some((e) => { const r = e.getBoundingClientRect(); return r.width >= 32 && r.height >= 32; }), hasTitle: title.length > 2, title, href: a ? abs(a.getAttribute("href")) : null };
    });
    cards = {
      count: items.length,
      missingPrice: items.filter((i) => !i.hasPrice).length,
      missingImage: items.filter((i) => !i.hasImage).length,
      missingTitle: items.filter((i) => !i.hasTitle).length,
      titles: items.map((i) => i.title).filter(Boolean).slice(0, 12),
      hrefs: items.map((i) => i.href).filter(Boolean).slice(0, 12),
    };
  }

  const resultsText = (clean(document.body.innerText).match(/(\d[\d\s,.]*)\s+(results|listings|ads|items|offers|products|объявлени\w*|anunțuri|rezultate)/i) || [])[0] || null;

  return {
    title: clean(document.title),
    text: clean(document.body ? document.body.innerText : "").slice(0, 8000),
    links,
    meta: metaTags,
    forms,
    ctas: ctas.slice(0, 8),
    cards,
    resultsText,
    viewportHeight: vh,
    docHeight: document.documentElement.scrollHeight,
  };
})()`;

/** Tap targets on the current viewport width (WCAG 2.2 AA 24px, platform 44px). */
export const TAP_TARGETS = String.raw`(() => {
  const els = Array.from(document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role="button"],[role="link"],[tabindex]:not([tabindex="-1"])'));
  let total = 0, under24 = 0, under44 = 0;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || cs.display === "none") continue;
    // Inline links inside running text are exempt in WCAG 2.5.8.
    if (el.tagName === "A" && cs.display === "inline" && el.parentElement && /^(P|LI|SPAN|TD)$/.test(el.parentElement.tagName) && (el.parentElement.innerText || "").length > (el.innerText || "").length + 20) continue;
    total++;
    if (r.width < 24 || r.height < 24) under24++;
    if (r.width < 44 || r.height < 44) under44++;
  }
  return { total, under24, under44 };
})()`;

/** After a real Tab key press: does the focused element show a visible focus indicator?
 * Compares its focused style with its style after blur. Blur keeps the sequential
 * focus starting point, so the next Tab moves on. */
export const FOCUS_PROBE = String.raw`(() => {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return { visible: true, offscreen: true };
  const pick = (cs) => [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.boxShadow, cs.backgroundColor, cs.borderColor, cs.color, cs.textDecorationLine].join("|");
  const focused = getComputedStyle(el);
  const a = pick(focused);
  const outline = focused.outlineStyle !== "none" && parseFloat(focused.outlineWidth) > 0;
  el.blur();
  const b = pick(getComputedStyle(el));
  return { visible: outline || a !== b, tag: el.tagName.toLowerCase(), text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40) };
})()`;
