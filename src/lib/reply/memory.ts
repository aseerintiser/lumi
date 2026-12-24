import { normalise } from "@/lib/text";
import { plain } from "./check";
import type { Message } from "./types";

/** The newest messages go to the AI as they are. From older ones it gets only what the person said. */
export const RECENT = 8;
/** About 500 tokens. The free AI allows only a few thousand a minute. */
const ROOM = 2000;

/** What the person said before the newest messages. The first message always stays, because people introduce themselves there. */
export function earlier(messages: Message[]): string[] {
  const said = messages.slice(0, -RECENT).filter(({ from }) => from === "person").map(({ text }) => text);
  const [first, ...rest] = said;
  if (!first) return [];
  let room = ROOM - first.length;
  const newest: string[] = [];
  for (const text of rest.reverse()) {
    room -= text.length;
    if (room < 0) break;
    newest.unshift(text);
  }
  return [first, ...newest];
}

/** Words that may stand around the person's own words. Everything else must come from the person. */
const AROUND = new Set(
  "about also been before bring bringing come comes coming earlier from have here into just like mentioned move moving name only plan planning said start told that then there this want wanted wants were will with would you your yours".split(" "),
);
const MONTH = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/g;

/**
 * Lumi may remind the person of something they said. The rule is the same as for official facts: no proof, no claim.
 * The proof is here a quote from the person, and no new number, month or longer word may come with it.
 */
export function remembers(text: string, quote: string, messages: Message[]): string | null {
  const reminder = normalise(text).trim();
  const said = messages.filter(({ from }) => from === "person").map((message) => normalise(message.text).toLowerCase());
  const wanted = normalise(quote).toLowerCase().replace(/[.\s]+$/, "");
  if (!/^you (said|told me|mentioned)\b/i.test(reminder) || reminder.split(" ").length > 24) return null;
  if (wanted.length < 3 || !said.some((message) => message.includes(wanted))) return null;
  const all = said.join(" ");
  const words = all.match(/\p{L}{3,}/gu) ?? [];
  const known = (word: string) => AROUND.has(word) || words.some((one) => one.slice(0, 4) === word.slice(0, 4));
  if ((reminder.toLowerCase().match(/\p{L}{4,}/gu) ?? []).some((word) => !known(word))) return null;
  const numbers = (text: string): string[] => plain(text).match(/\d+/g) ?? [];
  if (numbers(reminder).some((number) => !numbers(all).includes(number))) return null;
  if ((reminder.toLowerCase().match(MONTH) ?? []).some((month) => !all.includes(month))) return null;
  return reminder;
}
