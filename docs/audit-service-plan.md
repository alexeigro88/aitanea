# Link-based product audit service: plan, report schema, landing copy

Status: **draft for approval (step 1 of 6)**. No service code has been written yet.

---

## 0. Decisions I need from you

| # | Question | My recommendation |
|---|---|---|
| 1 | Where should the app live? This repo currently holds an unrelated design handoff bundle (event/map prototype in `app.jsx`, `event.jsx`, etc.). | Put the service in `audit/` (Next.js app) and `audit/worker/` (Playwright worker). Leave existing files untouched. Vercel project root = `audit/`. |
| 2 | Anthropic API key, with billing and web search enabled in Claude Console. | You add it yourself as `ANTHROPIC_API_KEY` in Vercel and in the worker host. Never in chat or git. |
| 3 | Worker host (browser + Lighthouse need ~1.5 GB RAM and up to 10 min per job; too tight for a Vercel function). | **Railway** (Docker, simplest), or Fly.io / Render. You create the account; I provide the Dockerfile. |
| 4 | Storage for jobs, progress and reports. | **Upstash Redis** (jobs, queue, progress, rate limits) + **Vercel Blob** (screenshots, report JSON, PDF, Markdown). |
| 5 | Lighthouse: run in the worker or via Google PageSpeed Insights API? | In the worker (no extra key). PSI key only as a fallback if worker memory is tight. |
| 6 | Typo search check. A site search is usually a `GET` URL like `/search?q=...`. Opening that URL is navigation, not a form submission, but it is a request the site's search box would make. | Allowed **only** when the search URL pattern is visible in a link or a `GET` form's `action` and robots.txt allows it. We open the URL directly, never type into or submit a form. If the search is `POST` or JS-only, we report "Not measured". Please confirm. |
| 7 | Two public test products (step 6.2). Must allow crawling in robots.txt. | Marketplace/catalogue: **Discogs** or **Reverb**. SaaS: **Cal.com** or **Plausible**. I will check robots.txt before running; pick one of each or name your own. |

Vercel is already connected in this session, so I can create the project and deploy once you approve (step 6.5).

---

## 1. Architecture

```
Browser ──► Next.js on Vercel ───────────────► Upstash Redis
            • landing page /                    • queue: jobs:pending (list)
            • POST /api/jobs  (validate, SSRF,  • job:{id} (status, steps, progress)
              rate limit, enqueue)              • ratelimit:{ip}
            • GET  /api/jobs/:id (progress)
            • /r/:id  report page (polls)         ▲
            • /r/:id.md, /r/:id.pdf (Blob)        │ progress writes
                                                  │
                         Worker on Railway (Docker: Node 22 + Chromium + Lighthouse)
                         1. robots.txt + URL re-check
                         2. crawl ≤15 internal pages at 390 and 1440 px, screenshots
                         3. deterministic measurements (code, not LLM)
                         4. Lighthouse mobile + desktop on home and 2 key pages
                         5. competitors: user list, else web search ("suggested")
                         6. Haiku 5.5: label screenshots (page type, primary CTA)
                         7. Opus 5.5: analysis → JSON (structured output)
                         8. validator (sources, exactly 3 hypotheses, wording)
                         9. Markdown + PDF render, upload to Vercel Blob
```

**Job lifecycle and progress steps shown on `/r/:id`:**
`queued → checking robots.txt → crawling (n/15 pages) → measuring → Lighthouse → competitors → labelling screenshots → writing analysis → validating → rendering → done | failed (reason)`

**Limits and safety**
- Rate limit: 3 reports per IP per 24 h, 1 concurrent per IP (Upstash sliding window).
- Per report: 15 pages, 10 min wall clock, 3 Lighthouse runs, 5 competitors × 3 pages.
- URL rules: `http`/`https` only; reject `localhost`, `*.local`, `*.internal`, IP literals; resolve DNS and reject private, loopback, link-local, CGNAT and metadata ranges (IPv4 and IPv6); re-check on every redirect and every request the browser makes (Playwright `route` handler); max 5 redirects.
- Read-only browser: Playwright `route` aborts every non-`GET`/`HEAD` request; no `click()` on submit buttons, `tel:`, `mailto:`, buy/checkout actions; no form filling; no cookies kept between jobs; a stable user agent `ProductAuditBot/1.0 (+<site>/bot)`; robots.txt honoured for that UA and `*`.
- Login walls: if a key page redirects to a login or returns 401/403, record it and list it under "What we need to start".
- App Store / Google Play links: we audit the public store listing (screenshots, rating, copy, metadata) and the developer's website if linked. The app itself is not opened; this is stated in the report.

