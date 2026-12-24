import { answers, type Coming, everywhere, questions, type Ready, topics } from "@content/answers";
import { contacts } from "@content/contacts";
import { type Place, placeFor } from "@content/places";
import { covers, sources } from "@content/sources";
import type { Fact, Reply, Situation, Steps } from "@/lib/reply/types";

/** One official sentence on the screen, with the words Lumi built on it. */
export type Proof = {
  text: string | null;
  institution: string;
  title: string;
  heading: string;
  url: string;
  sentence: string;
  readAt: string | null;
};

export type View = {
  text: string;
  /** found: the light is on. none: the light is off. plain: small talk. */
  lamp: "found" | "none" | "plain";
  status?: string;
  proofs: Proof[];
  /** Two official pages that give different amounts. */
  two?: { amount: string; title: string }[];
  extra?: "people" | "form" | "sofar" | "urgent" | "cities" | "coming" | "office" | "guide" | "privacy";
  office?: string;
  /** The right official place for a question that is not about housing. */
  place?: Place;
  question?: string | null;
  next: string[];
  /** The ready question this view answers. */
  ready?: string;
  steps?: Steps;
};

export type Entry =
  | { type: "you"; text: string }
  | { type: "note"; text: string }
  | { type: "wait"; text: string }
  | { type: "lumi"; view: View; checked?: "yes" | "no"; /** What the person said about each extra fact. */ marks?: Record<number, "yes" | "no">; past?: string };

export type Page = { readAt: string | null; gone: string[] };

const plain = (text: string, next: string[] = [], more: Partial<View> = {}): View => ({ text, lamp: "plain", proofs: [], next, ...more });

const START = ["room", "when", "first"];

/** Finds the ready answer for one city and situation. Answers without their proof are left out. */
export function readyFor(id: string, { city, coming }: Situation, { gone }: Page): Ready | null {
  const place = everywhere(id) ? "finland" : city;
  if (!place) return null;
  const fits = answers.filter((answer) => answer.id === id && answer.city === place && !gone.includes(`${place} ${id} ${answer.coming}`));
  return fits.find((answer) => answer.coming === "anyone" || answer.coming === coming) ?? null;
}

/** True when the answer is not the same for one person and for a family. */
const depends = (id: string, city: string) => {
  const forWhom = answers.filter((answer) => answer.id === id && answer.city === city).map(({ coming }) => coming);
  return forWhom.length > 0 && !forWhom.includes("anyone");
};

const proofOf = ({ text, source, heading, sentence }: Ready["facts"][number], readAt: string | null): Proof => {
  const { institution, title, url } = sources.find(({ id }) => id === source)!;
  return { text, institution, title, heading, url, sentence, readAt };
};

const amount = (sentence: string) => /\[(.+?)\]/.exec(sentence)![1]!.replace(/\s*\/\s*month/, "").replace(/^(\d+)\s*€$/, "€$1");

/** What Lumi says to a ready question. Null means: let the AI try. */
export function sayReady(id: string, situation: Situation, page: Page, exchange = false): View | null {
  const { city } = situation;
  if (id === "stress") return plain("That makes sense, it is a lot at once. We can take one thing at a time.", ["room", "when", "need"]);
  if (id === "trust") return plain("You do not have to trust me. Under each fact you see the exact sentence from the official page, and you can open that page yourself.", ["when", "first", "bank"]);
  if (id === "who") return plain("I am Lumi, **an AI and not a person**. I am not part of any office or university. I look for answers on official pages and show you the sentence I found.", ["trust", "data", "room"]);
  if (id === "data") return plain("**I do not save what you type.** It goes to an AI company that writes the reply, so please leave out private details. When you tap a ready question, no AI company gets anything.", ["trust", "room", "when"], { extra: "privacy" });
  if (id === "help") return plain("I cannot send the form for you. I can tell you what to have ready and where the form is.", ["need", "form", "person"]);
  if (id === "thanks") return plain("You are welcome. I am here if you get stuck.", ["form", "wait", "bank"]);
  if (id === "sofar") return plain("This is what we have so far.", ["form"], { extra: "sofar" });
  if (!everywhere(id)) {
    const missing = sayMissing(id, situation);
    if (missing) return missing;
  }

  const ready = readyFor(id, situation, page);
  if (!ready) return null;
  const { next, other } = ready;
  // For an exchange student, their own rule comes first.
  const own = ({ text }: { text: string }) => Number(exchange && /exchange/i.test(text));
  const facts = [...ready.facts].sort((a, b) => own(b) - own(a));
  const text = facts[0]!.text;
  const proofs = facts.map((fact) => proofOf(fact, page.readAt));
  const first = proofs[0]!;
  if (other) {
    const second = proofOf({ ...other, text }, page.readAt);
    return {
      text,
      lamp: "found",
      status: `Found on two ${first.institution} pages`,
      proofs: [first, second],
      two: [first, second].map(({ sentence, title }) => ({ amount: amount(sentence), title })),
      next,
      ready: id,
    };
  }
  return { text, lamp: "found", status: `Found on **${first.institution}** pages`, proofs, next, ready: id, ...(id === "doctor" && { extra: "urgent" }) };
}

/** Homes differ, so Lumi first needs the city, and sometimes who is coming. */
function sayMissing(id: string, { city, coming }: Situation): View | null {
  if (!city) return plain("Homes are different in every city. **Which city are you going to?**", [], { extra: "cities" });
  if (!covers(city)) return sayElsewhere(city);
  if (id === "poor")
    return plain("I did not find what to do if you cannot pay the deposit yet. Ask the housing office **before you accept an offer**.", ["first", "wait", "form"], { extra: "people", lamp: "none", status: "No official answer found" });
  if (id === "person") return plain("Of course. These people can help you.", ["form", "when", "room"], { extra: "people" });
  if (depends(id, city) && !coming)
    return plain("The answer is different for one person and for a family. **Are you coming alone, or with your family?**", [], { extra: "coming" });
  if (id === "form")
    return plain("Here is the form. After you send it, look for an email from the housing office. Check your junk mail too.", ["need", "wait", "first"], { extra: "form" });
  return null;
}

