// Validator for the model's report JSON. Runs in code after the analysis call.
// Rules: every number has an existing source; measured numbers match their
// measurement; prose carries no raw digits; exactly 3 hypotheses with numeric
// thresholds and durations; references resolve; UI quotes are verified.

import {
  HYP_KEYS,
  type CrawledPage,
  type Finding,
  type JourneyStep,
  type Num,
  type Report,
  type Source,
  type ValidatorEntry,
} from "./types";

const JOURNEY_ORDER: JourneyStep[] = ["see", "find", "filter", "decide", "contact_or_buy", "complete", "return"];
const TOKEN = /\{\{n:([A-Za-z0-9_-]+)\}\}/g;
// Digit-bearing names that are not quantities.
const DIGIT_WHITELIST = [
  /\bWCAG\s?2(\.\d)?\b/gi,
  /\bH[1-6]\b/g,
  /\bweek 0\b/gi,
  /\b(404|500)\s?(page|error|state)s?\b/gi,
  /\bA\/B\b/g,
  /\b[a-z0-9-]+(\.[a-z0-9-]+)+\.[a-z]{2,}\b|\b[a-z0-9-]+\.(com|io|md|org|net|app|co|ai|dev)\b/gi, // domains
  /\bhttps?:\/\/\S+/gi,
];

export interface ValidateContext {
  sources: Source[];
  pages: Pick<CrawledPage, "text" | "title">[];
  screenshotIds: string[];
  extraNames?: string[]; // competitor names etc. allowed to contain digits
}

export interface ValidateResult {
  report: Report;
  entries: ValidatorEntry[];
  fatal: string[]; // problems that need a repair pass
}

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

function numericIn(display: string): number | null {
  const m = display.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function close(a: number, b: number): boolean {
  if (a === b) return true;
  const tol = Math.max(Math.abs(a), Math.abs(b)) * 0.01 + 0.051;
  return Math.abs(a - b) <= tol;
}

export function formatNum(value: number, unit: Num["unit"]): string {
  const v = Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
  switch (unit) {
    case "percent":
      return `${v}%`;
    case "ms":
      return `${v} ms`;
    case "seconds":
      return `${v} s`;
    case "px":
      return `${v} px`;
    case "ratio":
      return `${v}:1`;
    case "score":
      return v;
    case "count":
      return v;
    case "currency":
      return v;
    default:
      return `${v} ${value === 1 ? unit.replace(/s$/, "") : unit}`;
  }
}

// Numbers a user typed, expanded for "50k", "1.2M", "12,000".
function userNumbers(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*([kKmM])?/g)) {
    let n = Number(m[1].replace(/,/g, ""));
    if (m[2] === "k" || m[2] === "K") n *= 1_000;
    if (m[2] === "m" || m[2] === "M") n *= 1_000_000;
    out.push(n);
  }
  return out;
}

