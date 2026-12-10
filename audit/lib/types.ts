// Shared types for the audit service: job state, evidence, report.

export type Viewport = "mobile" | "desktop";

export const VIEWPORTS: Record<Viewport, { width: number; height: number }> = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};

// ---------- job ----------

export type StepKey =
  | "robots"
  | "crawl"
  | "measure"
  | "lighthouse"
  | "competitors"
  | "label"
  | "analyze"
  | "validate"
  | "render";

export const STEP_LABELS: Record<StepKey, string> = {
  robots: "Checking robots.txt",
  crawl: "Opening public pages",
  measure: "Measuring",
  lighthouse: "Running Lighthouse",
  competitors: "Looking at competitors",
  label: "Labelling screenshots",
  analyze: "Writing the analysis",
  validate: "Checking every number has a source",
  render: "Building the document",
};

export type StepState = "pending" | "running" | "done" | "skipped" | "failed";

export interface JobInput {
  url: string;
  goal?: string;
  market?: string;
  competitors?: string[]; // names or URLs, up to 3
  numbers?: string; // free text: traffic, platform split, conversion
}

export interface JobStep {
  key: StepKey;
  label: string;
  state: StepState;
  detail?: string;
}

export interface Job {
  id: string;
  input: JobInput;
  status: "queued" | "running" | "done" | "failed";
  steps: JobStep[];
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
  files?: { json: string; html: string; md: string; pdf?: string };
}

// ---------- sources ----------

export type SourceType = "measurement" | "user_input" | "public" | "target" | "page";

export interface Source {
  id: string; // m-*, u-*, p-*, t-*, pg-*
  type: SourceType;
  label: string;
  url?: string;
  viewport?: Viewport;
  at?: string; // ISO timestamp
  method?: string;
  value?: number; // the single numeric value this measurement produced
  unit?: string;
  display?: string;
  text?: string; // user input text, used to verify user-provided numbers
}

// ---------- evidence ----------

export type PageKind =
  | "home"
  | "catalogue"
  | "search"
  | "item"
  | "pricing"
  | "features"
  | "contact"
  | "checkout"
  | "signup"
  | "login"
  | "help"
  | "about"
  | "store_listing"
  | "other";

export interface Screenshot {
  id: string; // s1, s2 ...
  pageId: string;
  url: string;
  viewport: Viewport;
  kind: "first_screen" | "full_page";
  file: string; // storage key
  publicUrl: string;
  label?: ScreenshotLabel;
}

export interface ScreenshotLabel {
  page_kind: PageKind;
  primary_cta_text: string | null;
  visible_blockers: string[];
  summary: string;
}

export interface CrawledPage {
  id: string; // pg1 ...
  url: string;
  finalUrl: string;
  status: number;
  title: string;
  kind: PageKind;
  depth: number;
  links: string[]; // internal links (normalised)
  text: string; // visible text excerpt
  fetchedAt: string;
  loginWall: boolean;
}

export interface BlockedPage {
  url: string;
  reason: "robots" | "login" | "http_error" | "timeout" | "unsafe" | "bot_protection";
  detail?: string;
}

export interface CompetitorEvidence {
  name: string;
  url: string;
  origin: "user_provided" | "suggested";
  why?: string;
  sourceId: string; // pg-* if crawled, p-* if only public search
  reachable: boolean;
  text?: string;
  screenshotIds: string[];
}

export interface Evidence {
  input: JobInput;
  startedAt: string;
  productUrl: string;
  isStoreListing: boolean;
  robots: { url: string; fetched: boolean; status?: number };
  pages: CrawledPage[];
  blocked: BlockedPage[];
  screenshots: Screenshot[];
  sources: Source[];
  measurementNotes: string[]; // "Not measured" reasons, keyed in text
  competitors: CompetitorEvidence[];
  requestLog: { allowed: number; blockedNonGet: number; blockedUnsafe: number };
}

// ---------- report (model output, after validation) ----------

export type JourneyStep =
  | "see"
  | "find"
  | "filter"
  | "decide"
  | "contact_or_buy"
  | "complete"
  | "return";

export const JOURNEY_LABELS: Record<JourneyStep, string> = {
  see: "See",
  find: "Find",
  filter: "Filter",
  decide: "Decide",
  contact_or_buy: "Contact or buy",
  complete: "Complete",
  return: "Return",
};

export type HypKey = "fix_first" | "main_bet" | "follow_up";
export const HYP_KEYS: HypKey[] = ["fix_first", "main_bet", "follow_up"];
export const HYP_LABELS: Record<HypKey, string> = {
  fix_first: "Fix first",
  main_bet: "Main bet",
  follow_up: "Follow-up",
};

