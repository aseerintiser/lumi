import type { Draft, Verdict } from "./types";

/**
 * One place that talks to the AI companies, so a company or a model can change without touching the rest.
 * Every job has a first choice and a backup from another company.
 */
export type Service = { company: "groq" | "cloudflare"; model: string; daily: number; wait: number; extra: object };

export const SERVICES = {
  /** Reads the passages and writes the reply. */
  write: [
    // Groq gives 100 a day. The portfolio assistant uses the same account, so Lumi leaves it 30.
    { company: "groq", model: "openai/gpt-oss-120b", daily: 70, wait: 10_000, extra: { reasoning_effort: "low" } },
    { company: "cloudflare", model: "@cf/openai/gpt-oss-120b", daily: 100, wait: 18_000, extra: { reasoning_effort: "low" } },
  ],
  /**
   * Compares Lumi's words with the official sentence. In our test of 18 pairs Gemma was the best reader,
   * and it was as good without extra thinking. It comes from another company than the writer,
   * so the two are less likely to make the same mistake.
   */
  compare: [
    {
      company: "cloudflare",
      model: "@cf/google/gemma-4-26b-a4b-it",
      daily: 220,
      // Usually it needs one or two seconds. When it is slow, the backup is faster than waiting.
      wait: 5_000,
      extra: { chat_template_kwargs: { enable_thinking: false } },
    },
    { company: "groq", model: "qwen/qwen3.8-27b", daily: 95, wait: 8_000, extra: { reasoning_effort: "none" } },
  ],
} satisfies Record<string, Service[]>;

const COMPANIES = {
  groq: () => ({ url: "https://api.groq.com/openai/v1/chat/completions", key: process.env.GROQ_API_KEY }),
  cloudflare: () => ({
    url: `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/chat/completions`,
    key: process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN,
  }),
};

export type Shape<T> = { name: string; schema: object; fits: (value: unknown) => value is T };

/** Asks for an answer in a fixed shape. Gives null when anything goes wrong, and never logs what people typed. */
export async function ask<T>(service: Service, system: string, user: string, { name, schema, fits }: Shape<T>): Promise<T | null> {
  const { url, key } = COMPANIES[service.company]();
  if (!key) return null;
  // Groq promises the shape. Cloudflare does not, so there we also describe it, and we check it for both.
  const shape = service.company === "groq" ? "" : `\n\nAnswer only with one JSON object in this shape:\n${JSON.stringify(schema)}`;
  try {
    const reply = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(service.wait),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: service.model,
        messages: [{ role: "system", content: system + shape }, { role: "user", content: user }],
        temperature: 0.2,
        max_tokens: 1200,
        response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
        ...service.extra,
      }),
    });
    if (!reply.ok) {
      console.error(`${service.company} answered ${reply.status}`);
      return null;
    }
    const body = (await reply.json()) as { choices?: { message?: { content?: string | null } }[] };
    const content = body.choices?.[0]?.message?.content ?? "";
    const value: unknown = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
    if (fits(value)) return value;
    console.error(`${service.company} answered in another shape`);
  } catch (error) {
    console.error(`${service.company} failed: ${error instanceof Error ? error.name : "unknown"}`);
  }
  return null;
}

const text = { type: "string" };
const object = (properties: Record<string, object>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const texts = (value: Record<string, unknown>, ...names: string[]) => names.every((name) => typeof value[name] === "string");

export const draftShape: Shape<Draft> = {
  name: "reply",
  schema: object({
    notFound: text,
    kind: { type: "string", enum: ["answer", "talk", "none"] },
    reminder: object({ text, quote: text }),
    opening: text,
    facts: { type: "array", items: object({ text, key: text, passage: { type: "integer" }, quote: text }) },
    question: text,
  }),
  fits(value): value is Draft {
    const draft = value as Draft;
    return (
      texts(value as Record<string, unknown>, "notFound", "opening", "question") &&
      ["answer", "talk", "none"].includes(draft.kind) &&
      texts(draft.reminder ?? {}, "text", "quote") &&
      Array.isArray(draft.facts) &&
      draft.facts.every((fact) => texts(fact, "text", "key", "quote") && Number.isInteger(fact.passage))
    );
  },
};

export const verdictShape: Shape<Verdict> = {
  name: "verdict",
  schema: object({
    talkHasFact: { type: "boolean" },
    pairs: { type: "array", items: object({ difference: text, misleads: { type: "boolean" } }) },
  }),
  fits(value): value is Verdict {
    const verdict = value as Verdict;
    return (
      typeof verdict.talkHasFact === "boolean" &&
      Array.isArray(verdict.pairs) &&
      verdict.pairs.every((pair) => texts(pair, "difference") && typeof pair.misleads === "boolean")
    );
  },
};
