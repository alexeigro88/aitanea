// Report HTML, shared by the report page and the PDF export.
import {
  GAP_LABELS,
  HYP_KEYS,
  HYP_LABELS,
  JOURNEY_LABELS,
  type Finding,
  type GapKey,
  type Num,
  type ReportDoc,
  type Screenshot,
} from "../types";

export const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const REPORT_CSS = `
.rp{--ink:#111;--muted:#5c5c5c;--line:#e6e6e6;--surface:#f6f6f6;--tag:#ececec;--link:#0b57d0;
  font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  color:var(--ink);font-size:16px;line-height:24px;max-width:960px;margin:0 auto;padding:48px 24px 96px}
.rp *{box-sizing:border-box}
.rp a{color:var(--link);text-decoration:none}.rp a:hover{text-decoration:underline}
.rp a:focus-visible{outline:2px solid var(--link);outline-offset:2px;border-radius:2px}
.rp h1{font-size:40px;line-height:48px;font-weight:700;letter-spacing:-0.02em;margin:0 0 16px}
.rp h2{font-size:28px;line-height:36px;font-weight:700;letter-spacing:-0.01em;margin:0 0 24px}
.rp h3{font-size:20px;line-height:28px;font-weight:600;margin:0 0 8px}
.rp p{margin:0 0 16px}.rp ul,.rp ol{margin:0 0 16px;padding-left:24px}.rp li{margin:0 0 8px}
.rp .muted{color:var(--muted)}
.rp .meta{color:var(--muted);margin:0 0 24px}
.rp .actions{display:flex;gap:16px;flex-wrap:wrap;margin:0 0 48px}
.rp .btn{display:inline-block;padding:8px 16px;border:1px solid var(--link);border-radius:8px;font-weight:600;line-height:24px}
.rp .btn.primary{background:var(--link);color:#fff}
.rp section{padding:48px 0;border-top:1px solid var(--line)}
.rp .toc{columns:2;column-gap:32px;padding-left:24px;margin:0}
.rp .tag{display:inline-block;background:var(--tag);color:#3d3d3d;border-radius:4px;padding:0 8px;font-size:13px;line-height:24px;font-weight:500;margin-right:8px;vertical-align:middle}
.rp .callouts{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin:0 0 32px}
.rp .callout{background:var(--surface);border-radius:12px;padding:24px}
.rp .callout .big{font-size:48px;line-height:56px;font-weight:700;letter-spacing:-0.02em;margin:0 0 8px;display:block;color:var(--ink)}
.rp .callout .big a{color:inherit}
.rp .callout p{margin:0}
.rp .card{border:1px solid var(--line);border-radius:12px;padding:24px;margin:0 0 24px}
.rp .grid2{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.rp .finding{display:grid;grid-template-columns:1fr 200px;gap:24px;padding:16px 0;border-top:1px solid var(--line)}
.rp .finding:first-of-type{border-top:0}
.rp .shot{display:block;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--surface)}
.rp .shot img{display:block;width:100%;height:auto}
.rp .shot span{display:block;font-size:13px;line-height:16px;color:var(--muted);padding:8px}
.rp .num{font-weight:600}
.rp table{width:100%;border-collapse:collapse;margin:0 0 24px;font-size:15px;line-height:24px}
.rp th,.rp td{text-align:left;vertical-align:top;padding:8px 16px 8px 0;border-top:1px solid var(--line)}
.rp th{font-weight:600;color:var(--muted);font-size:13px}
.rp .step{margin:0 0 32px}
.rp .src{font-size:14px;line-height:24px}
.rp .src li{margin:0 0 8px}
.rp .assume{background:var(--surface);border-radius:8px;padding:16px;margin:0 0 16px}
.rp blockquote{margin:0 0 8px;padding-left:16px;border-left:3px solid var(--line);color:var(--muted)}
@media (max-width:767px){
  .rp{padding:32px 16px 64px}.rp h1{font-size:32px;line-height:40px}.rp h2{font-size:24px;line-height:32px}
  .rp .callouts,.rp .grid2{grid-template-columns:1fr}.rp .finding{grid-template-columns:1fr}.rp .toc{columns:1}
  .rp .callout .big{font-size:40px;line-height:48px}
  .rp table{display:block;overflow-x:auto}
}
@media print{.rp{padding:0;max-width:none}.rp .actions{display:none}.rp section{break-inside:auto}.rp .callout,.rp .finding,.rp .card{break-inside:avoid}}
`;