export type NumUnit =
  | "percent"
  | "count"
  | "seconds"
  | "ms"
  | "px"
  | "ratio"
  | "score"
  | "steps"
  | "screens"
  | "currency"
  | "weeks"
  | "days";

export interface Num {
  id: string;
  value: number;
  unit: NumUnit;
  display: string;
  source_id: string;
  kind: "measured" | "user_provided" | "public" | "target";
}

export interface Unknown {
  status: "not_measured";
  reason: string;
  how_to_get: string;
}

export interface Assumption {
  text: string;
  how_to_verify: string;
}

export interface Finding {
  id: string;
  blocker: string;
  screenshot_id: string | null;
  number_id: string | null;
  quoted_ui_text: string | null;
  severity: "high" | "medium" | "low";
  fixed_by: HypKey | null;
  quote_verified?: boolean; // set by validator
}

export interface Callout {
  finding_id: string;
  number_id: string;
  headline: string;
}

export interface Hypothesis {
  name: string;
  change: string;
  journey_step: JourneyStep;
  addresses: string[];
  risk: string;
  test: "before_after" | "ab";
  duration_number_id: string;
  metrics: {
    primary: string;
    early_signal: string;
    threshold_number_id: string;
    guardrail_metric: string;
    guardrail_max_drop_number_id: string;
    business_value: string;
  };
}

export type GapKey =
  | "hierarchy_cta"
  | "consistency"
  | "accessibility"
  | "mobile"
  | "speed"
  | "empty_error_states"
  | "copy";

export const GAP_LABELS: Record<GapKey, string> = {
  hierarchy_cta: "Hierarchy and the primary CTA",
  consistency: "Component consistency",
  accessibility: "Accessibility",
  mobile: "Mobile",
  speed: "Speed",
  empty_error_states: "Empty and error states",
  copy: "Copy",
};

export interface Report {
  meta: {
    product_name: string;
    product_type: "marketplace" | "ecommerce" | "saas" | "content" | "mobile_app" | "service" | "other";
  };
  numbers: Num[];
  summary: {
    main_problem: string;
    top_finding_1: string;
    top_finding_2: string;
    top_finding_3: string;
    hypothesis_order: string;
    needed_to_start: string[];
  };
  task: {
    north_star_metric: string;
    north_star_rationale: string;
    baseline_number_id: string | null;
    baseline_unknown: Unknown | null;
    guardrails: { name: string; why: string }[];
    assumptions: Assumption[];
  };
  context: {
    facts: { id: string; label: string; value: string; number_id: string | null; source_id: string }[];
    platforms: ("web_mobile" | "web_desktop" | "ios" | "android")[];
    not_visible: string[];
  };
  segments: {
    name: string;
    job: string;
    needs: string;
    helped_by: HypKey | null;
    assumption: Assumption;
  }[];
  audit: {
    steps: {
      step: JourneyStep;
      applicable: boolean;
      not_reachable_reason: string | null;
      findings: Finding[];
    }[];
    costliest_1: Callout;
    costliest_2: Callout;
    costliest_3: Callout;
  };
  competitors: {
    list: {
      name: string;
      url: string;
      origin: "user_provided" | "suggested";
      what_works: string;
      borrow: string;
      screenshot_id: string | null;
      source_id: string;
    }[];
    where_you_are_stronger: { point: string; source_id: string }[];
  };
  design_gaps: Record<
    GapKey,
    {
      verdict: "ok" | "issue" | "not_measured";
      points: { text: string; number_id: string | null; screenshot_id: string | null }[];
    }
  >;
  hypotheses: Record<HypKey, Hypothesis>;
  if_wrong: Record<HypKey, string>;
  needs: { item: string; type: "access" | "data" | "decision"; why: string }[];
}

export interface ValidatorEntry {
  path: string;
  issue: string;
  action: "dropped_sentence" | "dropped_number" | "flagged" | "fixed" | "error";
  text?: string;
}

export interface PlanWeek {
  weeks: string; // "Weeks 0–1"
  title: string;
  items: string[];
}

// The final document stored and rendered.
export interface ReportDoc {
  id: string;
  generatedAt: string;
  input: JobInput;
  productUrl: string;
  report: Report;
  sources: Source[];
  screenshots: Screenshot[];
  pages: Pick<CrawledPage, "id" | "url" | "finalUrl" | "title" | "kind" | "fetchedAt" | "status">[];
  blocked: BlockedPage[];
  measurementNotes: string[];
  plan: PlanWeek[];
  validator: { entries: ValidatorEntry[]; ok: boolean };
  requestLog: Evidence["requestLog"];
  models: { analysis: string; labels: string };
  durationSec: number;
}