**Claude API usage** (I will re-check the live docs for tool use, vision, structured outputs, web search and prompt caching before coding, as you asked):
- `claude-opus-5-5`, adaptive thinking, `effort: "high"`, streaming, `output_config.format` with the report JSON Schema, server-side refusal fallback enabled.
- The method system prompt (~8–10K tokens: the method, the hard rules, the schema guide) sits first with `cache_control` so it is cached across jobs. Volatile input (screenshots, measurements, page text) comes after the breakpoint.
- `claude-haiku-5-5` labels each screenshot (page type, visible primary CTA text, visible blockers). Cheap, runs in parallel.
- Web search tool (`web_search_20260318`) only in a separate competitor-discovery call, when the user gave no competitors. Results are labelled "suggested" and each carries its URL.
- Per-job source IDs are injected into the schema as an `enum`, so the model can only cite sources that exist.

---

## 2. Report JSON schema

### 2.1 How "every number has a source" is enforced

1. **Sources are created by code, not by the model.** Before the analysis call, the worker builds a `sources` registry:
   - `m-*` measurement (page URL, viewport, timestamp, method);
   - `u-*` user input (the field the user filled);
   - `p-*` public source (URL from web search or the store listing, fetched date);
   - `t-*` target set by this report (thresholds, durations), created by the validator from the hypothesis fields.
2. **Numbers in prose are tokens.** Free text may not contain digits. A number is written as `{{n:<number_id>}}`, and each `number` object has `value`, `unit`, `display` and `source_id`.
3. **Validator** (runs in code after the call):
   - every `{{n:id}}` resolves to a `number` whose `source_id` exists → else the token and its sentence are dropped and logged;
   - any raw digit left in prose (outside URLs, product names quoted from the site, and dates in `sources`) → the sentence is dropped;
   - exactly 3 hypotheses (also guaranteed by schema shape: three named fields, not an array);
   - every hypothesis has a numeric threshold and duration;
   - every `quoted_ui_text` string is found verbatim in crawled page text or Haiku labels → else flagged "not verified" and rendered in plain text, not as a quote;
   - every `finding_id` / `fact_id` reference resolves (facts live in one place; other sections reference them);
   - failure count is shown in "Sources & method".
4. **"Not measured"** is a first-class value: `{ "status": "not_measured", "reason": "Needs analytics access" }`.

### 2.2 Schema (TypeScript notation; compiled to JSON Schema for `output_config.format`)

