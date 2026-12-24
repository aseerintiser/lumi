import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { and, eq, gte, isNotNull, lt, notInArray, sql } from "drizzle-orm";
import type { Ready } from "@content/answers";
import type { Source } from "@content/sources";
import type { Database } from "@/db/client";
import { answers, checks, passages, sources, visitors } from "@/db/schema";
import { today } from "@/db/usage";
import { type Reading, readSource } from "./read-source";
import { hasSentence, withoutRepeats } from "./text";

/** Reads different sites at the same time, but the pages of one site one after the other, with a pause. */
async function readAll(list: Source[], read: (source: Source) => Promise<Reading>) {
  const readings = new Map<string, Reading>();
  const sites = Map.groupBy(list, ({ url }) => new URL(url).host);
  await Promise.all(
    [...sites].map(async ([host, pages]) => {
      for (const [index, source] of pages.entries()) {
        if (index) await wait(host.endsWith("psoas.fi") ? 5_000 : 1_000); // PSOAS asks for five seconds.
        readings.set(source.id, await read(source));
      }
    }),
  );
  return list.map(({ id }) => readings.get(id)!);
}

/** Pages that were added today and have never been read. */
export async function neverRead(db: Database, list: Source[]) {
  const done = await db.select({ id: sources.id }).from(sources).where(isNotNull(sources.readAt));
  return list.filter(({ id }) => !done.some((row) => row.id === id));
}

/** Reads every official page once and saves what changed. An unreadable page keeps its old text and date. */
export async function refresh(db: Database, list: Source[], read: (source: Source) => Promise<Reading> = readSource, known = list) {
  await db.delete(sources).where(notInArray(sources.id, known.map(({ id }) => id)));

  const readings = await readAll(list, read);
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
  const rows = await db.select({ id: passages.id, sourceId: passages.sourceId, body: passages.body, proves: passages.proves }).from(passages);
  const proofs = new Map<number, Set<string>>();
  const has = (source: string, sentence: string) =>
    hasSentence(rows.filter(({ sourceId }) => sourceId === source).map(({ body }) => body).join("\n"), sentence.replace(/[[\]]/g, ""));

  const gone: string[] = [];
  for (const answer of list) {
    const { facts, other } = answer;
    const { source, sentence } = facts[0]!;
    const id = readyId(answer);
    const found = [...facts, ...(other ? [other] : [])].every((fact) => has(fact.source, fact.sentence));
    if (!found) gone.push(id);
    // The search uses this: a question that means the same as a ready one leads to its proof.
    for (const [index, fact] of facts.entries())
      for (const { id: passage, sourceId, body } of rows)
        if (sourceId === fact.source && hasSentence(body, fact.sentence.replace(/[[\]]/g, ""))) proofs.set(passage, (proofs.get(passage) ?? new Set()).add(`${answer.id} ${index}`));
    const row = { sourceId: source, sentence: sentence.replace(/[[\]]/g, ""), found, checkedAt: sql`now()` };
    await db.insert(answers).values({ id, ...row }).onConflictDoUpdate({ target: answers.id, set: row });
  }
  for (const { id, proves } of rows) {
    const now = [...(proofs.get(id) ?? [])].sort();
    if (now.join() !== [...proves].sort().join()) await db.update(passages).set({ proves: now }).where(eq(passages.id, id));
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
      set: {
        heading: sql`excluded.heading`,
        body: sql`excluded.body`,
        // A changed passage has another meaning. The old one is thrown away.
        meaning: sql`case when ${passages.heading} = excluded.heading and ${passages.body} = excluded.body then ${passages.meaning} end`,
      },
    });
  await db.delete(passages).where(and(eq(passages.sourceId, sourceId), gte(passages.position, list.length)));
}
