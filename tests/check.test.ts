import { expect, it } from "vitest";
import { goesTooFar, isSmallTalk, keyWords, wholeSentence } from "@/lib/reply/check";
import { isUrgent } from "@/lib/reply/urgent";

const far = (text: string, sentence: string) => goesTooFar(text, sentence, "") !== null;

it("keeps words that say the same", () => {
  expect(far("Apply one to two months before you arrive.", "You can fill in the application 1-2 months before your arrival.")).toBe(false);
  expect(far("Your contract can end on 31 May.", "The tenancy agreement is made until 31.12. or 31.5., depending on the length of your studies.")).toBe(false);
  expect(far("You may only send one application.", "You may submit only one application and you will receive only one offer.")).toBe(false);
  expect(far("You need to pay by bank transfer.", "TOAS accepts only direct bank transfers.")).toBe(false);
});

it("stops numbers, dates and strong words that the sentence does not have", () => {
  const deposit = "You will need to pay the required deposit payment €300 by the given deadline.";
  expect(far("The deposit is 400 euros.", deposit)).toBe(true);
  expect(far("Pay the 300 euros in March.", deposit)).toBe(true);
  expect(far("You will surely get a room in 3 to 6 weeks.", "An offer will be sent approximately within 3-6 weeks after applying.")).toBe(true);
  expect(far("You must apply 1 to 2 months before.", "You can fill in the application 1-2 months before your arrival.")).toBe(true);
  expect(far("Families cannot apply.", "Families can apply with this form.")).toBe(true);
});

it("does not promise what is only possible", () => {
  const offer = "A possible apartment offer will be sent within 3-6 weeks after applying.";
  expect(far("You will get an offer 3-6 weeks after applying.", offer)).toBe(true);
  expect(far("If TOAS has a room for you, the offer comes 3-6 weeks after applying.", offer)).toBe(false);
});

it("never turns the earliest day into the latest day", () => {
  const earliest = "Submit your application at the earliest one month before you need the accommodation.";
  expect(far("Apply at least one month before you need the home.", earliest)).toBe(true);
  expect(far("You can apply up to one month before you need the home.", earliest)).toBe(true);
  expect(far("Apply one month before you need the home.", earliest)).toBe(true);
  expect(far("Send it at the earliest one month before you need the home.", earliest)).toBe(false);
  expect(far("Do not apply earlier than one month before you need the home.", earliest)).toBe(false);
  expect(far("You must pay the rent by the 6th day of each month.", "The deadline for paying the rent is the 6th day of each month.")).toBe(false);
});

it("chooses what to show in bold", () => {
  expect(keyWords("Apply one or two months before you arrive.", "")).toBe("one or two months");
  expect(keyWords("The deposit is 300 €.", "wrong words")).toBe("300 €");
  expect(keyWords("Send your own application.", "own application")).toBe("own application");
});

it("stops a rule that no longer says who or what it is for", () => {
  const fee = "family apartment facility usage fee (furnished apartment) 55 €/month";
  expect(far("The fee for a family apartment is 55 € a month.", fee)).toBe(true);
  expect(far("The fee for a furnished family apartment is 55 € a month.", fee)).toBe(false);
  expect(far("You can apply before the confirmation.", "If you are an exchange student you can apply before the confirmation.")).toBe(true);
  expect(goesTooFar("The waiting time is 6 months.", "Waiting time for a studio is 6 months.", "Studios")).toBeNull();
});

it("shows the whole sentence, so a small no cannot be cut off", () => {
  const body = "Good to know\nSingle rooms have furniture. No family apartments are offered with this application. Apply online.";
  expect(wholeSentence(body, "family apartments are offered with this application")).toBe(
    "No family apartments are offered with this application.",
  );
  const table = "family apartment or two people in a studio facility usage fee 35 €/month\nsingle person facility usage fee 23 €/month";
  expect(wholeSentence(table, "family apartment facility usage fee 35 €/month")).toBe(table.split("\n")[0]);
  expect(wholeSentence(table, "family apartment facility usage fee 23 €/month")).toBeNull();
  expect(wholeSentence(body, "Pets are welcome in every room.")).toBeNull();
});

it("lets small talk be kind, but not carry facts", () => {
  expect(isSmallTalk("That makes sense, it is a lot at once.")).toBe(true);
  expect(isSmallTalk("Do not worry, the deposit is small.")).toBe(false);
  expect(isSmallTalk("It takes 3 weeks.")).toBe(false);
  expect(isSmallTalk("Yes, you can live together.")).toBe(false);
});

it("sends danger to people, and leaves everyday words alone", () => {
  for (const text of ["I have chest pain", "i can't breathe", "I want to die", "I feel very sick"]) expect(isUrgent(text)).toBe(true);
  for (const text of ["I am sick of waiting for an offer", "Where is the fire alarm?", "When should I apply?"]) expect(isUrgent(text)).toBe(false);
});

it("never lets Lumi speak as the office", () => {
  const sentence = "You can send us an e-mail with the name of the person.";
  expect(goesTooFar("You can send us an email with the name of the person.", sentence, "Keys")).toMatch(/office/);
  expect(goesTooFar("You can send TOAS an email with the name of the person.", sentence, "Keys")).toBeNull();
});

it("finds a quote that runs over a list, and gives the whole lines", () => {
  const body = "We require deposit if:\nThe amount of security deposit is:\n260 euros in shared apartment\n500 euros in other apartment types";
  expect(wholeSentence(body, "The amount of security deposit is: 260 euros in shared apartment")).toBe("The amount of security deposit is: 260 euros in shared apartment");
  expect(wholeSentence(body, "security deposit is: 500 euros")).toBeNull();
});

it("does not mix up exchange students and people who swap homes", () => {
  const sentence = "In practice, only exchange applicants (current residents) or new applicants with justified reasons may be offered a studio.";
  expect(goesTooFar("Only exchange applicants may be offered a studio.", sentence, "")).toMatch(/current residents/);
});