```ts
// ---------- shared ----------
type SourceId = string;          // enum of this job's source ids, injected per job
type NumberId = string;          // "n1", "n2", ...
type FindingId = string;         // "f1", ...
type FactId = string;            // "c1", ... context facts

type Num = {
  id: NumberId;
  value: number;
  unit: "percent" | "count" | "seconds" | "ms" | "px" | "ratio" | "score" | "steps" | "screens" | "currency" | "weeks" | "days";
  display: string;               // "26%", "3 steps", "1 letter"
  source_id: SourceId;
  kind: "measured" | "user_provided" | "public" | "target";
};

type Unknown = { status: "not_measured"; reason: string; how_to_get: string };

type Assumption = { text: string; how_to_verify: string };   // rendered with an "Assumption" tag

// ---------- top level ----------
type Report = {
  meta: {
    product_name: string;        // exactly as on the site
    url: string;
    product_type: "marketplace" | "ecommerce" | "saas" | "content" | "mobile_app" | "service" | "other";
    generated_at: string;        // ISO, set by code
    user_goal: string | null;
    market: string | null;
  };

  numbers: Num[];                // single registry of every number in the document

  // 1. Summary in 5 minutes
  summary: {
    main_problem: string;                           // prose with {{n:id}} tokens
    top_findings: [FindingId, FindingId, FindingId]; // references into audit.steps[].findings
    hypothesis_order: string;                        // one line, refers to hypotheses by name
    needed_to_start: string[];                       // short refs into section 12
  };

  // 2. Task & approach
  task: {
    north_star_metric: { name: string; rationale: string; baseline: NumberId | Unknown };
    guardrails: { name: string; why: string }[];    // revenue, SEO, speed ...
    assumptions: Assumption[];
  };

  // 3. Context (only what is visible)
  context: {
    facts: { id: FactId; label: string; value: string; number_id: NumberId | null; source_id: SourceId }[];
    platforms: ("web_mobile" | "web_desktop" | "ios" | "android")[];
    not_visible: string[];       // e.g. "Traffic split by platform"
  };

  // 4. Who comes and why (3–4)
  segments: {
    name: string;
    job: string;
    needs: string;
    helped_by: "fix_first" | "main_bet" | "follow_up" | null;
    assumption: Assumption;      // every segment is a working assumption
  }[];

  // 5. Audit: where people drop off
  audit: {
    steps: {
      step: "see" | "find" | "filter" | "decide" | "contact_or_buy" | "complete" | "return";
      applicable: boolean;       // e.g. "filter" n/a for a single-product SaaS
      findings: {
        id: FindingId;
        blocker: string;
        evidence: { screenshot_id: string | null; number_id: NumberId | null; quoted_ui_text: string | null };
        severity: "high" | "medium" | "low";
        fixed_by: "fix_first" | "main_bet" | "follow_up" | null;
      }[];
      not_reachable_reason: string | null;   // e.g. "behind login", "submits a form"
    }[];
    costliest: [Callout, Callout, Callout];  // the 3 large callouts
  };
  // Callout = { finding_id: FindingId; number_id: NumberId; headline: string }

  // 6. Competitors (3–5)
  competitors: {
    list: {
      name: string;
      url: string;
      origin: "user_provided" | "suggested";
      what_works: string;
      borrow: string;
      evidence: { screenshot_id: string | null; source_id: SourceId };
    }[];
    where_you_are_stronger: { point: string; evidence_source_id: SourceId }[];
  };

  // 7. Design gaps
  design_gaps: Record<
    "hierarchy_cta" | "consistency" | "accessibility" | "mobile" | "speed" | "empty_error_states" | "copy",
    { verdict: "ok" | "issue" | "not_measured"; points: { text: string; number_id: NumberId | null; screenshot_id: string | null }[] }
  >;

  // 8. Hypotheses: exactly 3, as named fields
  hypotheses: { fix_first: Hypothesis; main_bet: Hypothesis; follow_up: Hypothesis };

  // 11. Risks (one per hypothesis, same keys)
  if_wrong: { fix_first: string; main_bet: string; follow_up: string };

  // 12. What we need to start
  needs: { item: string; type: "access" | "data" | "decision"; why: string }[];
};

type Hypothesis = {
  name: string;
  change: string;
  journey_step: "see" | "find" | "filter" | "decide" | "contact_or_buy" | "complete" | "return";
  addresses: FindingId[];
  risk: string;
  test: "before_after" | "ab";
  duration: NumberId;            // kind "target", unit weeks/days
  // 9. Metrics table row
  metrics: {
    primary: string;
    early_signal: string;
    threshold: NumberId;         // kind "target", e.g. +3% vs week 0 baseline
    guardrail: { metric: string; max_drop: NumberId };
    business_value: string;
  };
};
```

**Built by code, not by the model:**
- **10. Plan by weeks:** generated from hypothesis order and durations. Weeks 0–1 analytics tagging and baseline, then fix first, main bet, follow-up.
- **13. Sources & method:** the `sources` registry (pages opened with timestamps, measurements with method, public links), assumptions list, and validator log.
- Screenshot IDs come from the crawl; the model cannot invent them (also an injected `enum`).

### 2.3 Deterministic measurements (worker, code only)

| Measurement | How | Output |
|---|---|---|
| Screens until first CTA | At 390×844 and 1440×900, find the primary CTA (largest visible button/link with an action label, confirmed by Haiku label); `top / viewport height` | `screens` |
| Steps to contact or purchase | BFS over internal links (no clicks on submit, `tel:`, `mailto:`) from home to the first page with a contact/checkout form or contact button | `steps` |
| Cards missing price or key field | On catalogue pages, detect repeated card nodes; share without a currency/price pattern, without image, without title | `percent` + sample size |
| Typo search | If a `GET` search URL pattern exists (see decision 6): query a real item title from the catalogue with one letter swapped; compare result count to the correct spelling | `count` vs `count` |
| Text contrast | axe-core `color-contrast` on each page at both widths | failing nodes count, worst ratio |
| Tap targets | Interactive elements under 24×24 px (WCAG 2.2 AA) and under 44×44 px at 390 px | `count` |
| Lighthouse | Performance, Accessibility, SEO, Best Practices; LCP, CLS, TBT (lab) | `score`, `ms` |
| Meta and OG | title, description, canonical, `og:*`, `twitter:*`, `lang`, viewport | present/missing |
| Images without alt | Count of `<img>` without `alt` among visible images | `count` |
| Focus visibility | Tab through first 20 focusable elements, diff screenshots for a visible focus ring | `count` without visible focus |

---

## 3. Landing page copy (English)

Style rules applied: blue only on clickable elements, neutral grey status tags, no decorative accents, no middle dots, no icons in text buttons, one 8 px spacing scale, Inter, layouts at 1440 / 768 / 390. No testimonials, logos or counters.

