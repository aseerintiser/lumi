import type { Database } from "@/db/client";
import { takeOne } from "@/db/usage";
import { normalise } from "@/lib/text";
import { goesTooFar, isSmallTalk, keyWords, wholeSentence } from "./check";
import { ask, draftShape, type Service, SERVICES, type Shape, verdictShape } from "./model";
import { COMPARE, compareInput, WRITE, writeInput } from "./prompts";
import { search } from "./search";
import type { Draft, Fact, Found, Message, Removed, Reply } from "./types";
import { isUrgent } from "./urgent";

type Options = {
  /** Tests put a pretend AI here. */
  call?: typeof ask;
  /** A preview can choose one company, to test the backup. */
  only?: Service["company"];
};

export type Result = { reply: Reply; removed: Removed[]; found: Found[] };

export async function answer(db: Database, messages: Message[], options: Options = {}): Promise<Result> {
  const end = (reply: Reply, found: Found[] = [], removed: Removed[] = []): Result => ({ reply, found, removed });

  if (isUrgent(messages.at(-1)?.text ?? "")) return end({ kind: "urgent" });

  const found = await search(db, messages);
  const draft = await askInTurn(db, "write", WRITE, writeInput(messages, found, new Date()), draftShape, options);
  if (typeof draft === "string") return end({ kind: draft }, found);

  const removed: Removed[] = [];
  const talk = (text: string) => {
    if (!text.trim()) return null;
    if (isSmallTalk(text)) return text.trim();
    removed.push({ text, quote: "", reason: "small talk with a fact in it" });
    return null;
  };
  let opening = talk(draft.opening);
  const question = talk(draft.question);
  const notFound = missingName(draft.notFound, messages.at(-1)!.text, found);

  // A building that is on no page gets a clear answer, not facts about something else.
  if (notFound) return end({ kind: "not-found", notFound }, found, removed);

  let facts = draft.kind === "answer" ? draft.facts.slice(0, 3).flatMap((fact) => prove(fact, found, removed)) : [];
  if (draft.kind === "answer" && !facts.length) return end({ kind: "not-found", notFound: null }, found, removed);
  if (draft.kind === "none") return end({ kind: "not-found", notFound: null }, found, removed);

  // The second AI reads what is left. Without its yes, only the official sentence stays.
  if (opening || facts.some(({ text }) => text)) {
    const compared = facts.filter(({ text }) => text);
    const asked = await askInTurn(db, "compare", COMPARE, compareInput(compared, opening ?? ""), verdictShape, options);
    const verdict = typeof asked === "string" ? null : asked;
    if (opening && verdict?.talkHasFact !== false) {
      removed.push({ text: opening, quote: "", reason: "the second AI saw a fact in the small talk" });
      opening = null;
    }
    facts = facts.map((fact) => {
      const position = compared.indexOf(fact);
      if (position < 0 || verdict?.pairs[position]?.misleads === false) return fact;
      const reason = verdict ? `the second AI saw another meaning: ${verdict.pairs[position]?.difference}` : "no second check";
      removed.push({ text: fact.text!, quote: fact.sentence, reason });
      return { ...fact, text: null, key: null };
    });
    // Lumi's own words come first, and sentences without them after.
    facts.sort((a, b) => Number(!a.text) - Number(!b.text));
  }

  if (draft.kind === "talk") return end(opening ? { kind: "talk", text: opening } : { kind: "not-found", notFound: null }, found, removed);
  return end({ kind: "answer", opening, facts, question }, found, removed);
}

/** Asks the first company, and the backup when the first has no allowance left, is down or answers nonsense. */
async function askInTurn<T>(
  db: Database,
  job: keyof typeof SERVICES,
  system: string,
  user: string,
  shape: Shape<T>,
  { call = ask, only }: Options,
): Promise<T | "limit" | "unavailable"> {
  let tried = false;
  for (const service of SERVICES[job] as Service[]) {
    if (only && service.company !== only) continue;
    if (!(await takeOne(db, `${job}:${service.company}`, service.daily))) continue;
    tried = true;
    const value = await call(service, system, user, shape);
    if (value) return value;
  }
  return tried ? "unavailable" : "limit";
}

/** Accepts a missing name only if the person wrote it and no page has it. */
function missingName(name: string, message: string, found: Found[]) {
  const wanted = normalise(name).toLowerCase();
  if (wanted.length < 3 || !normalise(message).toLowerCase().includes(wanted)) return null;
  const pages = normalise(found.map(({ title, heading, body }) => `${title} ${heading} ${body}`).join(" ")).toLowerCase();
  return pages.includes(wanted) ? null : normalise(name);
}

/** Keeps a fact only when its sentence really is on the page. */
function prove(draft: Draft["facts"][number], found: Found[], removed: Removed[]): Fact[] {
  const { quote } = draft;
  // The AI likes special dashes and spaces. Plain ones read better and compare better.
  const text = normalise(draft.text);
  // The AI sometimes gives the wrong number for the right quote, so every passage it saw may prove it.
  const ordered = [found[draft.passage - 1], ...found].filter((passage) => passage !== undefined);
  const passage = ordered.find(({ body }) => wholeSentence(body, quote));
  if (!passage) {
    removed.push({ text, quote, reason: "the quote is not on the page" });
    return [];
  }
  const sentence = wholeSentence(passage.body, quote)!;
  const { institution, title, url, heading, readAt } = passage;
  const source = { institution, title, url, heading, readAt };
  const problem = goesTooFar(text, sentence, heading);
  if (problem) {
    removed.push({ text, quote: sentence, reason: problem });
    return [{ text: null, key: null, sentence, source }];
  }
  return [{ text, key: keyWords(text, normalise(draft.key)), sentence, source }];
}
