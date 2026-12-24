/** One place that talks to an AI company, so the company or the model can change without touching the rest. */
type Schema = { name: string; schema: object };

export const WRITER = "openai/gpt-oss-120b";
/** From another company than the writer, so the two are less likely to make the same mistake. */
export const READER = "qwen/qwen3.8-27b";

/** Asks for an answer in a fixed shape. Gives null when anything goes wrong, and never logs what people typed. */
export async function ask<T>(model: string, system: string, user: string, { name, schema }: Schema): Promise<T | null> {
  if (!process.env.GROQ_API_KEY) return null;
  try {
    const reply = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        temperature: 0.2,
        // In our test the reader was as good without extra thinking, and four times faster.
        reasoning_effort: model === READER ? "none" : "low",
        max_completion_tokens: 1200,
        response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
      }),
    });
    if (!reply.ok) {
      console.error(`The AI service answered ${reply.status}`);
      return null;
    }
    const body = (await reply.json()) as { choices?: { message?: { content?: string } }[] };
    return JSON.parse(body.choices?.[0]?.message?.content ?? "") as T;
  } catch (error) {
    console.error(`The AI service failed: ${error instanceof Error ? error.name : "unknown"}`);
    return null;
  }
}

const text = { type: "string" };
const object = (properties: Record<string, object>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

export const draftSchema: Schema = {
  name: "reply",
  schema: object({
    kind: { type: "string", enum: ["answer", "talk", "none"] },
    opening: text,
    facts: { type: "array", items: object({ text, key: text, passage: { type: "integer" }, quote: text }) },
    notFound: text,
    question: text,
  }),
};

export const verdictSchema: Schema = {
  name: "verdict",
  schema: object({
    talkHasFact: { type: "boolean" },
    pairs: { type: "array", items: object({ difference: text, misleads: { type: "boolean" } }) },
  }),
};
