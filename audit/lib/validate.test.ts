import { test } from "node:test";
import assert from "node:assert/strict";
import { validateReport } from "./validate";
import type { Report, Source } from "./types";

const sources: Source[] = [
  { id: "m-1", type: "measurement", label: "Share of cards without a visible price", value: 26, unit: "percent", display: "26%" },
  { id: "m-2", type: "measurement", label: "Clicks to contact", value: 3, unit: "steps", display: "3 steps" },
  { id: "u-1", type: "user_input", label: "Numbers", text: "about 50k visits a month, 70% mobile" },
  { id: "pg-1", type: "page", label: "Home", url: "https://example.com" },
  { id: "t-report", type: "target", label: "Target" },
];

function base(): Report {
  const hyp = (n: string) => ({
    name: n, change: "Change {{n:n1}}.", journey_step: "decide" as const, addresses: ["f1"], risk: "Low.", test: "ab" as const,
    duration_number_id: "n10",
    metrics: { primary: "Leads", early_signal: "Clicks", threshold_number_id: "n11", guardrail_metric: "Revenue", guardrail_max_drop_number_id: "n12", business_value: "More leads." },
  });
  const gap = { verdict: "issue" as const, points: [] };
  return {
    meta: { product_name: "Example", product_type: "marketplace" },
    numbers: [
      { id: "n1", value: 26, unit: "percent", display: "26%", source_id: "m-1", kind: "measured" },
      { id: "n2", value: 3, unit: "steps", display: "3 steps", source_id: "m-2", kind: "measured" },
      { id: "n3", value: 40, unit: "percent", display: "40%", source_id: "m-1", kind: "measured" }, // wrong value
      { id: "n4", value: 50000, unit: "count", display: "50,000", source_id: "u-1", kind: "user_provided" },
      { id: "n5", value: 90000, unit: "count", display: "90,000", source_id: "u-1", kind: "user_provided" }, // not in input
      { id: "n6", value: 12, unit: "percent", display: "12%", source_id: "x-9", kind: "public" }, // no source
      { id: "n10", value: 2, unit: "weeks", display: "2 weeks", source_id: "t-report", kind: "target" },
      { id: "n11", value: 3, unit: "percent", display: "+3%", source_id: "t-report", kind: "target" },
      { id: "n12", value: 1, unit: "percent", display: "1%", source_id: "t-report", kind: "target" },
    ],
    summary: { main_problem: "A quarter of cards lack a price ({{n:n1}}). It takes {{n:n2}} to reach the seller. Conversion is 4% on mobile. Bad number {{n:n3}} here. Missing {{n:n6}} too.", top_finding_1: "f1", top_finding_2: "f1", top_finding_3: "f1", hypothesis_order: "Fix first.", needed_to_start: [] },
    task: { north_star_metric: "Leads", north_star_rationale: "Traffic is {{n:n4}}. Or {{n:n5}}.", baseline_number_id: null, baseline_unknown: null, guardrails: [], assumptions: [] },
    context: { facts: [{ id: "c1", label: "Listings", value: "1,200 listings", number_id: null, source_id: "pg-1" }], platforms: ["web_mobile"], not_visible: [] },
    segments: [],
    audit: {
      steps: [{ step: "decide", applicable: true, not_reachable_reason: null, findings: [{ id: "f1", blocker: "Cards miss prices, see WCAG 2.2 and the H1 on example.com.", screenshot_id: "s1", number_id: "n1", quoted_ui_text: "Show phone", severity: "high", fixed_by: "fix_first" }] }],
      costliest_1: { finding_id: "f1", number_id: "n1", headline: "Cards without a price" },
      costliest_2: { finding_id: "f1", number_id: "n2", headline: "Steps to contact" },
      costliest_3: { finding_id: "f1", number_id: "n1", headline: "Again" },
    },
    competitors: { list: [], where_you_are_stronger: [] },
    design_gaps: { hierarchy_cta: gap, consistency: gap, accessibility: gap, mobile: gap, speed: gap, empty_error_states: gap, copy: gap },
    hypotheses: { fix_first: hyp("A"), main_bet: hyp("B"), follow_up: hyp("C") },
    if_wrong: { fix_first: "x", main_bet: "y", follow_up: "z" },
    needs: [],
  };
}

const ctx = { sources, pages: [{ title: "Example", text: "Example marketplace. Show phone. 1,200 listings" }], screenshotIds: ["s1"] };

test("drops numbers without source or with wrong values, keeps valid ones", () => {
  const { report, entries, fatal } = validateReport(base(), ctx);
  const ids = report.numbers.map((n) => n.id).sort();
  assert.deepEqual(ids, ["n1", "n10", "n11", "n12", "n2", "n4"]);
  assert.ok(entries.some((e) => e.path === "numbers.n3"));
  assert.ok(entries.some((e) => e.path === "numbers.n5"));
  assert.ok(entries.some((e) => e.path === "numbers.n6"));
  assert.equal(fatal.length, 0);
});

test("drops sentences with raw digits or unresolved numbers, keeps whitelisted names", () => {
  const { report } = validateReport(base(), ctx);
  assert.equal(report.summary.main_problem, "A quarter of cards lack a price ({{n:n1}}). It takes {{n:n2}} to reach the seller.");
  assert.equal(report.task.north_star_rationale, "Traffic is {{n:n4}}.");
  assert.match(report.audit.steps.find((s) => s.step === "decide")!.findings[0].blocker, /WCAG 2\.2/);
  assert.equal(report.context.facts.length, 0); // digits without a number
});

test("fills missing journey steps and verifies UI quotes", () => {
  const { report } = validateReport(base(), ctx);
  assert.equal(report.audit.steps.length, 7);
  assert.equal(report.audit.steps[3].findings[0].quote_verified, true);
});

test("fatal when a hypothesis threshold has no valid source", () => {
  const r = base();
  r.hypotheses.main_bet.metrics.threshold_number_id = "n99";
  const { fatal } = validateReport(r, ctx);
  assert.ok(fatal.some((f) => f.includes("main_bet.threshold")));
});

test("fatal when a hypothesis is missing", () => {
  const r = base();
  delete (r.hypotheses as Record<string, unknown>).follow_up;
  const { fatal } = validateReport(r, ctx);
  assert.ok(fatal.some((f) => f.includes("exactly 3")));
});
