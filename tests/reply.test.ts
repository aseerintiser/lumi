import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, expect, it, vi } from "vitest";
import type { Database } from "@/db/client";
import { refresh } from "@/lib/refresh";
import { answer } from "@/lib/reply";
import { READER } from "@/lib/reply/model";
import type { Draft } from "@/lib/reply/types";

let db: Database;
const sentence = "You pay a deposit of 200 euros before you move in.";

beforeEach(async () => {
  const practice = drizzle(new PGlite());
  await migrate(practice, { migrationsFolder: "drizzle" });
  db = practice;
  await refresh(db, [{ id: "a", institution: "Office", title: "Rooms", url: "https://example.org/a", sentence }], async () => ({
    result: "found",
    status: 200,
    passages: [{ heading: "Deposit", body: `Good to know\n${sentence} Keys come later.` }],
  }));
});

const yes = { difference: "none", misleads: false };

/** Stands in for both AIs, so the tests need no key. */
const pretend = (draft: Partial<Draft>, verdict: unknown = { talkHasFact: false, pairs: [yes] }) =>
  vi.fn(async (model: string) => (model === READER ? verdict : { kind: "answer", opening: "", facts: [], notFound: "", question: "", ...draft })) as never;
const ask = (text: string, call: never) => answer(db, [{ from: "person", text }], call);
const fact = { text: "The deposit is 200 euros.", key: "200 euros", passage: 1, quote: sentence };

it("answers with the official sentence beside its own words", async () => {
  const { reply } = await ask("How much is the deposit?", pretend({ facts: [fact] }));
  expect(reply).toMatchObject({ kind: "answer", facts: [{ text: fact.text, key: "200 euros", sentence, source: { url: "https://example.org/a" } }] });
});

it("says not found when the quote is invented", async () => {
  const { reply } = await ask("How much is the deposit?", pretend({ facts: [{ ...fact, quote: "The deposit is always free for students." }] }));
  expect(reply).toEqual({ kind: "not-found", notFound: null });
});

it("shows only the official sentence when a number is wrong, when the second AI disagrees, or when it is silent", async () => {
  for (const call of [
    pretend({ facts: [{ ...fact, text: "The deposit is 100 euros." }] }),
    pretend({ facts: [fact] }, { talkHasFact: false, pairs: [{ difference: "only for families", misleads: true }] }),
    pretend({ facts: [fact] }, { talkHasFact: false, pairs: [] }),
    pretend({ facts: [fact] }, null),
  ]) {
    const { reply } = await ask("How much is the deposit?", call);
    expect(reply).toMatchObject({ kind: "answer", facts: [{ text: null, sentence }] });
  }
});

it("removes small talk that carries a fact", async () => {
  const { reply } = await ask("Hi", pretend({ kind: "talk", opening: "Hello! Rooms are easy to get." }, { talkHasFact: true, pairs: [] }));
  expect(reply).toEqual({ kind: "not-found", notFound: null });
});

it("names the thing that is on no page, but only if the person wrote it", async () => {
  const sky = await ask("How do I apply for Sky Tower, and what is the deposit?", pretend({ facts: [fact], notFound: "Sky Tower" }));
  expect(sky.reply).toEqual({ kind: "not-found", notFound: "Sky Tower" });
  const invented = await ask("What is the deposit?", pretend({ facts: [fact], notFound: "Sky Tower" }));
  expect(invented.reply).toMatchObject({ kind: "answer", facts: [{ sentence }] });
});

it("never sends an emergency to an AI", async () => {
  const call = pretend({});
  expect((await ask("I have chest pain", call)).reply).toEqual({ kind: "urgent" });
  expect(call).not.toHaveBeenCalled();
});

it("says so when the AI does not answer", async () => {
  const { reply } = await ask("How much is the deposit?", vi.fn(async () => null) as never);
  expect(reply).toEqual({ kind: "unavailable" });
});