export function sayElsewhere(id: string): View {
  return plain(
    "I know the student housing offices in ten cities. Yours is not one of them, so I will not guess. **InfoFinland** explains how to look for a student home.",
    ["bank", "health", "work"],
    { extra: "office", office: id, lamp: "none", status: "Not one of my cities" },
  );
}

const lit = ({ sentence, key }: Fact) => (key && sentence.includes(key) ? sentence.replace(key, `[${key}]`) : sentence);
const bold = ({ text, key }: Fact) => (text && key ? text.replace(key, `**${key}**`) : text);

/** Turns a reply from the server into what the person sees. */
export function sayReply(reply: Reply, steps: Steps | undefined, situation: Situation, page: Page, asked = ""): View {
  const next = START.concat("wait");
  switch (reply.kind) {
    case "answer": {
      const [first] = reply.facts;
      const proofs = reply.facts.map((fact) => ({
        text: bold(fact),
        institution: fact.source.institution,
        title: fact.source.title,
        heading: fact.source.heading,
        url: fact.source.url,
        sentence: lit(fact),
        readAt: fact.source.readAt ? String(fact.source.readAt) : null,
      }));
      return {
        text: [reply.opening, proofs[0]?.text ?? "This is what the official page says."].filter(Boolean).join(" "),
        lamp: "found",
        status: `Found on **${first!.source.institution}** pages`,
        proofs,
        question: reply.question,
        next,
        steps,
      };
    }
    case "talk":
      return plain(reply.text, next, { steps });
    case "which-city":
      return plain("Homes are different in every city. **Which city are you going to?**", [], { extra: "cities" });
    case "elsewhere":
      return sayElsewhere(reply.city);
    case "urgent":
      return plain("I am an AI, and this needs a person now. **Please call.**", [], { extra: "urgent" });
    case "health":
      return sayReady("doctor", situation, page)!;
    case "limit":
      return plain("The free messages for today are used up. The questions below still work.", next, { lamp: "none" });
    case "unavailable":
      return plain("I cannot answer typed questions right now. The questions below still work.", next, { lamp: "none" });
    case "not-found": {
      const place = placeFor(asked);
      if (place)
        return {
          text: `I did not find an official answer about ${place.about}, so I will not guess. Look here: **${place.name}**.`,
          lamp: "none",
          status: "No official answer found",
          proofs: [],
          extra: "guide",
          place,
          next,
          steps,
        };
      const text = reply.notFound
        ? `I did not find **${reply.notFound}** on the official pages I read, so I will not guess.`
        : "I did not find an official answer to that, so I will not guess.";
      const known = situation.city && contacts[situation.city];
      return { text, lamp: "none", status: "No official answer found", proofs: [], extra: known ? "people" : "guide", next, steps };
    }
  }
}

/** True when the person has said that they come for exchange. */
export const isExchange = (entries: Entry[]) => entries.some((entry) => entry.type === "you" && /\bexchange\b/i.test(entry.text));

/** The list of what the person already knows, in the order they need it. */
export function soFar(entries: Entry[], situation: Situation, page: Page) {
  const here = topics.filter(([id]) => answers.some((answer) => answer.id === id && answer.city === situation.city));
  return here.map(([id, label]) => {
    const asked = entries.findLast((entry) => entry.type === "lumi" && entry.view.ready === id && !entry.past);
    const note = asked && asked.type === "lumi" && asked.checked !== "no" ? readyFor(id, situation, page)?.note : undefined;
    return { id, label, note, asked: Boolean(asked) };
  });
}

/** Up to three questions that make sense now and were not asked yet. */
export function nextQuestions(entries: Entry[], situation: Situation, page: Page, most: number) {
  const last = entries.findLast((entry) => entry.type === "lumi");
  const said = new Set(entries.flatMap((entry) => (entry.type === "you" ? [entry.text] : entry.type === "lumi" && entry.view.ready && !entry.past ? [questions[entry.view.ready]!] : [])));
  const { city, coming } = situation;
  // Only questions that Lumi can answer for this city.
  const works = (id: string) =>
    ["stress", "sofar", "trust", "data"].includes(id) ||
    everywhere(id) ||
    !city ||
    (covers(city) && (["form", "person"].includes(id) || (coming ? Boolean(readyFor(id, situation, page)) : answers.some((answer) => answer.id === id && answer.city === city))));
  // After a question about banks or health, the next ones stay with that topic.
  const wide = last?.type === "lumi" && last.view.ready && everywhere(last.view.ready);
  const wanted = last?.type === "lumi" ? [...last.view.next, ...(wide ? ["room", "bank", "health"] : [...START, "wait", "need", "form"])] : ["room", "bank", "health", "stress"];
  if (last?.type === "lumi" && !last.view.ready && ["cities", "coming", "urgent"].includes(last.view.extra ?? "")) return [];
  const list = [...new Set(wanted)].filter((id) => !said.has(questions[id]!) && works(id));
  const known = soFar(entries, situation, page).filter(({ asked }) => asked).length;
  if (known >= 3 && last?.type === "lumi" && last.view.extra !== "sofar") list.unshift("sofar");
  return list.slice(0, most);
}

export const comingLabel: Record<Coming, string> = { alone: "I am coming alone", family: "With my family" };
