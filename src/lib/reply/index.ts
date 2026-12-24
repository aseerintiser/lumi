import { cityIn } from "@content/cities";
import { isHealth } from "@content/health";
import { covers } from "@content/sources";
import type { Database } from "@/db/client";
import { takeOne } from "@/db/usage";
import { normalise } from "@/lib/text";
import { goesTooFar, isSmallTalk, keyWords, wholeSentence } from "./check";
import { remembers } from "./memory";
import { ask, draftShape, type Service, SERVICES, type Shape, verdictShape } from "./model";
import { withoutHealth } from "./private";
import { COMPARE, compareInput, WRITE, writeInput } from "./prompts";
import { search } from "./search";
import type { Draft, Fact, Found, Message, Removed, Reply, Situation, Steps } from "./types";
import { isUrgent } from "./urgent";

type Options = {
  /** Tests put a pretend AI here. */
  call?: typeof ask;
  /** A preview can choose one company, to test the backup. */
  only?: Service["company"];
};

export type Result = { reply: Reply; situation: Situation; steps: Steps };

/** Words that show the question is about a home. Homes differ from city to city. */
const HOUSING = /\b(room|roommate|apartment|flat|studio|hous(e|ing)|home|dorm\w*|accommodation|rent\w*|deposit|tenan\w+|landlord|furni\w+|move in|keys?|live (in|with|there|together)|place to (live|stay)|apply|application)\b/i;

/** "Apply for a bank account" is not about a home, but "pay the rent from my bank" is. */
const OTHER = /\b(bank\w*|visa|permit|tax\w*|insurance|phone|sim|jobs?|work\w*|school|course)\b/i;
const HOME = /\b(room|apartment|flat|studio|hous(e|ing)|dorm\w*|rent\w*|deposit|tenan\w+|landlord|furni\w+|keys?)\b/i;

export async function answer(db: Database, all: Message[], given: Situation, options: Options = {}): Promise<Result> {
  const started = Date.now();
  const last = all.at(-1)?.text ?? "";
  // A city in the message wins over the one chosen before.
  const situation = { ...given, city: cityIn(last)?.id ?? given.city };
  const steps: Steps = { searched: [], writer: null, reader: null, removed: [], seconds: 0 };
  const { removed } = steps;
  const end = (reply: Reply): Result => ({ reply, situation, steps: { ...steps, seconds: (Date.now() - started) / 1000 } });

  if (isUrgent(last)) return end({ kind: "urgent" });
  if (isHealth(last)) return end({ kind: "health" });
  if (HOUSING.test(last) && !(OTHER.test(last) && !HOME.test(last))) {
    if (!situation.city) return end({ kind: "which-city" });
    if (!covers(situation.city)) return end({ kind: "elsewhere", city: situation.city });
  }

  const messages = withoutHealth(all);
  const found = await search(db, messages, situation.city);
  steps.searched = found.map(({ title, heading }) => ({ title, heading }));
  const writing = await askInTurn(db, "write", WRITE, writeInput(messages, found, situation, new Date()), draftShape, options);
  if (typeof writing === "string") return end({ kind: writing });
  const draft = writing.value;
  steps.writer = writing.model;

  const talk = (text: string) => {
    if (!text.trim()) return null;
    if (isSmallTalk(text)) return text.trim();
    removed.push({ text, quote: "", reason: "small talk with a fact in it" });
    return null;
  };
  let opening = talk(draft.opening);
  const reminder = draft.reminder.text ? remembers(draft.reminder.text, draft.reminder.quote, messages) : null;
  if (draft.reminder.text && !reminder) removed.push({ text: draft.reminder.text, quote: draft.reminder.quote, reason: "a reminder that the person did not say" });
  const start = () => [reminder, opening].filter(Boolean).join(" ") || null;
  const question = talk(draft.question);
  const notFound = missingName(draft.notFound, last, found);

  // A building that is on no page gets a clear answer, not facts about something else.
  if (notFound) return end({ kind: "not-found", notFound });

  let facts = draft.kind === "answer" ? draft.facts.slice(0, 3).flatMap((fact) => prove(fact, found, removed)) : [];
  if (draft.kind === "answer" && !facts.length) return end({ kind: "not-found", notFound: null });
  if (draft.kind === "none") return end({ kind: "not-found", notFound: null });

  // The second AI reads what is left. Without its yes, only the official sentence stays.
  if (opening || facts.some(({ text }) => text)) {
    const compared = facts.filter(({ text }) => text);
    const asked = await askInTurn(db, "compare", COMPARE, compareInput(compared, opening ?? ""), verdictShape, options);
    const verdict = typeof asked === "string" ? null : asked.value;
    if (typeof asked !== "string") steps.reader = asked.model;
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
  facts = together(facts);

  if (draft.kind === "talk") return end(start() ? { kind: "talk", text: [start(), question].filter(Boolean).join(" ") } : { kind: "not-found", notFound: null });
  // A stopped claim can live on in the closing question, so the question goes with it.
  return end({ kind: "answer", opening: start(), facts, question: removed.length ? null : question });
}

/** Asks the first company, and the backup when the first has no allowance left, is down or answers nonsense. */
async function askInTurn<T>(
  db: Database,
  job: keyof typeof SERVICES,
  system: string,
  user: string,
  shape: Shape<T>,
  { call = ask, only }: Options,
): Promise<{ value: T; model: string } | "limit" | "unavailable"> {
  let tried = false;
  for (const service of SERVICES[job] as Service[]) {
    if (only && service.company !== only) continue;
    if (!(await takeOne(db, `${job}:${service.company}`, service.daily))) continue;
    tried = true;
    const value = await call(service, system, user, shape);
    if (value) return { value, model: service.model };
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

/** Two checked facts can come from the same official sentence. The sentence is then shown once. */
export function together(facts: Fact[]) {
  const once: Fact[] = [];
  for (const fact of facts) {
    const same = once.findIndex(({ sentence }) => sentence === fact.sentence);
    if (same < 0) once.push(fact);
    else if (fact.text && fact.text !== once[same]!.text) once[same] = { ...once[same]!, text: `${once[same]!.text} ${fact.text}` };
  }
  return once;
}

/** Keeps a fact only when its sentence really is on the page. */
function prove(draft: Draft["facts"][number], found: Found[], removed: Removed[]): Fact[] {
  const { quote } = draft;
  // The AI likes special dashes and spaces. Plain ones read better and compare better.
  const text = normalise(draft.text).replace(/^(or|and|also),? (\w)/i, (_, _word, first: string) => first.toUpperCase());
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
