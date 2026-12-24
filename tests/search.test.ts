import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, expect, it } from "vitest";
import type { Database } from "@/db/client";
import { refresh } from "@/lib/refresh";
import { search } from "@/lib/reply/search";

let db: Database;
const bodies = [
  "You can fill in the application 1-2 months before your arrival.",
  "Rooms have a desk. Rooms do not have duvets or pillows.",
  "No family apartments are offered with this application.",
  "Every apartment has a kitchen. The apartment is cleaned by the people in the apartment.",
];

beforeAll(async () => {
  const practice = drizzle(new PGlite());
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
