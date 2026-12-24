import { expect, it } from "vitest";
import { answers, meansReady, questions } from "@content/answers";
import { cities } from "@content/cities";
import { covers } from "@content/sources";
import { type Entry, nextQuestions, sayReady } from "@/components/chat/talk";

const page = { readAt: null, gone: [] };

it("puts the exchange rule first for an exchange student", () => {
  expect(sayReady("health", { city: null, coming: null }, page, true)?.text).toContain("Exchange students cannot");
  expect(sayReady("when", { city: "helsinki", coming: null }, page, true)?.text).toContain("1 April");
  expect(sayReady("when", { city: "helsinki", coming: null }, page)?.text).toContain("Degree students");
});

it("offers only questions that Lumi can answer in that city", () => {
  for (const { id: city } of cities.filter(({ id }) => covers(id)))
    for (const coming of ["alone", "family"] as const)
      for (const { id } of answers.filter((answer) => answer.city === city && [coming, "anyone"].includes(answer.coming))) {
        const situation = { city, coming };
        const entries: Entry[] = [{ type: "you", text: questions[id]! }, { type: "lumi", view: sayReady(id, situation, page)! }];
        const next = nextQuestions(entries, situation, page, 3);
        expect(next.length, `${city} ${id}`).toBeGreaterThan(1);
        for (const one of next) expect(sayReady(one, situation, page), `${city} ${id} then ${one}`).not.toBeNull();
      }
});

it("takes an answer away on the screen when its proof is gone", () => {
  expect(sayReady("first", { city: "vaasa", coming: null }, { readAt: null, gone: ["vaasa first anyone"] })).toBeNull();
});

it("does not offer a question that was answered in other words", () => {
  const situation = { city: "helsinki", coming: null };
  const entries: Entry[] = [{ type: "you", text: "When should I apply in Helsinki?" }, { type: "lumi", view: sayReady("when", situation, page)! }];
  expect(nextQuestions(entries, situation, page, 9)).not.toContain("when");
});

it("knows the most common typed questions without AI", () => {
  expect(meansReady("How much is the deposit?")).toBe("first");
  expect(meansReady("When should I apply for a room?")).toBe("when");
  expect(meansReady("How much is the deposit for a studio with my cat?")).toBeNull();
  expect(meansReady("Do you remember which month I come?")).toBeNull();
  expect(meansReady("Do you save my messages?")).toBe("data");
});