### Hero
**Paste a link. Get a product audit your team can act on.**

A step-by-step look at where people drop off, three hypotheses with success thresholds, and a plan by weeks. Every number has a source.

`[ https://your-product.com            ]` **Analyze**

Optional details (collapsed): Goal, Market or country, Competitors you know (up to 3), Numbers you already have (traffic, platform split, conversion).

Works with websites, web apps, App Store and Google Play pages.

### What you get
**One document. Thirteen sections. Built to be acted on.**

1. **Summary in 5 minutes.** The main problem, three findings with numbers, and the order to test.
2. **Task and approach.** The metric to move and what must not get worse.
3. **Context.** Product type, market, platforms and catalogue size, from what is visible on your site.
4. **Who comes and why.** Three or four segments, marked as assumptions, with how to validate them.
5. **Where people drop off.** Each journey step with the blocker, the evidence and the fix.
6. **Competitors.** What works for them, what to borrow, and where you are stronger.
7. **Design gaps.** Hierarchy, consistency, accessibility, mobile, speed, empty states and copy.
8. **Three hypotheses.** Fix first, main bet, follow-up.
9. **Metrics.** Primary metric, early signal, threshold, guardrail and business value for each.
10. **Plan by weeks.** Analytics first, then the hypotheses in order.
11. **What if we are wrong.** The next move if a hypothesis misses its threshold.
12. **What we need to start.** Access, data and decisions from your team.
13. **Sources and method.** Every page opened, every measurement taken, every assumption.

Download as PDF or Markdown, or share the link.

### Sample report
**A real report, generated by the service.**

Section filled after step 6.3 with the better of the two test reports: product name, date generated, the three callouts from that report, and a link to open the full report. No numbers appear here before that report exists.

### How it works
**Link, evidence, report.**

1. **Paste a link.** Add a goal, market or competitors if you have them. All optional.
2. **We collect evidence.** A headless browser opens up to 15 public pages on mobile and desktop, takes screenshots, and measures what can be measured in code: contrast, tap targets, speed, steps to contact, missing prices.
3. **You get the report.** Claude turns the evidence into a document with three hypotheses, thresholds set in advance, and a plan. You watch each step as it runs.

### Method
**The same method every time.**

The report follows one structure, from the task to the plan, so two audits can be compared side by side.

**Every number has a source.** A measurement with the page and date, a number you gave us, or a public link. Where there is no data, the report says "Not measured" and what it needs.

**Three hypotheses with thresholds.** Never more. Each has a success threshold and a duration, set before the test starts.

**We never log in or submit forms.** No sign-ups, no purchases, no calls. We read public pages only and respect robots.txt.

### FAQ
**What happens to my data?**
We store the URL you entered, the screenshots, the measurements and the report so the link keeps working. Reports are private to anyone without the link. Page content is sent to the Anthropic API to write the analysis. Ask us to delete a report and we remove it with its screenshots. *(Retention period to be set with you; I will not state one until it is configured.)*

**How long does it take?**
A few minutes. The report page shows each step as it runs. *(Replaced with the measured range from the test runs in step 6.2.)*

**What if my product is behind a login?**
We only audit public pages. If a key part of the journey needs a login, the report says so and lists it under "What we need to start", so your team can share access for a follow-up.

**How accurate is it?**
Measurements are taken by code and can be checked against the screenshots in the report. The analysis is written by an AI model and can be wrong, so every claim points to its evidence and every assumption is marked with how to verify it. Segments and hypotheses are a starting point for your team, not a verdict.

**Can it audit a mobile app?**
It audits the public App Store or Google Play listing and the linked website. It does not install or open the app.

### Footer
Product audit. Public pages only. We respect robots.txt.
Links: Method, Sample report, FAQ, Privacy.

---

## 4. Order of work after approval

1. Re-read live Claude API docs (tool use, vision, structured outputs, web search, prompt caching).
2. Scaffold `audit/` (Next.js App Router, TypeScript) and `audit/worker/` (Node + Playwright + Lighthouse + axe-core, Dockerfile).
3. URL validation, SSRF guard, rate limit, queue, progress API.
4. Crawler and measurements, with unit tests for the SSRF guard and the validator.
5. Claude calls, schema, validator, Markdown and PDF render.
6. Landing page and report page.
7. Run on 2 public products (step 6.2); check sources, 3 hypotheses, zero non-GET requests (from the worker's request log).
8. Put the better report into "Sample report"; screenshots at 1440 and 390 of landing and report.
9. Show you the changes and wait for approval before deploying.
