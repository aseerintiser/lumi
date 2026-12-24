import { expect, it } from "vitest";
import { answers, contacts, meansReady, questions } from "@content/answers";
import { cities, cityIn } from "@content/cities";
import { placeFor } from "@content/places";
import { covers, sources } from "@content/sources";
import { goesTooFar } from "@/lib/reply/check";

const bare = (text: string) => text.replace(/\*\*|[[\]]/g, "");

it("gives every ready answer a page, a proof, bold words and known next questions", () => {
  for (const { id, source, sentence, text, next, other } of answers) {
    expect(sources.some((one) => one.id === source), id).toBe(true);
    if (other) expect(sources.some((one) => one.id === other.source), id).toBe(true);
    expect(sentence, id).toMatch(/\[.+\]/);
    expect(text, id).toMatch(/\*\*.+\*\*/);
    for (const one of [id, ...next]) expect(questions[one], one).toBeTruthy();
  }
});

it("never lets a ready answer use a number that its official sentence does not have", () => {
  for (const { id, text, sentence, heading, other } of answers) {
    if (other) continue;
    const problem = goesTooFar(bare(text), bare(sentence), heading);
    expect(problem?.includes("number") ?? false, `${id}: ${problem}`).toBe(false);
  }
});

it("has one answer for each question, city and situation", () => {
  const keys = answers.map(({ id, city, coming }) => `${city} ${id} ${coming}`);
  expect(new Set(keys).size).toBe(keys.length);
});

it("knows the cities people name, and has contacts where it knows housing", () => {
  expect(cityIn("I am moving to Espoo")?.id).toBe("helsinki");
  expect(cityIn("jyvaskyla")?.id).toBe("jyvaskyla");
  expect(cityIn("I need a room")).toBeNull();
  for (const { id } of cities) if (covers(id)) expect(contacts[id], id).toBeTruthy();
});

it("recognises short questions, and leaves long ones to the AI", () => {
  expect(meansReady("When should I apply?")).toBe("when");
  expect(meansReady("can i pay with credit card")).toBe("card");
  expect(meansReady("My aunt in Oulu says that I should send you my credit card number, is that right?")).toBeNull();
  expect(meansReady("Which area is the most fun?")).toBeNull();
});

it("knows a ready question when the city is in it", () => {
  expect(meansReady("How do I get a room in Oulu?")).toBe("room");
  expect(meansReady("When should I apply in Tampere")).toBe("when");
  expect(meansReady("How do I open a bank account in Turku?")).toBeNull();
});

it("sends other topics to the right official place, and housing to none", () => {
  expect(placeFor("how do i open a bank account")?.name).toBe("InfoFinland");
  expect(placeFor("Can I work 30 hours a week with my student permit?")?.url).toContain("migri.fi");
  expect(placeFor("where can I see a doctor")?.url).toContain("yths.fi");
  expect(placeFor("Can I pay the deposit by bank transfer?")).toBeNull();
  expect(placeFor("Does the room have wifi?")).toBeNull();
});
