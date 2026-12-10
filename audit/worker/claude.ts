// Claude API calls: screenshot labels (Haiku), competitor discovery (Opus + web search),
// analysis with structured output (Opus).
import Anthropic from "@anthropic-ai/sdk";
import type { Report, Screenshot, ScreenshotLabel } from "../lib/types";
import { COMPETITOR_SYSTEM_PROMPT, LABEL_SYSTEM_PROMPT, METHOD_SYSTEM_PROMPT } from "./prompt";

export const ANALYSIS_MODEL = "claude-opus-5-5";
export const LABEL_MODEL = "claude-haiku-5-5";
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

let client: Anthropic | null = null;
function api() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY
  return client;
}

// ---------- labels ----------

const LABEL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["page_kind", "primary_cta_text", "visible_blockers", "summary"],
  properties: {
    page_kind: {
      type: "string",
      enum: ["home", "catalogue", "search", "item", "pricing", "features", "contact", "checkout", "signup", "login", "help", "about", "store_listing", "other"],
    },
    primary_cta_text: { anyOf: [{ type: "string" }, { type: "null" }], description: "Label of the most prominent call to action, copied exactly, or null" },
    visible_blockers: { type: "array", items: { type: "string" }, description: "Things on screen that get in the way: cookie banners, pop-ups, app install prompts, empty states, errors" },
    summary: { type: "string", description: "One sentence: what this screen shows" },
  },
} as const;

export async function labelScreenshot(s: Screenshot, image: Buffer, pageTitle: string): Promise<ScreenshotLabel | null> {
  const res = await api().messages.create({
    model: LABEL_MODEL,
    max_tokens: 1024,
    system: LABEL_SYSTEM_PROMPT,
    output_config: { format: { type: "json_schema", schema: LABEL_SCHEMA } },
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image.toString("base64") } },
          { type: "text", text: `First screen of ${s.url} on ${s.viewport}. Page title: "${pageTitle}". Label it.` },
        ],
      },
    ],
  });
  if (res.stop_reason === "refusal") return null;
  const text = res.content.find((b) => b.type === "text");
  return text && text.type === "text" ? (JSON.parse(text.text) as ScreenshotLabel) : null;
}

// ---------- competitor discovery ----------

export interface SuggestedCompetitor {
  name: string;
  url: string;
  why: string;
}

export async function discoverCompetitors(args: {
  productUrl: string;
  title: string;
  description: string;
  market?: string;
  known: string[];
  want: number;
}): Promise<{ list: SuggestedCompetitor[]; seenUrls: string[] }> {
  const prompt = `Product: ${args.title}
URL: ${args.productUrl}
What the home page says: ${args.description.slice(0, 1200)}
Market or country: ${args.market || "not given; infer from the site language and domain"}
Competitors the user already named: ${args.known.join(", ") || "none"}

Find ${args.want} direct competitors (same category, same market where possible) that are not already named. For competitors the user named without a URL, find their official website too.
Finish with a JSON block only, in this shape:
{"competitors":[{"name":"...","url":"https://...","why":"one short sentence"}]}`;

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: prompt }];
  let res: Anthropic.Beta.BetaMessage | null = null;
  const seen = new Set<string>();
  for (let turn = 0; turn < 4; turn++) {
    res = await api().beta.messages.create({
      model: ANALYSIS_MODEL,
      max_tokens: 8000,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: COMPETITOR_SYSTEM_PROMPT,
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 6 }],
      messages,
    });
    for (const b of res.content) {
      if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
        for (const r of b.content) if (r.type === "web_search_result") seen.add(r.url);
      }
    }
    if (res.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: res.content });
  }
  if (!res || res.stop_reason === "refusal") return { list: [], seenUrls: [...seen] };
  const text = res.content.filter((b) => b.type === "text").map((b) => (b as Anthropic.Beta.BetaTextBlock).text).join("\n");
  const m = text.match(/\{[\s\S]*"competitors"[\s\S]*\}/);
  if (!m) return { list: [], seenUrls: [...seen] };
  try {
    const parsed = JSON.parse(m[0]) as { competitors: SuggestedCompetitor[] };
    // Keep only competitors whose host appeared in real search results.
    const hosts = new Set([...seen].map((u) => hostOf(u)));
    const list = parsed.competitors.filter((c) => c.url && hosts.has(hostOf(c.url)));
    return { list, seenUrls: [...seen] };
  } catch {
    return { list: [], seenUrls: [...seen] };
  }
}

export function hostOf(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// ---------- analysis ----------

export interface AnalysisImage {
  id: string;
  caption: string;
  data: Buffer;
}

export interface AnalysisResult {
  report: Report;
  usage: Anthropic.Beta.BetaUsage;
  history: Anthropic.Beta.BetaMessageParam[];
}

async function streamAnalysis(messages: Anthropic.Beta.BetaMessageParam[], schema: Record<string, unknown>) {
  const stream = api().beta.messages.stream({
    model: ANALYSIS_MODEL,
    max_tokens: 64000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "high", format: { type: "json_schema", schema } },
    system: [{ type: "text", text: METHOD_SYSTEM_PROMPT, cache_control: { type: "ephemeral", ttl: "1h" } }],
    messages,
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("The model declined to write this analysis.");
  if (msg.stop_reason === "max_tokens") throw new Error("The analysis was cut off by the output limit.");
  const text = msg.content.filter((b) => b.type === "text").map((b) => (b as Anthropic.Beta.BetaTextBlock).text).join("");
  return { msg, report: JSON.parse(text) as Report };
}

export async function analyze(evidenceText: string, images: AnalysisImage[], schema: Record<string, unknown>): Promise<AnalysisResult> {
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const img of images) {
    content.push({ type: "text", text: `Screenshot ${img.id}: ${img.caption}` });
    content.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: img.data.toString("base64") } });
  }
  content.push({ type: "text", text: evidenceText });
  content.push({ type: "text", text: "Write the audit as JSON that follows the schema. Apply every hard rule." });
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content }];
  const { msg, report } = await streamAnalysis(messages, schema);
  return { report, usage: msg.usage, history: [...messages, { role: "assistant", content: msg.content }] };
}

/** One repair pass when the validator found problems that need the model. */
export async function repair(prev: AnalysisResult, problems: string[], schema: Record<string, unknown>): Promise<AnalysisResult> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    ...prev.history,
    {
      role: "user",
      content: `The validator rejected parts of this JSON:\n- ${problems.join("\n- ")}\n\nReturn the full corrected JSON. Keep everything else the same. Do not change thresholds or durations that were valid.`,
    },
  ];
  const { msg, report } = await streamAnalysis(messages, schema);
  return { report, usage: msg.usage, history: [...messages, { role: "assistant", content: msg.content }] };
}