export function validateReport(input: Report, ctx: ValidateContext): ValidateResult {
  const report: Report = structuredClone(input);
  const entries: ValidatorEntry[] = [];
  const fatal: string[] = [];
  const log = (path: string, issue: string, action: ValidatorEntry["action"], text?: string) =>
    entries.push({ path, issue, action, text });

  const sourceById = new Map(ctx.sources.map((s) => [s.id, s]));
  const pageText = norm(ctx.pages.map((p) => `${p.title}\n${p.text}`).join("\n"));
  const shotIds = new Set(ctx.screenshotIds);

  // ---- 1. numbers ----
  const nums = new Map<string, Num>();
  for (const n of report.numbers ?? []) {
    const path = `numbers.${n.id}`;
    if (nums.has(n.id)) {
      log(path, "Duplicate number id", "dropped_number");
      continue;
    }
    const src = sourceById.get(n.source_id);
    if (!src || !Number.isFinite(n.value)) {
      log(path, `No valid source (${n.source_id})`, "dropped_number", n.display);
      continue;
    }
    const expectedType = { measured: "measurement", user_provided: "user_input", public: "public", target: "target" }[n.kind];
    if (src.type !== expectedType && !(n.kind === "public" && src.type === "page")) {
      log(path, `Kind ${n.kind} does not match source type ${src.type}`, "dropped_number", n.display);
      continue;
    }
    if (n.kind === "measured" && typeof src.value === "number" && !close(n.value, src.value)) {
      log(path, `Value ${n.value} differs from measurement ${src.value} (${src.id})`, "dropped_number", n.display);
      continue;
    }
    if (n.kind === "user_provided" && !userNumbers(src.text ?? "").some((u) => close(u, n.value))) {
      log(path, `Value ${n.value} not found in user input`, "dropped_number", n.display);
      continue;
    }
    const shown = numericIn(n.display ?? "");
    if (shown === null || !close(Math.abs(shown), Math.abs(n.value))) {
      const fixed = (n.kind === "target" && n.value > 0 && n.unit === "percent" ? "+" : "") + formatNum(n.value, n.unit);
      log(path, `Display "${n.display}" did not match value; rewritten`, "fixed", fixed);
      n.display = fixed;
    }
    nums.set(n.id, n);
  }

  // ---- 2. prose ----
  const allowedNames = [report.meta?.product_name ?? "", ...(ctx.extraNames ?? []), ...report.competitors.list.map((c) => c.name)]
    .filter((s) => /\d/.test(s))
    .map((s) => s.toLowerCase());
  const usedNums = new Set<string>();

  const prose = (path: string, text: string | null | undefined): string => {
    if (!text) return text ?? "";
    const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z"“(])/);
    const kept: string[] = [];
    for (const s of sentences) {
      let ok = true;
      for (const m of s.matchAll(TOKEN)) {
        if (!nums.has(m[1])) {
          ok = false;
          log(path, `Unresolved number {{n:${m[1]}}}`, "dropped_sentence", s);
          break;
        }
      }
      if (!ok) continue;
      let probe = s.replace(TOKEN, "");
      for (const name of allowedNames) probe = probe.split(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")).join("");
      // Verified UI quotes may contain digits.
      probe = probe.replace(/["“]([^"”]+)["”]/g, (q, inner: string) => (pageText.includes(norm(inner)) ? "" : q));
      for (const re of DIGIT_WHITELIST) probe = probe.replace(re, "");
      if (/\d/.test(probe)) {
        log(path, "Number in prose without a source", "dropped_sentence", s);
        continue;
      }
      for (const m of s.matchAll(TOKEN)) usedNums.add(m[1]);
      kept.push(s);
    }
    return kept.join(" ");
  };

  const numRef = (path: string, id: string | null | undefined, required = false): string | null => {
    if (id && nums.has(id)) {
      usedNums.add(id);
      return id;
    }
    if (id) log(path, `Number ${id} has no valid source`, "dropped_number");
    if (required) fatal.push(`${path}: needs a number with a valid source`);
    return null;
  };
  const shotRef = (path: string, id: string | null | undefined): string | null => {
    if (!id) return null;
    if (shotIds.has(id)) return id;
    log(path, `Unknown screenshot ${id}`, "flagged");
    return null;
  };

  const r = report;
  r.summary.main_problem = prose("summary.main_problem", r.summary.main_problem);
  r.summary.hypothesis_order = prose("summary.hypothesis_order", r.summary.hypothesis_order);
  r.summary.needed_to_start = r.summary.needed_to_start.map((s, i) => prose(`summary.needed_to_start.${i}`, s)).filter(Boolean);

  r.task.north_star_rationale = prose("task.north_star_rationale", r.task.north_star_rationale);
  r.task.baseline_number_id = numRef("task.baseline_number_id", r.task.baseline_number_id);
  if (!r.task.baseline_number_id && !r.task.baseline_unknown) {
    r.task.baseline_unknown = { status: "not_measured", reason: "Not measured, needs analytics access", how_to_get: "Analytics access for the last full month" };
    log("task.baseline", "No baseline given; marked Not measured", "fixed");
  }
  r.task.guardrails.forEach((g, i) => (g.why = prose(`task.guardrails.${i}`, g.why)));
  r.task.assumptions.forEach((a, i) => {
    a.text = prose(`task.assumptions.${i}`, a.text);
    a.how_to_verify = prose(`task.assumptions.${i}.verify`, a.how_to_verify);
  });

  r.context.facts = r.context.facts.filter((f, i) => {
    if (!sourceById.has(f.source_id)) {
      log(`context.facts.${i}`, "Fact without valid source", "dropped_sentence", f.value);
      return false;
    }
    f.number_id = numRef(`context.facts.${i}`, f.number_id);
    if (/\d/.test(f.value.replace(TOKEN, ""))) {
      if (f.number_id) {
        log(`context.facts.${i}`, "Digits in fact value replaced by its number", "fixed", f.value);
        f.value = "";
      } else {
        log(`context.facts.${i}`, "Number in fact without a source", "dropped_sentence", f.value);
        return false;
      }
    }
    return true;
  });

  if (r.segments.length > 4) {
    log("segments", `${r.segments.length} segments; kept the first 4`, "fixed");
    r.segments = r.segments.slice(0, 4);
  }
  if (r.segments.length < 3) log("segments", "Fewer than 3 segments", "flagged");
  r.segments.forEach((s, i) => {
    s.job = prose(`segments.${i}.job`, s.job);
    s.needs = prose(`segments.${i}.needs`, s.needs);
    s.assumption.text = prose(`segments.${i}.assumption`, s.assumption.text);
    s.assumption.how_to_verify = prose(`segments.${i}.verify`, s.assumption.how_to_verify);
  });

  // ---- 3. audit ----
  const findings = new Map<string, Finding>();
  const byStep = new Map(r.audit.steps.map((s) => [s.step, s]));
  r.audit.steps = JOURNEY_ORDER.map((step) => {
    const s = byStep.get(step);
    if (!s) {
      log(`audit.${step}`, "Step missing; marked not assessed", "fixed");
      return { step, applicable: false, not_reachable_reason: "Not assessed", findings: [] };
    }
    s.findings = s.findings.filter((f) => {
      const path = `audit.${step}.${f.id}`;
      if (findings.has(f.id)) {
        log(path, "Duplicate finding id", "dropped_sentence", f.blocker);
        return false;
      }
      f.blocker = prose(path, f.blocker);
      if (!f.blocker) return false;
      f.number_id = numRef(path, f.number_id);
      f.screenshot_id = shotRef(path, f.screenshot_id);
      if (f.quoted_ui_text) {
        f.quote_verified = pageText.includes(norm(f.quoted_ui_text));
        if (!f.quote_verified) log(path, `Quote not found on crawled pages: "${f.quoted_ui_text}"`, "flagged");
      }
      findings.set(f.id, f);
      return true;
    });
    return s;
  });

  for (const k of ["costliest_1", "costliest_2", "costliest_3"] as const) {
    const c = r.audit[k];
    if (!findings.has(c.finding_id)) fatal.push(`audit.${k}: finding ${c.finding_id} does not exist`);
    numRef(`audit.${k}`, c.number_id, true);
    c.headline = prose(`audit.${k}`, c.headline);
  }
  for (const k of ["top_finding_1", "top_finding_2", "top_finding_3"] as const) {
    if (!findings.has(r.summary[k])) fatal.push(`summary.${k}: finding ${r.summary[k]} does not exist`);
  }

  // ---- 4. competitors ----
  if (r.competitors.list.length > 5) {
    log("competitors", `${r.competitors.list.length} competitors; kept the first 5`, "fixed");
    r.competitors.list = r.competitors.list.slice(0, 5);
  }
  r.competitors.list = r.competitors.list.filter((c, i) => {
    if (!sourceById.has(c.source_id)) {
      log(`competitors.${i}`, `Competitor ${c.name} without valid source`, "dropped_sentence");
      return false;
    }
    c.what_works = prose(`competitors.${i}.what_works`, c.what_works);
    c.borrow = prose(`competitors.${i}.borrow`, c.borrow);
    c.screenshot_id = shotRef(`competitors.${i}`, c.screenshot_id);
    return true;
  });
  if (r.competitors.list.length < 3) log("competitors", "Fewer than 3 competitors with evidence", "flagged");
  r.competitors.where_you_are_stronger = r.competitors.where_you_are_stronger.filter((w, i) => {
    w.point = prose(`competitors.stronger.${i}`, w.point);
    return Boolean(w.point) && sourceById.has(w.source_id);
  });

  // ---- 5. design gaps ----
  for (const [k, g] of Object.entries(r.design_gaps)) {
    g.points = g.points.filter((p, i) => {
      p.text = prose(`design_gaps.${k}.${i}`, p.text);
      p.number_id = numRef(`design_gaps.${k}.${i}`, p.number_id);
      p.screenshot_id = shotRef(`design_gaps.${k}.${i}`, p.screenshot_id);
      return Boolean(p.text);
    });
  }

  // ---- 6. hypotheses: exactly 3 ----
  const hypKeys = Object.keys(r.hypotheses ?? {});
  if (hypKeys.length !== 3 || !HYP_KEYS.every((k) => hypKeys.includes(k))) {
    fatal.push(`Expected exactly 3 hypotheses (fix_first, main_bet, follow_up), got ${hypKeys.join(", ")}`);
  }
  for (const k of HYP_KEYS) {
    const h = r.hypotheses[k];
    if (!h) continue;
    const p = `hypotheses.${k}`;
    if (!h.name?.trim()) fatal.push(`${p}: missing name`);
    h.change = prose(`${p}.change`, h.change);
    h.risk = prose(`${p}.risk`, h.risk);
    h.addresses = h.addresses.filter((id) => findings.has(id));
    h.metrics.primary = prose(`${p}.primary`, h.metrics.primary);
    h.metrics.early_signal = prose(`${p}.early_signal`, h.metrics.early_signal);
    h.metrics.guardrail_metric = prose(`${p}.guardrail`, h.metrics.guardrail_metric);
    h.metrics.business_value = prose(`${p}.business_value`, h.metrics.business_value);
    const dur = numRef(`${p}.duration`, h.duration_number_id, true);
    const thr = numRef(`${p}.threshold`, h.metrics.threshold_number_id, true);
    numRef(`${p}.guardrail_max_drop`, h.metrics.guardrail_max_drop_number_id, true);
    if (dur) {
      const n = nums.get(dur)!;
      if (n.kind !== "target" || !["weeks", "days"].includes(n.unit)) fatal.push(`${p}: duration must be a target in weeks or days`);
    }
    if (thr && nums.get(thr)!.kind !== "target") fatal.push(`${p}: threshold must be a target number`);
    r.if_wrong[k] = prose(`if_wrong.${k}`, r.if_wrong[k]);
  }

  r.needs.forEach((n, i) => (n.why = prose(`needs.${i}`, n.why)));

  // ---- 7. wording ----
  if (r.meta.product_name && !pageText.includes(norm(r.meta.product_name))) {
    log("meta.product_name", `"${r.meta.product_name}" not found verbatim on crawled pages`, "flagged");
  }

  // Keep only numbers that are referenced.
  r.numbers = [...nums.values()].filter((n) => usedNums.has(n.id));

  return { report: r, entries, fatal };
}
