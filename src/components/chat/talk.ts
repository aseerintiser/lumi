import { answers, type Coming, contacts, questions, type Ready, topics } from "@content/answers";
import { cities, cityById } from "@content/cities";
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
  extra?: "people" | "form" | "sofar" | "urgent" | "cities" | "coming" | "office" | "guide";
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
  | { type: "lumi"; view: View; checked?: "yes" | "no"; past?: string };

export type Page = { readAt: string | null; gone: string[] };

const plain = (text: string, next: string[] = [], more: Partial<View> = {}): View => ({ text, lamp: "plain", proofs: [], next, ...more });

const START = ["room", "when", "first"];

/** Finds the ready answer for one city and situation. Answers without their proof are left out. */
export function readyFor(id: string, { city, coming }: Situation, { gone }: Page): Ready | null {
  if (!city) return null;
  const fits = answers.filter((answer) => answer.id === id && answer.city === city && !gone.includes(`${city} ${id} ${answer.coming}`));
  return fits.find((answer) => answer.coming === "anyone" || answer.coming === coming) ?? null;
}

/** True when the answer is not the same for one person and for a family. */
const depends = (id: string, city: string) => {
  const forWhom = answers.filter((answer) => answer.id === id && answer.city === city).map(({ coming }) => coming);
  return forWhom.length > 0 && !forWhom.includes("anyone");
};

const proofOf = ({ text, source, heading, sentence }: Pick<Ready, "text" | "source" | "heading" | "sentence">, readAt: string | null): Proof => {
  const { institution, title, url } = sources.find(({ id }) => id === source)!;
  return { text, institution, title, heading, url, sentence, readAt };
};

const amount = (sentence: string) => /\[(.+?)\]/.exec(sentence)![1]!.replace(/\s*\/\s*month/, "");

/** What Lumi says to a ready question. Null means: let the AI try. */
export function sayReady(id: string, situation: Situation, page: Page): View | null {
  const { city } = situation;
  if (id === "stress") return plain("That makes sense, it is a lot at once. We can take one thing at a time.", ["room", "when", "need"]);
  if (id === "sofar") return plain("This is what we have so far.", ["form"], { extra: "sofar" });
  if (!city) return plain("Homes are different in every city. **Which city are you going to?**", [], { extra: "cities" });
  if (!covers(city)) return sayElsewhere(city);
  if (id === "person") return plain("Of course. These people can help you.", ["form", "when", "room"], { extra: "people" });
  if (depends(id, city) && !situation.coming)
    return plain("The answer is different for one person and for a family. **Are you coming alone, or with your family?**", [], { extra: "coming" });
  if (id === "form")
    return plain("Here is the form. Send it once, then look for an email from the housing office. Check your junk mail too.", ["need", "wait", "first"], { extra: "form" });

  const ready = readyFor(id, situation, page);
  if (!ready) return null;
  const { text, next, other } = ready;
  const first = proofOf(ready, page.readAt);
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
  return { text, lamp: "found", status: `Found on **${first.institution}** pages`, proofs: [first], next, ready: id };
}

export function sayElsewhere(id: string): View {
  const { name, office } = cityById(id)!;
  const known = cities.filter((city) => covers(city.id)).map((city) => city.name).join(", ");
  return plain(
    `I do not know housing in ${name} yet, so I will not guess. The right office there is **${office.short}**. For now I know ${known}.`,
    [],
    { extra: "office", office: id, lamp: "none", status: "Not one of my cities yet" },
  );
}

const lit = ({ sentence, key }: Fact) => (key && sentence.includes(key) ? sentence.replace(key, `[${key}]`) : sentence);
const bold = ({ text, key }: Fact) => (text && key ? text.replace(key, `**${key}**`) : text);

/** Turns a reply from the server into what the person sees. */
export function sayReply(reply: Reply, steps: Steps | undefined, situation: Situation, asked = ""): View {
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
    case "limit":
      return plain("The free messages for today are used up. The questions below still work.", next, { lamp: "none" });
    case "unavailable":
      return plain("I cannot answer typed questions right now. The questions below still work.", next, { lamp: "none" });
    case "not-found": {
      const place = placeFor(asked);
      if (place)
        return {
          text: `For now I only know housing, so I will not guess about ${place.about}. Look here: **${place.name}**.`,
          lamp: "none",
          status: "Not one of my topics yet",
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

/** The list of what the person already knows, in the order they need it. */
export function soFar(entries: Entry[], situation: Situation, page: Page) {
  return topics.map(([id, label]) => {
    const asked = entries.findLast((entry) => entry.type === "lumi" && entry.view.ready === id && !entry.past);
    const note = asked && asked.type === "lumi" && asked.checked !== "no" ? readyFor(id, situation, page)?.note : undefined;
    return { id, label, note, asked: Boolean(asked) };
  });
}

/** Up to three questions that make sense now and were not asked yet. */
export function nextQuestions(entries: Entry[], situation: Situation, page: Page, most: number) {
  const last = entries.findLast((entry) => entry.type === "lumi");
  const said = new Set(entries.flatMap((entry) => (entry.type === "you" ? [entry.text] : [])));
  const works = (id: string) =>
    ["stress", "sofar", "form", "person"].includes(id) || !situation.city || !situation.coming || readyFor(id, situation, page);
  const wanted = last?.type === "lumi" ? [...last.view.next, ...START, "wait", "need", "form"] : ["room", "when", "stress"];
  if (last?.type === "lumi" && ["cities", "coming", "office", "urgent"].includes(last.view.extra ?? "")) return [];
  const list = [...new Set(wanted)].filter((id) => !said.has(questions[id]!) && works(id));
  const known = soFar(entries, situation, page).filter(({ note }) => note).length;
  if (known >= 3 && last?.type === "lumi" && last.view.extra !== "sofar") list.unshift("sofar");
  return list.slice(0, most);
}

export const comingLabel: Record<Coming, string> = { alone: "I am coming alone", family: "With my family" };
