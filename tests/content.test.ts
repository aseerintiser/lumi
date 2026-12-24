import { expect, it } from "vitest";
import { answers, everywhere, meansReady, questions } from "@content/answers";
import { cities, cityIn } from "@content/cities";
import { contacts } from "@content/contacts";
import { isHealth } from "@content/health";
import { placeFor } from "@content/places";
import { covers, sources } from "@content/sources";
import { goesTooFar } from "@/lib/reply/check";

const bare = (text: string) => text.replace(/\*\*|[[\]]/g, "");

it("gives every ready answer a page of its own place, a proof, bold words and known next questions", () => {
  for (const { id, city, facts, next, other } of answers) {
    for (const { source, sentence } of [...facts, ...(other ? [other] : [])]) {
      expect(sources.find((one) => one.id === source)?.place, `${city} ${id}`).toBe(city);
      expect(sentence.match(/\[[^\]]+\]/g), `${city} ${id}`).toHaveLength(1);
    }
    for (const { text } of facts) expect(text, `${city} ${id}`).toMatch(/\*\*.+\*\*/);
    for (const one of [id, ...next]) expect(questions[one], one).toBeTruthy();
  }
});

it("never lets a ready answer use a number that its official sentence does not have", () => {
  for (const { id, city, facts, other } of answers) {
    if (other) continue;
    for (const { text, sentence, heading } of facts) {
      const problem = goesTooFar(bare(text), bare(sentence), heading);
      expect(problem?.includes("number") ?? false, `${city} ${id}: ${problem}`).toBe(false);
    }
  }
});

it("answers the first questions in every city", () => {
  for (const { id: city } of cities.filter(({ id }) => id !== "other"))
    for (const id of ["room", "when", "wait"]) expect(answers.some((answer) => answer.city === city && answer.id === id), `${city} ${id}`).toBe(true);
});

it("knows short questions about banks, work and health", () => {
  expect(meansReady("How do I open a bank account in Turku?")).toBe("bank");
  expect(meansReady("how many hours can i work with student permit")).toBe("work");
  expect(meansReady("can exchange students use YTHS")).toBe("health");
  expect(meansReady("I need a dentist")).toBe("doctor");
  expect(everywhere("bank") && !everywhere("room")).toBe(true);
});

it("keeps health questions away from the AI, and other questions not", () => {
  for (const text of ["I have a fever since two days", "my anxiety is bad", "where is the nearest hospital"]) expect(isHealth(text), text).toBe(true);
  for (const text of ["This is all a bit stressful", "Does the room have wifi?", "Can I bring my cat?"]) expect(isHealth(text), text).toBe(false);
});

it("has one answer for each question, city and situation", () => {
  const keys = answers.map(({ id, city, coming }) => `${city} ${id} ${coming}`);
  expect(new Set(keys).size).toBe(keys.length);
});

it("knows the cities people name, and has contacts where it knows housing", () => {
  expect(cityIn("I am moving to Espoo")?.id).toBe("helsinki");
  expect(cityIn("jyvaskyla")?.id).toBe("jyvaskyla");
  expect(cityIn("How do I get a room in Jyväskylä?")?.id).toBe("jyvaskyla");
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
  expect(meansReady("When should I apply in Jyväskylä as an exchange student?")).toBe("when");
});

it("knows the first payment in other words, and leaves other payments alone", () => {
  for (const text of ["What do I pay before I move in?", "How much do I have to pay before I move in", "what should i pay when I move in?", "What do I need to pay before moving in?", "How much money do I need to pay in advance?", "What do I pay before I move to Tampere?", "What do I pay before I get the keys?"])
    expect(meansReady(text), text).toBe("first");
  for (const text of ["What do I pay when I move out?", "Do I pay rent before I move in?", "What do I pay for electricity?"]) expect(meansReady(text), text).not.toBe("first");
});

it("sends other topics to the right official place, and housing to none", () => {
  expect(placeFor("how do i open a bank account")?.name).toBe("InfoFinland");
  expect(placeFor("Can I work 30 hours a week with my student permit?")?.url).toContain("migri.fi");
  expect(placeFor("where can I see a doctor")?.url).toContain("yths.fi");
  expect(placeFor("Can I pay the deposit by bank transfer?")).toBeNull();
  expect(placeFor("Does the room have wifi?")).toBeNull();
});

it("answers questions about Lumi itself without the AI", () => {
  const asked = { "What happens to my data?": "data", "do you save my chat": "data", "Are you a real person?": "who", "Are you sure?": "sure", "can i trust you": "trust", "I have no money for the deposit": "poor", "Can you help me with the form?": "help", "ok thanks!": "thanks" };
  for (const [text, id] of Object.entries(asked)) expect(meansReady(text), text).toBe(id);
});
