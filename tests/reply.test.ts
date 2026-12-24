import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { sql } from "drizzle-orm";
import { beforeEach, expect, it, vi } from "vitest";
import type { Database } from "@/db/client";
import { usage } from "@/db/schema";
import { refresh } from "@/lib/refresh";
import { answer, together } from "@/lib/reply";
import { earlier, remembers } from "@/lib/reply/memory";
import { draftShape, type Service } from "@/lib/reply/model";
import { COMPARE } from "@/lib/reply/prompts";
import type { Draft, Message } from "@/lib/reply/types";

let db: Database;
const sentence = "You pay a deposit of 200 euros before you move in.";

beforeEach(async () => {
  const practice = drizzle(new PGlite({ extensions: { vector } }));
  await migrate(practice, { migrationsFolder: "drizzle" });
  db = practice;
  await refresh(db, [{ id: "a", institution: "Office", place: "tampere", title: "Rooms", url: "https://example.org/a", sentence }], async () => ({
    result: "found",
    status: 200,
    passages: [{ heading: "Deposit", body: `Good to know\n${sentence} Keys come later.` }],
  }));
});

const yes = { difference: "none", misleads: false };

/** Stands in for both AIs, so the tests need no key. */
const pretend = (draft: Partial<Draft>, verdict: unknown = { talkHasFact: false, pairs: [yes] }) =>
  vi.fn(async (_: Service, system: string) => (system === COMPARE ? verdict : { kind: "answer", opening: "", facts: [], notFound: "", reminder: { text: "", quote: "" }, question: "", ...draft })) as never;
const ask = (text: string, call: never) => answer(db, [{ from: "person", text }], { city: "tampere", coming: "alone" }, { call });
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

it("asks the backup company when the first one is silent", async () => {
  const good = { kind: "answer", opening: "", facts: [fact], notFound: "", reminder: { text: "", quote: "" }, question: "" };
  const call = vi.fn(async (service: Service, system: string) => {
    if (system === COMPARE) return { talkHasFact: false, pairs: [yes] };
    return service.company === "groq" ? null : good;
  });
  expect((await ask("How much is the deposit?", call as never)).reply).toMatchObject({ kind: "answer", facts: [{ text: fact.text }] });
  expect(call.mock.calls.map(([{ company }]) => company)).toEqual(["groq", "cloudflare", "cloudflare"]);
});

it("says that the day is used up only when both companies are", async () => {
  await db.insert(usage).values(
    ["write:groq", "write:cloudflare"].map((kind) => ({ day: sql`(now() at time zone 'Europe/Helsinki')::date`, kind, count: 100 })),
  );
  const call = pretend({ facts: [fact] });
  expect((await ask("How much is the deposit?", call)).reply).toEqual({ kind: "limit" });
  expect(call).not.toHaveBeenCalled();
});

it("accepts only answers in the right shape", () => {
  const draft = { kind: "answer", opening: "", facts: [fact], notFound: "", reminder: { text: "", quote: "" }, question: "" };
  expect(draftShape.fits(draft)).toBe(true);
  expect(draftShape.fits({ ...draft, facts: [{ text: "No proof" }] })).toBe(false);
  expect(draftShape.fits({ ...draft, kind: "other" })).toBe(false);
});

it("asks for the city first, hears it in the message, and is honest about cities it does not know", async () => {
  const call = pretend({ facts: [fact] });
  const from = (text: string, city: string | null) => answer(db, [{ from: "person", text }], { city, coming: null }, { call });
  expect((await from("How much is the deposit?", null)).reply).toEqual({ kind: "which-city" });
  expect((await from("How do I get a room in Lahti?", "tampere")).reply).toEqual({ kind: "elsewhere", city: "other" });
  expect(call).not.toHaveBeenCalled();
  const heard = await from("How much is the deposit in Tampere?", null);
  expect(heard.situation.city).toBe("tampere");
  expect(heard.reply).toMatchObject({ kind: "answer" });
});

it("keeps the steps, with what was stopped and why", async () => {
  const { steps } = await ask("How much is the deposit?", pretend({ facts: [{ ...fact, text: "The deposit is 100 euros." }] }));
  expect(steps.searched).toEqual([{ title: "Rooms", heading: "Deposit" }]);
  expect(steps.writer).toBe("openai/gpt-oss-120b");
  expect(steps.removed).toEqual([{ text: "The deposit is 100 euros.", quote: sentence, reason: "a number that is not in the sentence" }]);
});

