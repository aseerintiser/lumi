import type { Database } from "@/db/client";
import { takeOne } from "@/db/usage";
import { goesTooFar, isSmallTalk, wholeSentence } from "./check";
import { ask, draftSchema, READER, verdictSchema, WRITER } from "./model";
import { COMPARE, compareInput, WRITE, writeInput } from "./prompts";
import { search } from "./search";
import type { Draft, Fact, Found, Message, Removed, Reply } from "./types";
import { isUrgent } from "./urgent";

/** Groq gives 100 a day for each model. The portfolio assistant uses the first model too, so Lumi leaves it 30. */
const DAILY = { [WRITER]: 70, [READER]: 95 } as const;

type Verdict = { talkHasFact: boolean; same: boolean[] };
export type Result = { reply: Reply; removed: Removed[]; found: Found[] };

export async function answer(db: Database, messages: Message[], call: typeof ask = ask): Promise<Result> {
  const end = (reply: Reply, found: Found[] = [], removed: Removed[] = []): Result => ({ reply, found, removed });

  if (isUrgent(messages.at(-1)?.text ?? "")) return end({ kind: "urgent" });

  const found = await search(db, messages);
  if (!(await takeOne(db, WRITER, DAILY[WRITER]))) return end({ kind: "limit" }, found);

  const draft = await call<Draft>(WRITER, WRITE, writeInput(messages, found, new Date()), draftSchema);
  if (!draft) return end({ kind: "unavailable" }, found);

  const removed: Removed[] = [];
  const talk = (text: string) => {
    if (!text.trim()) return null;
    if (isSmallTalk(text)) return text.trim();
    removed.push({ text, quote: "", reason: "small talk with a fact in it" });
    return null;
  };
  let opening = talk(draft.opening);
  const question = talk(draft.question);

  let facts = draft.kind === "answer" ? draft.facts.slice(0, 3).flatMap((fact) => prove(fact, found, removed)) : [];
  if (draft.kind === "answer" && !facts.length) return end({ kind: "not-found" }, found, removed);
  if (draft.kind === "none") return end({ kind: "not-found" }, found, removed);

  // The second AI reads what is left. Without its yes, only the official sentence stays.
  if (opening || facts.some(({ text }) => text)) {
    const compared = facts.filter(({ text }) => text);
    const verdict = (await takeOne(db, READER, DAILY[READER]))
      ? await call<Verdict>(READER, COMPARE, compareInput(compared, opening ?? ""), verdictSchema)
      : null;
    if (opening && verdict?.talkHasFact !== false) {
      removed.push({ text: opening, quote: "", reason: "the second AI saw a fact in the small talk" });
      opening = null;
    }
    facts = facts.map((fact) => {
      const position = compared.indexOf(fact);
      if (position < 0 || verdict?.same[position] === true) return fact;
      removed.push({ text: fact.text!, quote: fact.sentence, reason: verdict ? "the second AI saw another meaning" : "no second check" });
      return { ...fact, text: null, key: null };
    });
  }

  if (draft.kind === "talk") return end(opening ? { kind: "talk", text: opening } : { kind: "not-found" }, found, removed);
  return end({ kind: "answer", opening, facts, question }, found, removed);
}

/** Keeps a fact only when its sentence really is on the page. */
function prove(draft: Draft["facts"][number], found: Found[], removed: Removed[]): Fact[] {
  const { text, quote, key } = draft;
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
  return [{ text, key: key && text.includes(key) ? key : null, sentence, source }];
}
