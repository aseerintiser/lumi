import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, expect, it } from "vitest";
import type { Database } from "@/db/client";
import { passages } from "@/db/schema";
import { refresh } from "@/lib/refresh";
import { learn } from "@/lib/meaning";
import { choose, search } from "@/lib/reply/search";

let db: Database;
const bodies = [
  "You can fill in the application 1-2 months before your arrival.",
  "Rooms have a desk. Rooms do not have duvets or pillows.",
  "No family apartments are offered with this application.",
  "Every apartment has a kitchen. The apartment is cleaned by the people in the apartment.",
];

beforeAll(async () => {
  const practice = drizzle(new PGlite({ extensions: { vector } }));
  await migrate(practice, { migrationsFolder: "drizzle" });
  db = practice;
  const source = { id: "a", institution: "Office", place: "tampere", title: "Rooms", url: "https://example.org/a", sentence: "" };
  await refresh(db, [source], async () => ({
    result: "found",
    status: 200,
    passages: bodies.map((body) => ({ heading: "Take note", body })),
  }));
});

const best = async (...said: string[]) => (await search(db, said.map((text) => ({ from: "person", text })), "tampere"))[0]?.body;

it("knows that people and offices use different words", async () => {
  expect(await best("When should I apply?")).toBe(bodies[0]);
  expect(await best("Do I need my own blanket in the apartment?")).toBe(bodies[1]);
});

it("uses the messages before a short question", async () => {
  expect(await best("Which application do I need?", "And for my wife?")).toBe(bodies[2]);
});

it("finds nothing for words that are on no page, and is safe with strange signs", async () => {
  expect(await search(db, [{ from: "person", text: "football" }], "tampere")).toEqual([]);
  expect(await search(db, [{ from: "person", text: "'); drop table passages; -- & | ! :*" }], "tampere")).toEqual([]);
});

it("never uses a page about another city", async () => {
  expect(await search(db, [{ from: "person", text: "When should I apply?" }], "turku")).toEqual([]);
  expect(await search(db, [{ from: "person", text: "When should I apply?" }], null)).toEqual([]);
});

/** Stands in for the model: texts about money point one way, all others another way. */
const pretend = async (texts: string[]) =>
  texts.map((text) => Array.from({ length: 1024 }, (_, at) => Number(at === (/kitchen|cook/.test(text) ? 0 : /family|wife/.test(text) ? 1 : 2))));

it("finds a passage that means the same without one common word", async () => {
  expect((await learn(db, pretend)).left).toBe(0);
  expect((await learn(db, pretend)).done).toBe(0);
  const cook = [{ from: "person", text: "Somewhere to cook?" }] as const;
  expect(await search(db, [...cook], "tampere", async () => null)).toEqual([]);
  expect((await search(db, [...cook], "tampere", pretend))[0]?.body).toBe(bodies[3]);
  expect(await search(db, [...cook], "turku", pretend)).toEqual([]);
});

it("throws an old meaning away when the text changes", async () => {
  const source = { id: "a", institution: "Office", place: "tampere", title: "Rooms", url: "https://example.org/a", sentence: "" };
  await refresh(db, [source], async () => ({
    result: "found",
    status: 200,
    passages: bodies.map((body, at) => ({ heading: "Take note", body: at ? body : "You can fill in the application 3 months before your arrival." })),
  }));
  const rows = await db.select({ position: passages.position, meaning: passages.meaning }).from(passages);
  expect(rows.filter(({ meaning }) => !meaning).map(({ position }) => position)).toEqual([0]);
});

it("leads a similar question to a proven answer, and takes no more than three passages from one place at first", () => {
  const row = (id: number, close: number, proves: string[] = [], place = "same") => ({ id, place, close, words: null, proves });
  expect(choose([row(1, 0.6), row(2, 0.45, ["first 0"])], new Map([["first", 0.9]]))).toEqual([2, 1]);
  expect(choose([row(1, 0.9), row(2, 0.8), row(3, 0.7), row(4, 0.65), row(5, 0.5, [], "other")], new Map())).toEqual([1, 2, 3, 5, 4]);
  expect(choose([row(1, 0.3)], new Map())).toEqual([]);
});
