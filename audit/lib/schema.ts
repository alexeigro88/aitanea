// JSON Schema for the analysis output (Claude structured outputs).
// Built per job: source ids and screenshot ids are injected as enums, so the
// model can only cite evidence that exists.

type JS = Record<string, unknown>;

const str = (description?: string): JS => (description ? { type: "string", description } : { type: "string" });
const nullable = (s: JS): JS => ({ anyOf: [s, { type: "null" }] });
const arr = (items: JS, description?: string): JS => ({ type: "array", items, ...(description ? { description } : {}) });
const en = (values: string[], description?: string): JS => ({ type: "string", enum: values, ...(description ? { description } : {}) });
const obj = (properties: Record<string, JS>, description?: string): JS => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
  ...(description ? { description } : {}),
});

const PROSE = "Prose. No digits: write every number as {{n:<number id>}}.";
const JOURNEY = ["see", "find", "filter", "decide", "contact_or_buy", "complete", "return"];
const HYP = ["fix_first", "main_bet", "follow_up"];

export function buildReportSchema(sourceIds: string[], screenshotIds: string[]): JS {
  const sourceId = en(sourceIds.length ? sourceIds : ["none"], "Id of an existing source");
  const shot = nullable(en(screenshotIds.length ? screenshotIds : ["none"], "Id of an existing screenshot"));
  const numRef = str("Id of an entry in numbers[]");
  const assumption = obj({ text: str(PROSE), how_to_verify: str(PROSE) });
  const unknown = obj({ status: en(["not_measured"]), reason: str(), how_to_get: str() });
  const callout = obj({
    finding_id: str("Id of a finding in audit.steps[].findings"),
    number_id: numRef,
    headline: str("Short headline, no digits; the number is shown from number_id"),
  });
  const hypothesis = obj({
    name: str("Short name"),
    change: str(PROSE),
    journey_step: en(JOURNEY),
    addresses: arr(str("Finding id")),
    risk: str(PROSE),
    test: en(["before_after", "ab"]),
    duration_number_id: str("Number with kind target and unit weeks or days"),
    metrics: obj({
      primary: str(PROSE),
      early_signal: str(PROSE),
      threshold_number_id: str("Number with kind target: the success threshold vs the week 0 baseline"),
      guardrail_metric: str(PROSE),
      guardrail_max_drop_number_id: str("Number with kind target: the largest allowed drop of the guardrail"),
      business_value: str(PROSE),
    }),
  });
  const gap = obj({
    verdict: en(["ok", "issue", "not_measured"]),
    points: arr(obj({ text: str(PROSE), number_id: nullable(numRef), screenshot_id: shot })),
  });

  return obj({
    meta: obj({
      product_name: str("Exactly as written on the site"),
      product_type: en(["marketplace", "ecommerce", "saas", "content", "mobile_app", "service", "other"]),
    }),
    numbers: arr(
      obj({
        id: str("n1, n2, ..."),
        value: { type: "number" },
        unit: en(["percent", "count", "seconds", "ms", "px", "ratio", "score", "steps", "screens", "currency", "weeks", "days"]),
        display: str("How the number is shown, e.g. 26% or 3 steps"),
        source_id: sourceId,
        kind: en(["measured", "user_provided", "public", "target"]),
      }),
      "Every number in the document. measured numbers must copy value from their measurement source.",
    ),
    summary: obj({
      main_problem: str(PROSE),
      top_finding_1: str("Finding id"),
      top_finding_2: str("Finding id"),
      top_finding_3: str("Finding id"),
      hypothesis_order: str(PROSE),
      needed_to_start: arr(str(PROSE)),
    }),
    task: obj({
      north_star_metric: str(),
      north_star_rationale: str(PROSE),
      baseline_number_id: nullable(numRef),
      baseline_unknown: nullable(unknown),
      guardrails: arr(obj({ name: str(), why: str(PROSE) })),
      assumptions: arr(assumption),
    }),
    context: obj({
      facts: arr(
        obj({
          id: str("c1, c2, ..."),
          label: str(),
          value: str("No digits; put the number in number_id"),
          number_id: nullable(numRef),
          source_id: sourceId,
        }),
      ),
      platforms: arr(en(["web_mobile", "web_desktop", "ios", "android"])),
      not_visible: arr(str()),
    }),
    segments: arr(
      obj({
        name: str(),
        job: str(PROSE),
        needs: str(PROSE),
        helped_by: nullable(en(HYP)),
        assumption,
      }),
      "3 or 4 segments",
    ),
    audit: obj({
      steps: arr(
        obj({
          step: en(JOURNEY),
          applicable: { type: "boolean" },
          not_reachable_reason: nullable(str()),
          findings: arr(
            obj({
              id: str("f1, f2, ..."),
              blocker: str(PROSE),
              screenshot_id: shot,
              number_id: nullable(numRef),
              quoted_ui_text: nullable(str("UI text copied verbatim from the page text")),
              severity: en(["high", "medium", "low"]),
              fixed_by: nullable(en(HYP)),
            }),
          ),
        }),
        "One entry per journey step, in order",
      ),
      costliest_1: callout,
      costliest_2: callout,
      costliest_3: callout,
    }),
    competitors: obj({
      list: arr(
        obj({
          name: str(),
          url: str(),
          origin: en(["user_provided", "suggested"]),
          what_works: str(PROSE),
          borrow: str(PROSE),
          screenshot_id: shot,
          source_id: sourceId,
        }),
      ),
      where_you_are_stronger: arr(obj({ point: str(PROSE), source_id: sourceId })),
    }),
    design_gaps: obj({
      hierarchy_cta: gap,
      consistency: gap,
      accessibility: gap,
      mobile: gap,
      speed: gap,
      empty_error_states: gap,
      copy: gap,
    }),
    hypotheses: obj({ fix_first: hypothesis, main_bet: hypothesis, follow_up: hypothesis }),
    if_wrong: obj({ fix_first: str(PROSE), main_bet: str(PROSE), follow_up: str(PROSE) }),
    needs: arr(obj({ item: str(), type: en(["access", "data", "decision"]), why: str(PROSE) })),
  });
}
