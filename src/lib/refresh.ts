import { createHash } from "node:crypto";
import { and, eq, gte, lt, notInArray, sql } from "drizzle-orm";
import type { Ready } from "@content/answers";
import type { Source } from "@content/sources";
import type { Database } from "@/db/client";
import { answers, checks, passages, sources, visitors } from "@/db/schema";
import { today } from "@/db/usage";
import { type Reading, readSource } from "./read-source";
import { hasSentence, withoutRepeats } from "./text";

/** Reads every official page once and saves what changed. An unreadable page keeps its old text and date. */
export async function refresh(db: Database, list: Source[], read: (source: Source) => Promise<Reading> = readSource) {
  await db.delete(sources).where(notInArray(sources.id, list.map(({ id }) => id)));

  const readings: Reading[] = [];
  for (const source of list) readings.push(await read(source));
  const texts = withoutRepeats(readings.map(({ passages }) => passages));

  const report: { id: string; result: Reading["result"]; passages: number }[] = [];
  for (const [index, source] of list.entries()) {
    const { id, institution, place, title, url } = source;
    const [known] = await db
      .insert(sources)
      .values({ id, institution, place, title, url })
      .onConflictDoUpdate({ target: sources.id, set: { institution, place, title, url } })
      .returning({ fingerprint: sources.fingerprint });

    const reading = readings[index]!;
    const text = texts[index]!;
    const readable = text.length > 0;
    const fingerprint = createHash("sha256").update(JSON.stringify(text)).digest("hex");
    if (readable && fingerprint !== known?.fingerprint) await savePassages(db, id, text);

    await db
      .update(sources)
      .set({ result: reading.result, ...(readable && { fingerprint, readAt: sql`now()` }) })
      .where(eq(sources.id, id));
    await db.insert(checks).values({ sourceId: id, result: reading.result, status: reading.status });
    report.push({ id, result: reading.result, passages: text.length });
  }
  return report;
}

export const readyId = ({ city, id, coming }: Pick<Ready, "city" | "id" | "coming">) => `${city} ${id} ${coming}`;

/** Looks for the proof of every ready answer in the saved text. An answer without its proof is taken away until a person looks. */
export async function checkAnswers(db: Database, list: Ready[]) {
  const rows = await db.select({ sourceId: passages.sourceId, body: passages.body }).from(passages);
  const has = (source: string, sentence: string) =>
    hasSentence(rows.filter(({ sourceId }) => sourceId === source).map(({ body }) => body).join("\n"), sentence.replace(/[[\]]/g, ""));

  const gone: string[] = [];
  for (const answer of list) {
    const { source, sentence, other } = answer;
    const id = readyId(answer);
    const found = has(source, sentence) && (!other || has(other.source, other.sentence));
    if (!found) gone.push(id);
    const row = { sourceId: source, sentence: sentence.replace(/[[\]]/g, ""), found, checkedAt: sql`now()` };
    await db.insert(answers).values({ id, ...row }).onConflictDoUpdate({ target: answers.id, set: row });
  }
  if (list.length) await db.delete(answers).where(notInArray(answers.id, list.map(readyId)));
  await db.delete(visitors).where(lt(visitors.day, today));
  return gone;
}

async function savePassages(db: Database, sourceId: string, list: Reading["passages"]) {
  await db
    .insert(passages)
    .values(list.map((passage, position) => ({ sourceId, position, ...passage })))
    .onConflictDoUpdate({
      target: [passages.sourceId, passages.position],
      set: { heading: sql`excluded.heading`, body: sql`excluded.body` },
    });
  await db.delete(passages).where(and(eq(passages.sourceId, sourceId), gte(passages.position, list.length)));
}
