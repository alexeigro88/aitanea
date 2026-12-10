import { HYP_KEYS, HYP_LABELS, JOURNEY_LABELS, type PlanWeek, type Report } from "./types";

/** Plan by weeks, built in code from the hypotheses' order and durations. */
export function buildPlan(r: Report): PlanWeek[] {
  const nums = new Map(r.numbers.map((n) => [n.id, n]));
  const weeksOf = (id: string) => {
    const n = nums.get(id);
    if (!n) return 2;
    return Math.max(1, Math.ceil(n.unit === "days" ? n.value / 7 : n.value));
  };
  const plan: PlanWeek[] = [
    {
      weeks: "Weeks 0–1",
      title: "Analytics tagging and baseline",
      items: [
        "Tag the events behind every primary metric, early signal and guardrail below.",
        "Record the week 0 baseline for each metric before anything ships.",
        "Agree the thresholds in this document with the team and freeze them.",
      ],
    },
  ];
  let start = 2;
  for (const k of HYP_KEYS) {
    const h = r.hypotheses[k];
    const w = weeksOf(h.duration_number_id);
    const end = start + w - 1;
    plan.push({
      weeks: w === 1 ? `Week ${start}` : `Weeks ${start}–${end}`,
      title: `${HYP_LABELS[k]}: ${h.name}`,
      items: [
        `Ship the change at the ${JOURNEY_LABELS[h.journey_step]} step and run ${h.test === "ab" ? "an A/B test" : "a before/after comparison"}.`,
        "Read the early signal in the first days; stop early only if the guardrail breaks.",
        "Compare the primary metric with the week 0 baseline against the threshold set in advance.",
      ],
    });
    start = end + 1;
  }
  return plan;
}
