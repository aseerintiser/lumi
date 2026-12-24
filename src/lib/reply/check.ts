import { normalise } from "@/lib/text";

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const UNIT = "(?=(?: or| to|-)? ?(?:\\d|two|three|four|day|week|month|year|academic|euro|person|room|application|offer|time))";

/** Writes numbers and dates one way, so "one or two months" equals "1-2 months" and "31.5." equals "31 May". */
export function plain(text: string) {
  let out = normalise(text).toLowerCase();
  // "one" is a number only before something we count. "Do you need one?" is not a number.
  out = out.replace(new RegExp(`\\bone\\b${UNIT}`, "g"), "1").replace(/\bsingle\b/g, "1");
  NUMBERS.forEach((word, value) => {
    if (word !== "one") out = out.replace(new RegExp(`\\b${word}\\b`, "g"), String(value));
  });
  return out
    .replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})?/g, (whole, day: string, month: string, year?: string) =>
      MONTHS[Number(month) - 1] ? `${day} ${MONTHS[Number(month) - 1]} ${year ?? ""}` : whole,
    )
    .replace(/(\d)[ ,](?=\d{3}\b)/g, "$1");
}

const numbers = (text: string): string[] => text.match(/\d+(?:[.,]\d+)?/g) ?? [];
// "may" is a month only next to a number.
const months = (text: string) => MONTHS.filter((month) => new RegExp(month === "may" ? "\\d may\\b|\\bmay \\d" : `\\b${month}\\b`).test(text));

/** A strong word needs one of these in the official sentence. */
const STRONG: [RegExp, RegExp][] = [
  [/\b(must|have to|has to|required?|obligat\w*)\b/, /\b(must|have to|has to|need(s|ed)?|requir\w+|obligat\w+|shall|only|deadline)\b/],
  [/\b(never|not|no|cannot|can't|don't|doesn't|won't|without)\b/, /\b(never|not|no|none|cannot|can't|don't|doesn't|won't|without|un\w+|only|earliest|except\w*|neither|nor)\b/],
  [/\b(should|recommend\w*|best to)\b/, /\b(should|recommend\w*|please|must|have to|has to|need(s|ed)?|requir\w+)\b/],
  // "At the earliest one month before" and "at least one month before" are opposites.
  [/\b(at least|minimum)\b/, /\b(at least|minimum)\b/],
  [/\b(at most|at the latest|no later|not later|up to|within)\b/, /\b(at most|at the latest|latest|no later|up to|within|maximum|max|deadline|only)\b/],
  [/\bonly\b/, /\b(only|single|just|1)\b/],
  [/\b(always|every|all)\b/, /\b(always|every|all|each|any)\b/],
  [/\b(surely|guarantee\w*|definitely|certainly|promise\w*)\b/, /\b(surely|guarantee\w*|definitely|certainly|promise\w*)\b/],
];

/** Who or what a rule is for. If the official sentence names one of these, Lumi must name it too. */
const FOR: [string, RegExp][] = [
  ["furnished", /(?<!un)\bfurnished\b/],
  ["unfurnished", /\b(unfurnished|(no|without) furniture|not furnished)\b/],
  ["studio", /\bstudios?\b/],
  ["shared apartment", /\bshared?\b/],
  ["family", /\b(famil\w+|spouse|partner|wife|husband|child|children|kids?)\b/],
  ["exchange students", /\bexchange\b/],
  ["PhD students", /\b(phd|doctoral)\b/],
  // LOAS calls people who want to swap homes "exchange applicants". They are not exchange students.
  ["current residents", /\bcurrent residents?\b/],
];

/** A long sentence can hide a claim that its proof does not have. */
const MOST_WORDS = 28;

