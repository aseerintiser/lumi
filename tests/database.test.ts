import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { asc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, expect, it } from "vitest";
import type { Database } from "@/db/client";
import { answers, checks, passages, sources } from "@/db/schema";
import { takeOne, takeOneFor } from "@/db/usage";
import type { Reading } from "@/lib/read-source";
import { checkAnswers, neverRead, refresh } from "@/lib/refresh";

let db: Database;

beforeEach(async () => {
  const practice = drizzle(new PGlite({ extensions: { vector } }));
  await migrate(practice, { migrationsFolder: "drizzle" });
  db = practice;
});

const page = { id: "a", institution: "Office", place: "tampere", title: "Rooms", url: "https://example.org/rooms", sentence: "Rooms cost 10 euros." };
const reading = (...bodies: string[]): Reading => ({
  result: "found",
  status: 200,
  passages: bodies.map((body) => ({ heading: "Prices", body })),
});

it("saves the passages and finds one by a word from a question", async () => {
  await refresh(db, [page], async () => reading("Rooms cost 10 euros.", "Bring your own towels."));
  const hits = await db
    .select({ body: passages.body })
    .from(passages)
    .where(sql`${passages.search} @@ plainto_tsquery('english', 'towel')`);
  expect(hits).toEqual([{ body: "Bring your own towels." }]);
});

it("replaces old text, and removes passages that are gone", async () => {
  await refresh(db, [page], async () => reading("One.", "Two.", "Three."));
  await refresh(db, [page], async () => reading("One.", "New."));
  const rows = await db.select({ body: passages.body }).from(passages).orderBy(asc(passages.position));
  expect(rows.map(({ body }) => body)).toEqual(["One.", "New."]);
});

it("keeps the old text and its date when a page cannot be read", async () => {
  await refresh(db, [page], async () => reading("One."));
  const [before] = await db.select().from(sources);
  await refresh(db, [page], async () => ({ result: "unreachable", status: 503, passages: [] }));
  const [after] = await db.select().from(sources);
  expect(after).toEqual({ ...before, result: "unreachable" });
  expect(await db.$count(passages)).toBe(1);
  expect(await db.$count(checks)).toBe(2);
});

it("removes a page that is no longer on the list", async () => {
  await refresh(db, [page, { ...page, id: "b", url: "https://example.org/b" }], async ({ id }) => reading(`Page ${id}.`));
  await refresh(db, [page], async () => reading("One."));
  expect(await db.$count(sources)).toBe(1);
  expect(await db.$count(passages)).toBe(1);
});

it("stops at the daily limit, even when many ask at once", async () => {
  const results = await Promise.all(Array.from({ length: 6 }, () => takeOne(db, "refresh", 3)));
  expect(results.filter(Boolean)).toHaveLength(3);
  expect(await takeOne(db, "replies", 1)).toBe(true);
});

it("gives every visitor an own limit", async () => {
  expect([await takeOneFor(db, "a", 1), await takeOneFor(db, "a", 1), await takeOneFor(db, "b", 1)]).toEqual([true, false, true]);
});

it("takes a ready answer away when its proof is gone, and gives it back when it returns", async () => {
  const ready = { id: "cost", city: "tampere", coming: "anyone" as const, facts: [{ text: "", source: "a", heading: "Prices", sentence: "Rooms cost [10 euros]." }], next: [] };
  await refresh(db, [page], async () => reading("Rooms cost 10 euros."));
  expect(await checkAnswers(db, [ready])).toEqual([]);
  await refresh(db, [page], async () => reading("Rooms cost 12 euros."));
  expect(await checkAnswers(db, [ready])).toEqual(["tampere cost anyone"]);
  expect(await db.select({ found: answers.found }).from(answers)).toEqual([{ found: false }]);
  await refresh(db, [page], async () => reading("Rooms cost 10 euros."));
  expect(await checkAnswers(db, [ready])).toEqual([]);
});

it("finds pages that were never read, and reads them without losing the others", async () => {
  await refresh(db, [page], async () => reading("Rooms cost 10 euros."));
  const added = { ...page, id: "b", url: "https://example.org/b" };
  expect(await neverRead(db, [page, added])).toEqual([added]);
  await refresh(db, [added], async () => reading("Bring your own towels."), [page, added]);
  expect(await neverRead(db, [page, added])).toEqual([]);
  expect(await db.select({ id: sources.id }).from(sources).orderBy(sources.id)).toHaveLength(2);
});
