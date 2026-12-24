import { eq, isNull, notInArray, sql } from "drizzle-orm";
import { questions } from "@content/answers";
import type { Database } from "@/db/client";
import { asks, passages, sources } from "@/db/schema";

/**
 * Turns texts into numbers that stand for their meaning. Texts that mean the same get numbers that are close,
 * so "What do I pay before I move in?" finds "security fee" although no word is the same.
 * In our test of three models this one was the best. It is part of the free plan and needs about 0.05 neurons for a question.
 */
const MODEL = "@cf/qwen/qwen3-embedding-0.6b";
/** The model finds more when a question says what it is for. Passages stay as they are. */
const TASK = "Instruct: Given a question from an international student in Finland, retrieve official passages that answer it\nQuery:";
const AT_ONCE = 50;

export type Means = (texts: string[], wait?: number) => Promise<number[][] | null>;

/** Gives null when the service is down or its free allowance is used up. Lumi then searches only by words. */
export const means: Means = async (texts, wait = 3_000) => {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: key } = process.env;
  if (!account || !key) return null;
  try {
    const reply = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/embeddings`, {
      method: "POST",
      signal: AbortSignal.timeout(wait),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, input: texts }),
    });
    if (!reply.ok) {
      console.error(`The meaning service answered ${reply.status}`);
      return null;
    }
    const { data } = (await reply.json()) as { data?: { embedding: number[] }[] };
    return data?.length === texts.length ? data.map(({ embedding }) => embedding) : null;
  } catch (error) {
    console.error(`The meaning service failed: ${error instanceof Error ? error.name : "unknown"}`);
    return null;
  }
};

export const asQuestion = (text: string) => TASK + text;

/** Gives a meaning to every passage and ready question that has none yet. Returns how many are done and how many are left. */
export async function learn(db: Database, read: Means = means) {
  const rows = await db
    .select({ id: passages.id, title: sources.title, heading: passages.heading, body: passages.body })
    .from(passages)
    .innerJoin(sources, eq(sources.id, passages.sourceId))
    .where(isNull(passages.meaning));
  let done = 0;
  for (let first = 0; first < rows.length; first += AT_ONCE) {
    const part = rows.slice(first, first + AT_ONCE);
    const found = await read(part.map(({ title, heading, body }) => `${title} > ${heading}\n${body}`), 20_000);
    if (!found) break;
    const list = part.map(({ id, body }, index) => sql`(${id}::int, ${body}::text, ${JSON.stringify(found[index])}::vector)`);
    // The text may have changed in the meantime. Then it waits for the next time.
    await db.execute(sql`update passages set meaning = new.meaning from (values ${sql.join(list, sql`, `)}) as new(id, body, meaning) where passages.id = new.id and passages.body = new.body`);
    done += part.length;
  }

  const known = await db.select({ id: asks.id, question: asks.question }).from(asks);
  const missing = Object.entries(questions).filter(([id, question]) => !known.some((row) => row.id === id && row.question === question));
  if (missing.length) {
    const found = await read(missing.map(([, question]) => asQuestion(question)), 20_000);
    if (found) {
      const values = missing.map(([id, question], index) => ({ id, question, meaning: found[index]! }));
      await db.insert(asks).values(values).onConflictDoUpdate({ target: asks.id, set: { question: sql`excluded.question`, meaning: sql`excluded.meaning` } });
      done += missing.length;
    }
  }
  await db.delete(asks).where(notInArray(asks.id, Object.keys(questions)));
  return { done, left: rows.length + missing.length - done };
}