const sentencesOf = (body: string) =>
  body.split("\n").flatMap((line) => normalise(line).split(/(?<=[.!?]["')]?)\s+(?=[A-ZÄÖÅ"(])/));

const wordsOf = (text: string) => normalise(text).toLowerCase().match(/[\p{L}\p{N}€]+/gu) ?? [];

/** True when all words stand in the sentence in the same order, even if some words between them were skipped. */
function follows(sentence: string, quote: string) {
  const wanted = wordsOf(quote);
  let next = 0;
  for (const word of wordsOf(sentence)) if (word === wanted[next]) next += 1;
  return wanted.length > 4 && next === wanted.length;
}

/** Finds a quote that runs over the lines of a list, and gives all the lines it touches. */
function wholeLines(body: string, wanted: string) {
  const lines = body.split("\n").map(normalise);
  // The shortest part that holds the quote, so no other line comes with it.
  for (let size = 2; size <= lines.length; size++)
    for (let first = 0; first + size <= lines.length; first++) {
      const part = lines.slice(first, first + size).join(" ");
      if (part.length <= 400 && part.includes(wanted)) return part;
    }
  return null;
}

/**
 * Finds the official sentence a quote comes from, and gives the whole sentence.
 * So a small "no" at its start can never be cut off, and a shortened quote still shows the real words.
 */
export function wholeSentence(body: string, quote: string) {
  const wanted = normalise(quote).replace(/[.\s]+$/, "");
  if (wanted.length < 8) return null;
  const text = body.split("\n").map(normalise).find((line) => line.includes(wanted));
  if (!text) return sentencesOf(body).find((sentence) => follows(sentence, quote)) ?? wholeLines(body, wanted);
  const start = text.indexOf(wanted);
  const cuts = [0, ...[...text.matchAll(/[.!?]["')]?\s+(?=[A-ZÄÖÅ"(])/g)].map((cut) => cut.index + cut[0].length), text.length];
  const from = cuts.findLast((cut) => cut <= start)!;
  const to = cuts.find((cut) => cut >= start + wanted.length)!;
  return text.slice(from, to).trim();
}

/** Says why Lumi's words go further than the official sentence, or null when they do not. */
export function goesTooFar(text: string, sentence: string, heading: string) {
  const said = plain(text);
  const official = plain(`${heading}. ${sentence}`);
  const known = numbers(official);
  if (numbers(said).some((number) => !known.includes(number))) return "a number that is not in the sentence";
  const dates = months(official);
  if (months(said).some((month) => !dates.includes(month))) return "a month that is not in the sentence";
  const line = plain(sentence);
  if (STRONG.some(([strong, support]) => strong.test(said) && !support.test(line))) return "a stronger word than the sentence";
  // The heading may say it for Lumi, because the heading is shown beside the sentence.
  if (/\ba possible\b/.test(line) && !/\b(if|may|might|can|could|possible|possibly)\b/.test(said)) return "a promise that the sentence does not make";
  const lost = FOR.find(([, words]) => words.test(line) && !words.test(said) && !words.test(plain(heading)));
  if (lost) return `it left out: ${lost[0]}`;
  if (/\bearliest\b/.test(line) && !/\b(earliest|(no|not|n't) (\w+ )?earlier|too early)\b/.test(said)) return "it left out: at the earliest";
  // Lumi is not the office. "Email us" would send the person to the wrong place.
  if (/\b(we|us|our|ours)\b/.test(said)) return "it spoke as if Lumi were the office";
  if (said.split(" ").length > MOST_WORDS) return "too much in one sentence";
  if (/https?:|www\.|@/.test(said)) return "a link or an address";
  return null;
}

/** Small talk may be kind and may ask. Numbers, links, promises and a quick "yes" are not small talk. */
export function isSmallTalk(text: string) {
  return !/^(yes|yeah|sure|of course|no|absolutely)\b|\d|https?:|www\.|@|\b(must|guarantee\w*|deposit|rent is|free of charge)\b/i.test(text.trim());
}

/** The words to show in bold: the ones the AI chose, or else the first amount or time. */
export function keyWords(text: string, chosen: string) {
  if (chosen && chosen.split(" ").length <= 7 && text.includes(chosen)) return chosen;
  return /(?:€ ?\d+|\d+ ?€|\d+ euros?|(?:\d+(?:-| to | or )?\d*|one|two|three|six)(?: or two| to two)? (?:academic )?(?:days?|weeks?|months?|years?))/i.exec(text)?.[0] ?? null;
}