export interface RenderOpts {
  imageSrc?: (s: Screenshot) => string; // data URIs for PDF
  downloads?: { pdf?: string; md?: string };
}

export function renderReportHtml(doc: ReportDoc, opts: RenderOpts = {}): string {
  const r = doc.report;
  const nums = new Map<string, Num>(r.numbers.map((n) => [n.id, n]));
  const shots = new Map(doc.screenshots.map((s) => [s.id, s]));
  const findings = new Map<string, Finding & { step: string }>();
  for (const s of r.audit.steps) for (const f of s.findings) findings.set(f.id, { ...f, step: s.step });
  const imgSrc = opts.imageSrc ?? ((s: Screenshot) => s.publicUrl);

  const num = (id: string | null | undefined) => {
    const n = id ? nums.get(id) : undefined;
    return n ? `<a class="num" href="#src-${esc(n.source_id)}" title="Source: ${esc(n.source_id)}">${esc(n.display)}</a>` : "";
  };
  const prose = (t: string | null | undefined) => esc(t).replace(/\{\{n:([A-Za-z0-9_-]+)\}\}/g, (_, id) => num(id));
  const shot = (id: string | null | undefined, caption = true) => {
    const s = id ? shots.get(id) : undefined;
    if (!s) return "";
    return `<a class="shot" href="${esc(s.publicUrl)}" target="_blank" rel="noopener"><img src="${esc(imgSrc(s))}" alt="Screenshot ${esc(s.id)}: ${esc(s.viewport)}, ${esc(s.url)}" loading="lazy">${caption ? `<span>${esc(s.id)}, ${esc(s.viewport)}, ${esc(shortUrl(s.url))}</span>` : ""}</a>`;
  };
  const fref = (id: string) => {
    const f = findings.get(id);
    return f ? `<a href="#${esc(id)}">${prose(f.blocker)}</a>` : "";
  };
  const assumption = (a: { text: string; how_to_verify: string }) =>
    `<div class="assume"><span class="tag">Assumption</span>${prose(a.text)}<br><span class="muted">How to verify: ${prose(a.how_to_verify)}</span></div>`;

  const sections: [string, string, string][] = [];
  const add = (id: string, title: string, body: string) => sections.push([id, title, body]);

  // 1. Summary
  add("summary", "Summary in 5 minutes", `
    <p>${prose(r.summary.main_problem)}</p>
    <h3>Three findings</h3>
    <ol>${[r.summary.top_finding_1, r.summary.top_finding_2, r.summary.top_finding_3].map((id) => `<li>${fref(id)}</li>`).join("")}</ol>
    <h3>Order of hypotheses</h3>
    <p>${prose(r.summary.hypothesis_order)} See <a href="#hypotheses">Hypotheses</a>.</p>
    <h3>What is needed to start</h3>
    <ul>${r.summary.needed_to_start.map((s) => `<li>${prose(s)}</li>`).join("")}</ul>
    <p class="muted">Details in <a href="#needs">What we need to start</a>.</p>`);

  // 2. Task
  add("task", "Task and approach", `
    <h3>Metric to move: ${esc(r.task.north_star_metric)}</h3>
    <p>${prose(r.task.north_star_rationale)}</p>
    <p><strong>Baseline:</strong> ${r.task.baseline_number_id ? num(r.task.baseline_number_id) : `<span class="tag">Not measured</span>${esc(r.task.baseline_unknown?.reason)}. ${esc(r.task.baseline_unknown?.how_to_get)}`}</p>
    <h3>Must not get worse</h3>
    <ul>${r.task.guardrails.map((g) => `<li><strong>${esc(g.name)}.</strong> ${prose(g.why)}</li>`).join("")}</ul>
    ${r.task.assumptions.map(assumption).join("")}`);

  // 3. Context
  add("context", "Context", `
    <table><tr><th>What</th><th>Value</th><th>Source</th></tr>
    ${r.context.facts.map((f) => `<tr id="${esc(f.id)}"><td>${esc(f.label)}</td><td>${esc(f.value)} ${num(f.number_id)}</td><td><a href="#src-${esc(f.source_id)}">${esc(f.source_id)}</a></td></tr>`).join("")}
    </table>
    <p><strong>Platforms seen:</strong> ${r.context.platforms.map((p) => `<span class="tag">${esc(p.replace("_", " "))}</span>`).join("")}</p>
    ${r.context.not_visible.length ? `<p><strong>Not visible on the site:</strong> ${r.context.not_visible.map(esc).join("; ")}.</p>` : ""}`);

  // 4. Segments
  add("segments", "Who comes and why", `
    <p class="muted">Every segment is a working assumption until it is validated.</p>
    <div class="grid2">${r.segments.map((s) => `<div class="card"><h3>${esc(s.name)}</h3>
      <p><strong>Job:</strong> ${prose(s.job)}</p><p><strong>Needs:</strong> ${prose(s.needs)}</p>
      ${s.helped_by ? `<p><strong>Helped by:</strong> <a href="#h-${s.helped_by}">${esc(r.hypotheses[s.helped_by].name)}</a></p>` : ""}
      ${assumption(s.assumption)}</div>`).join("")}</div>`);

  // 5. Audit
  const callouts = [r.audit.costliest_1, r.audit.costliest_2, r.audit.costliest_3];
  add("audit", "Audit: where people drop off", `
    <div class="callouts">${callouts.map((c) => `<div class="callout"><span class="big">${num(c.number_id)}</span><p>${prose(c.headline)} <a href="#${esc(c.finding_id)}">Finding</a></p></div>`).join("")}</div>
    ${r.audit.steps.map((s) => `<div class="step"><h3>${esc(JOURNEY_LABELS[s.step])}</h3>
      ${!s.applicable ? `<p><span class="tag">Not applicable</span>${esc(s.not_reachable_reason)}</p>` : s.not_reachable_reason ? `<p><span class="tag">Not reachable</span>${esc(s.not_reachable_reason)}</p>` : ""}
      ${s.findings.map((f) => `<div class="finding" id="${esc(f.id)}"><div>
        <p><span class="tag">${esc(f.severity)}</span>${prose(f.blocker)}</p>
        ${f.quoted_ui_text ? (f.quote_verified ? `<blockquote>“${esc(f.quoted_ui_text)}”</blockquote>` : `<p class="muted">UI text (not verified on crawled pages): ${esc(f.quoted_ui_text)}</p>`) : ""}
        ${f.number_id ? `<p>Measurement: ${num(f.number_id)}</p>` : ""}
        ${f.fixed_by ? `<p class="muted">Fixed by <a href="#h-${f.fixed_by}">${esc(r.hypotheses[f.fixed_by].name)}</a></p>` : ""}
      </div><div>${shot(f.screenshot_id)}</div></div>`).join("")}
      ${s.applicable && !s.findings.length && !s.not_reachable_reason ? `<p class="muted">No blockers found at this step on the pages we could open.</p>` : ""}
    </div>`).join("")}`);

  // 6. Competitors
  add("competitors", "Competitors", `
    ${r.competitors.list.map((c) => `<div class="card"><div class="finding"><div>
      <h3>${esc(c.name)} ${c.origin === "suggested" ? `<span class="tag">Suggested</span>` : ""}</h3>
      <p><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(shortUrl(c.url))}</a></p>
      <p><strong>What works:</strong> ${prose(c.what_works)}</p>
      <p><strong>Worth borrowing:</strong> ${prose(c.borrow)}</p>
      <p class="muted">Source: <a href="#src-${esc(c.source_id)}">${esc(c.source_id)}</a></p></div><div>${shot(c.screenshot_id)}</div></div></div>`).join("")}
    <h3>Where you are stronger</h3>
    <ul>${r.competitors.where_you_are_stronger.map((w) => `<li>${prose(w.point)} <a href="#src-${esc(w.source_id)}">${esc(w.source_id)}</a></li>`).join("")}</ul>`);

  // 7. Design gaps
  add("design", "Design gaps", (Object.keys(GAP_LABELS) as GapKey[]).map((k) => {
    const g = r.design_gaps[k];
    return `<div class="step"><h3>${esc(GAP_LABELS[k])} <span class="tag">${g.verdict === "ok" ? "OK" : g.verdict === "issue" ? "Issue" : "Not measured"}</span></h3>
      ${g.points.map((p) => `<div class="finding"><div><p>${prose(p.text)} ${p.number_id && !p.text.includes(`{{n:${p.number_id}}}`) ? num(p.number_id) : ""}</p></div><div>${shot(p.screenshot_id)}</div></div>`).join("")}</div>`;
  }).join(""));

  // 8 + 9. Hypotheses and metrics
  add("hypotheses", "Hypotheses", HYP_KEYS.map((k, i) => {
    const h = r.hypotheses[k];
    return `<div class="card" id="h-${k}"><p><span class="tag">${i + 1}. ${esc(HYP_LABELS[k])}</span></p><h3>${esc(h.name)}</h3>
      <p>${prose(h.change)}</p>
      <table><tr><th>Journey step</th><th>Addresses</th><th>Test</th><th>Duration</th></tr>
      <tr><td>${esc(JOURNEY_LABELS[h.journey_step])}</td><td>${h.addresses.map((a) => `<a href="#${esc(a)}">${esc(a)}</a>`).join(", ") || "None"}</td><td>${h.test === "ab" ? "A/B test" : "Before/after"}</td><td>${num(h.duration_number_id)}</td></tr></table>
      <p><strong>Risk:</strong> ${prose(h.risk)}</p></div>`;
  }).join(""));

  add("metrics", "Metrics", `
    <p class="muted">Thresholds are set now, before the test, and measured against the week 0 baseline.</p>
    <table><tr><th>Hypothesis</th><th>Primary metric</th><th>Early signal</th><th>Success threshold</th><th>Guardrail</th><th>Business value</th></tr>
    ${HYP_KEYS.map((k) => {
      const h = r.hypotheses[k];
      return `<tr><td><a href="#h-${k}">${esc(h.name)}</a></td><td>${prose(h.metrics.primary)}</td><td>${prose(h.metrics.early_signal)}</td><td>${num(h.metrics.threshold_number_id)}</td><td>${prose(h.metrics.guardrail_metric)}, may drop at most ${num(h.metrics.guardrail_max_drop_number_id)}</td><td>${prose(h.metrics.business_value)}</td></tr>`;
    }).join("")}</table>`);

  // 10. Plan
  add("plan", "Plan by weeks", doc.plan.map((w) => `<div class="step"><h3>${esc(w.weeks)}: ${esc(w.title)}</h3><ul>${w.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join(""));

  // 11. Risks
  add("risks", "Risks and what if we are wrong", HYP_KEYS.map((k) => `<div class="step"><h3><a href="#h-${k}">${esc(r.hypotheses[k].name)}</a></h3><p>${prose(r.if_wrong[k])}</p></div>`).join(""));

  // 12. Needs
  const needsBlocked = doc.blocked.filter((b) => b.reason === "login" || b.reason === "bot_protection");
  add("needs", "What we need to start", `
    <table><tr><th>What</th><th>Type</th><th>Why</th></tr>
    ${r.needs.map((n) => `<tr><td>${esc(n.item)}</td><td><span class="tag">${esc(n.type)}</span></td><td>${prose(n.why)}</td></tr>`).join("")}</table>
    ${needsBlocked.length ? `<p><strong>Behind a login or bot check:</strong></p><ul>${needsBlocked.map((b) => `<li>${esc(shortUrl(b.url))}: ${esc(b.detail ?? b.reason)}</li>`).join("")}</ul>` : ""}`);

  // 13. Sources and method
  const pageSources = doc.sources.filter((s) => s.type === "page");
  const measurements = doc.sources.filter((s) => s.type === "measurement");
  const other = doc.sources.filter((s) => s.type !== "page" && s.type !== "measurement");
  const dropped = doc.validator.entries.filter((e) => e.action === "dropped_sentence" || e.action === "dropped_number");
  add("sources", "Sources and method", `
    <p>Generated ${esc(fmtDate(doc.generatedAt))} in ${Math.round(doc.durationSec / 60) || 1} min. Analysis: ${esc(doc.models.analysis)}. Screenshot labels: ${esc(doc.models.labels)}.
    The service opened public pages in headless Chromium at mobile (390 px) and desktop (1440 px) widths. It did not log in, fill in or submit any form, or click buy or call.
    The browser blocked ${doc.requestLog.blockedNonGet} non-GET requests made by page scripts and ${doc.requestLog.blockedUnsafe} requests to unsafe addresses.</p>
    <h3>Pages opened</h3>
    <ol class="src">${pageSources.map((s) => `<li id="src-${esc(s.id)}"><strong>${esc(s.id)}</strong> <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(shortUrl(s.url ?? ""))}</a>, ${esc(s.label)}, ${esc(fmtDate(s.at))}</li>`).join("")}</ol>
    <h3>Measurements</h3>
    <ol class="src">${measurements.map((s) => `<li id="src-${esc(s.id)}"><strong>${esc(s.id)}</strong> ${esc(s.label)}: <strong>${esc(s.display)}</strong>. ${s.viewport ? `${esc(s.viewport)}, ` : ""}${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(shortUrl(s.url))}</a>, ` : ""}${esc(fmtDate(s.at))}. <span class="muted">${esc(s.method)}</span></li>`).join("")}</ol>
    ${other.length ? `<h3>Other sources</h3><ol class="src">${other.map((s) => `<li id="src-${esc(s.id)}"><strong>${esc(s.id)}</strong> ${esc(s.label)}${s.text ? `: “${esc(s.text)}”` : ""}${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(shortUrl(s.url))}</a>` : ""}</li>`).join("")}</ol>` : ""}
    ${doc.measurementNotes.length ? `<h3>Not measured</h3><ul class="src">${doc.measurementNotes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    ${doc.blocked.length ? `<h3>Pages not opened</h3><ul class="src">${doc.blocked.slice(0, 30).map((b) => `<li>${esc(shortUrl(b.url))}: ${esc(b.reason.replace("_", " "))}${b.detail ? `, ${esc(b.detail)}` : ""}</li>`).join("")}</ul>` : ""}
    <h3>Assumptions</h3>
    <p>Segments, motivations and expected impact are assumptions and are marked as such where they appear. Each one says how to verify it.</p>
    <h3>Validator</h3>
    <p>${dropped.length ? `${dropped.length} statements were removed because a number had no valid source.` : "No statements were removed: every number in this document has a source."} ${doc.validator.entries.filter((e) => e.action === "flagged").length ? `${doc.validator.entries.filter((e) => e.action === "flagged").length} items were flagged for review (for example UI text not found verbatim).` : ""}</p>`);

  const toc = `<ol class="toc">${sections.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ol>`;
  const dl = opts.downloads
    ? `<div class="actions">${opts.downloads.pdf ? `<a class="btn primary" href="${esc(opts.downloads.pdf)}">Download PDF</a>` : ""}${opts.downloads.md ? `<a class="btn" href="${esc(opts.downloads.md)}">Download Markdown</a>` : ""}</div>`
    : "";
  return `<article class="rp">
    <p class="muted">Product audit</p>
    <h1>${esc(r.meta.product_name)}</h1>
    <p class="meta"><a href="${esc(doc.productUrl)}" target="_blank" rel="noopener">${esc(shortUrl(doc.productUrl))}</a>, generated ${esc(fmtDate(doc.generatedAt))}${doc.input.goal ? `. Goal: ${esc(doc.input.goal)}` : ""}${doc.input.market ? `. Market: ${esc(doc.input.market)}` : ""}</p>
    ${dl}
    <nav aria-label="Contents">${toc}</nav>
    ${sections.map(([id, title, body], i) => `<section id="${id}"><h2>${i + 1}. ${esc(title)}</h2>${body}</section>`).join("")}
  </article>`;
}

export function shortUrl(u: string): string {
  try {
    const x = new URL(u);
    return (x.hostname.replace(/^www\./, "") + (x.pathname === "/" ? "" : x.pathname) + x.search).slice(0, 80);
  } catch {
    return u;
  }
}

export function fmtDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}, ${d.toISOString().slice(11, 16)} UTC`;
}

export function standaloneHtml(doc: ReportDoc, opts: RenderOpts = {}): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Product audit: ${esc(doc.report.meta.product_name)}</title><style>body{margin:0;background:#fff}${REPORT_CSS}</style></head><body>${renderReportHtml(doc, opts)}</body></html>`;
}