it("shows one official sentence once, also when two facts come from it", () => {
  const source = { institution: "Office", title: "Rooms", url: "https://example.org/a", heading: "Keys", readAt: null };
  const fact = (text: string | null, from = sentence) => ({ text, key: null, sentence: from, source });
  expect(together([fact("One."), fact("Two."), fact(null), fact(null, "Another sentence.")]).map(({ text }) => text)).toEqual(["One. Two.", null]);
});

it("sends no health question to an AI, and asks no city for a bank question", async () => {
  const call = pretend({ kind: "none" });
  const reply = async (text: string) => (await answer(db, [{ from: "person", text }], { city: null, coming: null }, { call })).reply.kind;
  expect(await reply("I have a fever since two days")).toBe("health");
  expect(call).not.toHaveBeenCalled();
  expect(await reply("Which papers do I need to apply for a bank account?")).toBe("not-found");
  expect(await reply("Can I pay the rent from my bank at home?")).toBe("which-city");
});

it("drops the closing question when a claim was stopped", async () => {
  const fact = { text: "The deposit is 900 euros.", key: "", passage: 1, quote: sentence };
  const call = pretend({ facts: [fact], question: "Can you pay that much?" });
  const { reply } = await answer(db, [{ from: "person", text: "How much is the deposit?" }], { city: "tampere", coming: "alone" }, { call });
  expect(reply).toMatchObject({ kind: "answer", question: null });
});

it("keeps health and danger out of the history that the AI reads later", async () => {
  const call = pretend({ facts: [fact] });
  const messages = [
    { from: "person", text: "Hello" },
    { from: "lumi", text: "Hello. What do you want to know?" },
    { from: "person", text: "Where can I see a doctor? I feel sick" },
    { from: "lumi", text: "Write to YTHS." },
    { from: "person", text: "How much is the deposit?" },
  ] as const;
  await answer(db, [...messages], { city: "tampere", coming: "alone" }, { call });
  const read = JSON.stringify((call as unknown as { mock: { calls: unknown[][] } }).mock.calls);
  expect(read).toContain("How much is the deposit?");
  expect(read).not.toMatch(/doctor|sick|YTHS/);
});

const omar: Message[] = [
  { from: "person", text: "Hi, I am Omar. I come to Tampere in August as an exchange student and I will bring my bike" },
  ...Array.from({ length: 30 }, (_, at): Message => ({ from: at % 2 ? "person" : "lumi", text: `Message ${at}` })),
];

it("remembers what the person said at the start of a long chat", () => {
  expect(earlier(omar)[0]).toContain("August");
  expect(earlier(omar)).toHaveLength(12);
  const long = omar.concat(Array.from({ length: 40 }, (): Message => ({ from: "person", text: "x".repeat(300) })));
  expect(earlier(long)[0]).toContain("August");
  expect(earlier(long).join("").length).toBeLessThanOrEqual(2000);
});

it("reminds people only of their own words", () => {
  expect(remembers("You said you are coming in August.", "I come to Tampere in August", omar)).toBe("You said you are coming in August.");
  expect(remembers("You said you will bring your bike.", "bring my bike", omar)).not.toBeNull();
  expect(remembers("You said you come in July.", "I come to Tampere in August", omar)).toBeNull();
  expect(remembers("You said you come in August, so apply in June.", "in August", omar)).toBeNull();
  expect(remembers("You said you come with your wife.", "with my wife", omar)).toBeNull();
  expect(remembers("You said you come in August and the deposit is free.", "in August", omar)).toBeNull();
  expect(remembers("Exchange students get a room in August.", "in August", omar)).toBeNull();
});

it("answers a question about the chat itself without an official page", async () => {
  const reminder = { text: "You said you are coming in August.", quote: "in August" };
  const call = pretend({ kind: "talk", reminder });
  const { reply } = await answer(db, [...omar, { from: "person", text: "Which month did I say?" }], { city: "tampere", coming: null }, { call });
  expect(reply).toEqual({ kind: "talk", text: reminder.text });
});
