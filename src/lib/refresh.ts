import { createHash } from "node:crypto";
import { and, eq, gte, notInArray, sql } from "drizzle-orm";
import type { Source } from "@content/sources";
import type { Database } from "@/db/client";
import { checks, passages, sources } from "@/db/schema";
import { type Reading, readSource } from "./read-source";
import { withoutRepeats } from "./text";

/** Reads every official page once and saves what changed. An unreadable page keeps its old text and date. */
export async function refresh(db: Database, list: Source[], read: (source: Source) => Promise<Reading> = readSource) {
  await db.delete(sources).where(notInArray(sources.id, list.map(({ id }) => id)));

  const readings: Reading[] = [];
  for (const source of list) readings.push(await read(source));
  const texts = withoutRepeats(readings.map(({ passages }) => passages));

  const report: { id: string; result: Reading["result"]; passages: number }[] = [];
  for (const [index, source] of list.entries()) {
    const { id, institution, title, url } = source;
    const [known] = await db
      .insert(sources)
      .values({ id, institution, title, url })
      .onConflictDoUpdate({ target: sources.id, set: { institution, title, url } })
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
