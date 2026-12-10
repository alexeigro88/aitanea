import { GAP_LABELS, HYP_KEYS, HYP_LABELS, JOURNEY_LABELS, type Finding, type GapKey, type Num, type ReportDoc } from "../types";
import { fmtDate, shortUrl } from "./html";

export function renderMarkdown(doc: ReportDoc): string {
  const r = doc.report;
  const nums = new Map<string, Num>(r.numbers.map((n) => [n.id, n]));
  const shots = new Map(doc.screenshots.map((s) => [s.id, s]));
  const findings = new Map<string, Finding>();
  for (const s of r.audit.steps) for (const f of s.findings) findings.set(f.id, f);
  const num = (id: string | null | undefined) => {
    const n = id ? nums.get(id) : undefined;
    return n ? `**${n.display}** [${n.source_id}]` : "";
  };
  const p = (t: string | null | undefined) => (t ?? "").replace(/\{\{n:([A-Za-z0-9_-]+)\}\}/g, (_, id) => num(id));
  const shot = (id: string | null | undefined) => {
    const s = id ? shots.get(id) : undefined;
    return s ? ` ([${s.id}, ${s.viewport}](${s.publicUrl.startsWith("/") ? s.publicUrl : s.publicUrl}))` : "";
  };
  const out: string[] = [];
  const h = (n: number, t: string) => out.push(`${"#".repeat(n)} ${t}\n`);
  const line = (t = "") => out.push(t);

  h(1, `Product audit: ${r.meta.product_name}`);
  line(`${doc.productUrl}  \nGenerated ${fmtDate(doc.generatedAt)}${doc.input.goal ? `  \nGoal: ${doc.input.goal}` : ""}${doc.input.market ? `  \nMarket: ${doc.input.market}` : ""}\n`);
  line("Numbers are followed by their source id in brackets; sources are listed in section 13.\n");

  h(2, "1. Summary in 5 minutes");
  line(p(r.summary.main_problem) + "\n");
  line("**Three findings**\n");
  [r.summary.top_finding_1, r.summary.top_finding_2, r.summary.top_finding_3].forEach((id, i) => line(`${i + 1}. ${p(findings.get(id)?.blocker)} (${id})`));
  line(`\n**Order of hypotheses:** ${p(r.summary.hypothesis_order)}\n`);
  line("**What is needed to start**\n");
  r.summary.needed_to_start.forEach((s) => line(`- ${p(s)}`));
  line("");

  h(2, "2. Task and approach");
  line(`**Metric to move:** ${r.task.north_star_metric}. ${p(r.task.north_star_rationale)}\n`);
  line(`**Baseline:** ${r.task.baseline_number_id ? num(r.task.baseline_number_id) : `Not measured. ${r.task.baseline_unknown?.reason ?? ""}. ${r.task.baseline_unknown?.how_to_get ?? ""}`}\n`);
  line("**Must not get worse**\n");
  r.task.guardrails.forEach((g) => line(`- **${g.name}.** ${p(g.why)}`));
  r.task.assumptions.forEach((a) => line(`\n> Assumption: ${p(a.text)} How to verify: ${p(a.how_to_verify)}`));
  line("");

  h(2, "3. Context");
  line("| What | Value | Source |\n|---|---|---|");
  r.context.facts.forEach((f) => line(`| ${f.label} | ${f.value} ${num(f.number_id)} | ${f.source_id} |`));
  line(`\nPlatforms seen: ${r.context.platforms.join(", ")}`);
  if (r.context.not_visible.length) line(`\nNot visible on the site: ${r.context.not_visible.join("; ")}.`);
  line("");

  h(2, "4. Who comes and why");
  line("Every segment is a working assumption until it is validated.\n");
  r.segments.forEach((s) => {
    h(3, s.name);
    line(`- Job: ${p(s.job)}\n- Needs: ${p(s.needs)}${s.helped_by ? `\n- Helped by: ${r.hypotheses[s.helped_by].name}` : ""}\n- Assumption: ${p(s.assumption.text)} How to verify: ${p(s.assumption.how_to_verify)}\n`);
  });

  h(2, "5. Audit: where people drop off");
  [r.audit.costliest_1, r.audit.costliest_2, r.audit.costliest_3].forEach((c) => line(`> ${num(c.number_id)}: ${p(c.headline)} (${c.finding_id})\n`));
  r.audit.steps.forEach((s) => {
    h(3, JOURNEY_LABELS[s.step]);
    if (!s.applicable) line(`Not applicable. ${s.not_reachable_reason ?? ""}\n`);
    else if (s.not_reachable_reason) line(`Not reachable: ${s.not_reachable_reason}\n`);
    s.findings.forEach((f) => {
      line(`- **${f.id}** (${f.severity}) ${p(f.blocker)}${f.number_id ? ` Measurement: ${num(f.number_id)}.` : ""}${shot(f.screenshot_id)}${f.quoted_ui_text ? ` UI text${f.quote_verified ? "" : " (not verified)"}: "${f.quoted_ui_text}".` : ""}${f.fixed_by ? ` Fixed by: ${r.hypotheses[f.fixed_by].name}.` : ""}`);
    });
    line("");
  });

  h(2, "6. Competitors");
  r.competitors.list.forEach((c) => {
    h(3, `${c.name}${c.origin === "suggested" ? " (suggested)" : ""}`);
    line(`${c.url}\n\n- What works: ${p(c.what_works)}\n- Worth borrowing: ${p(c.borrow)}\n- Source: ${c.source_id}${shot(c.screenshot_id)}\n`);
  });
  h(3, "Where you are stronger");
  r.competitors.where_you_are_stronger.forEach((w) => line(`- ${p(w.point)} [${w.source_id}]`));
  line("");

  h(2, "7. Design gaps");
  (Object.keys(GAP_LABELS) as GapKey[]).forEach((k) => {
    const g = r.design_gaps[k];
    h(3, `${GAP_LABELS[k]}: ${g.verdict === "ok" ? "OK" : g.verdict === "issue" ? "Issue" : "Not measured"}`);
    g.points.forEach((pt) => line(`- ${p(pt.text)}${pt.number_id && !pt.text.includes(`{{n:${pt.number_id}}}`) ? ` ${num(pt.number_id)}` : ""}${shot(pt.screenshot_id)}`));
    line("");
  });

  h(2, "8. Hypotheses");
  HYP_KEYS.forEach((k, i) => {
    const x = r.hypotheses[k];
    h(3, `${i + 1}. ${HYP_LABELS[k]}: ${x.name}`);
    line(`${p(x.change)}\n\n- Journey step: ${JOURNEY_LABELS[x.journey_step]}\n- Addresses: ${x.addresses.join(", ") || "none"}\n- Test: ${x.test === "ab" ? "A/B test" : "before/after"}\n- Duration: ${num(x.duration_number_id)}\n- Risk: ${p(x.risk)}\n`);
  });

  h(2, "9. Metrics");
  line("Thresholds are set now, before the test, and measured against the week 0 baseline.\n");
  line("| Hypothesis | Primary metric | Early signal | Success threshold | Guardrail | Business value |\n|---|---|---|---|---|---|");
  HYP_KEYS.forEach((k) => {
    const x = r.hypotheses[k];
    line(`| ${x.name} | ${p(x.metrics.primary)} | ${p(x.metrics.early_signal)} | ${num(x.metrics.threshold_number_id)} | ${p(x.metrics.guardrail_metric)}, max drop ${num(x.metrics.guardrail_max_drop_number_id)} | ${p(x.metrics.business_value)} |`);
  });
  line("");

  h(2, "10. Plan by weeks");
  doc.plan.forEach((w) => {
    h(3, `${w.weeks}: ${w.title}`);
    w.items.forEach((i) => line(`- ${i}`));
    line("");
  });

  h(2, "11. Risks and what if we are wrong");
  HYP_KEYS.forEach((k) => line(`- **${r.hypotheses[k].name}:** ${p(r.if_wrong[k])}`));
  line("");

  h(2, "12. What we need to start");
  r.needs.forEach((n) => line(`- **${n.item}** (${n.type}): ${p(n.why)}`));
  doc.blocked.filter((b) => b.reason === "login" || b.reason === "bot_protection").forEach((b) => line(`- Behind a login or bot check: ${shortUrl(b.url)} (${b.detail ?? b.reason})`));
  line("");

  h(2, "13. Sources and method");
  line(`Generated ${fmtDate(doc.generatedAt)}. Analysis: ${doc.models.analysis}. Screenshot labels: ${doc.models.labels}. Public pages were opened in headless Chromium at 390 px and 1440 px. No login, no form filled or submitted, no buy or call clicked. ${doc.requestLog.blockedNonGet} non-GET requests by page scripts were blocked.\n`);
  h(3, "Pages opened");
  doc.sources.filter((s) => s.type === "page").forEach((s) => line(`- [${s.id}] ${s.url}, ${s.label}, ${fmtDate(s.at)}`));
  line("");
  h(3, "Measurements");
  doc.sources.filter((s) => s.type === "measurement").forEach((s) => line(`- [${s.id}] ${s.label}: **${s.display}**. ${s.viewport ?? ""} ${s.url ?? ""}, ${fmtDate(s.at)}. ${s.method ?? ""}`));
  line("");
  const other = doc.sources.filter((s) => s.type !== "page" && s.type !== "measurement");
  if (other.length) {
    h(3, "Other sources");
    other.forEach((s) => line(`- [${s.id}] ${s.label}${s.text ? `: "${s.text}"` : ""}${s.url ? ` ${s.url}` : ""}`));
    line("");
  }
  if (doc.measurementNotes.length) {
    h(3, "Not measured");
    doc.measurementNotes.forEach((n) => line(`- ${n}`));
    line("");
  }
  h(3, "Assumptions");
  line("Segments, motivations and expected impact are assumptions and are marked where they appear, each with how to verify it.\n");
  const dropped = doc.validator.entries.filter((e) => e.action.startsWith("dropped"));
  h(3, "Validator");
  line(dropped.length ? `${dropped.length} statements were removed because a number had no valid source.` : "Every number in this document has a source.");
  return out.join("\n") + "\n";
}
