import { eq, inArray, type SQL, sql } from "drizzle-orm";
import { cityById } from "@content/cities";
import type { Database } from "@/db/client";
import { asQuestion, type Means, means } from "@/lib/meaning";
import { passages, sources } from "@/db/schema";
import type { Found, Message } from "./types";

/** People and offices use different words for the same thing. */
const OFFICE_WORDS: [RegExp, string][] = [
  [/\b(apply|applying|applied)\b/i, "application fill submit"],
  [/\b(flat|home|house|housing|accommodation|dorm\w*|place to (live|stay))\b/i, "apartment room"],
  [/\b(cost|price|expensive|cheap|money|how much|fees?)\b/i, "rent payment fee"],
  [/\b(wife|husband|spouse|partner|kids?|child(ren)?|baby|famil\w+)\b/i, "family spouse"],
  [/\b(when|deadline|early|date|start)\b/i, "months before arrival earliest"],
  [/\b(wait\w*|how long|answer|hear back|reply)\b/i, "offer sent weeks waiting"],
  [/\b(bed|bedding|blanket|towel\w*|sheets?|bring)\b/i, "duvets pillows towels"],
  [/\b(two|several|many|second|another|more than one) application|\b(happens|next)\b/i, "submitting one application offer"],
  [/\b(cats?|dogs?|animals?)\b/i, "pets"],
  [/\b(midnight|night|evening|weekend|late|train|flight|plane)\b/i, "outside office hours key pick locker arrive"],
  [/\b(abroad|foreign|india|bangladesh|china|pakistan|nepal|vietnam|nigeria)\b/i, "international bank payment transfer"],
  [/\b(sim|mobile|phone)\b/i, "telephone subscription pre-paid"],
  [/\b(credit|card|cash|paypal)\b/i, "direct bank transfers accepts only"],
  [/\b(contract|lease|move out|leave|cancel\w*)\b/i, "tenancy agreement cancelled notice"],
  [/\b(live|share|together)\b.*\b(friend\w*|together)\b|\bfriend\w*\b/i, "friend together wishes"],
  [/\b(live|stay) (there|in|for)\b|\bhow long can\b/i, "academic year agreement"],
  [/\b(documents?|papers?|need to have|requirements?|confirm\w*|accept\w*)\b/i, "confirmation acceptance received study place"],
];

const officeWords = (text: string) =>
  OFFICE_WORDS.filter(([said]) => said.test(text)).map(([, official]) => official).join(" ");

/** So many passages go to the AI. */
const LIMIT = 7;
/** Not more than this many from under one heading, so one long chapter does not hide the others. */
const FROM_ONE_PLACE = 3;
/** How much the same words count beside the same meaning. */
const WORDS = 0.05;
/** A proof of a ready answer counts a little less than a passage that fits as well by itself, and each further fact less again. */
const READY = 0.05;
const LATER_FACT = 0.03;
/** "Hi" or "best pizza" is this far from every page. Below it, a passage needs at least one word of the question. */
const FAR = 0.42;

type Row = { id: number; place: string; close: number | null; words: number | null; proves: string[] };

/**
 * Finds the best passages, by their meaning and by their words.
 * It looks only at pages about all of Finland and about the person's own city.
 * The last message counts most, and the one before it helps with "and for my wife?".
 * Without the meaning service, the words alone still find something.
 */
export async function search(db: Database, messages: Message[], city: string | null, read: Means = means): Promise<Found[]> {
  const said = messages.filter(({ from }) => from === "person").map(({ text }) => text);
  const last = said.at(-1) ?? "";
  if (!last.trim()) return [];
  const place = cityById(city)?.id ?? "finland";
  const found = await read(said.length > 1 ? [asQuestion(last), asQuestion(said.slice(-2).join(" "))] : [asQuestion(last)]);
  const [alone, together = alone] = (found ?? []).map((meaning) => JSON.stringify(meaning));

  const [rows, near] = await Promise.all([
    db.execute(sql`
      with worth as (${byWords(said, place)})
      select passages.id, source_id || ' ' || heading as place, proves, worth.score as words,
        ${alone ? sql`(2 - (meaning <=> ${alone}::vector) - (meaning <=> ${together}::vector)) / 2` : sql`null::float`} as close
      from passages join sources on sources.id = source_id left join worth on worth.id = passages.id
      where place in ('finland', ${place})
      order by passages.id`),
    alone ? db.execute(sql`select id, 1 - (meaning <=> ${alone}::vector) as close from asks`) : { rows: [] },
  ]) as unknown as [{ rows: Row[] }, { rows: { id: string; close: number }[] }];

  const ids = choose(rows.rows, new Map(near.rows.map(({ id, close }) => [id, close])));
  if (!ids.length) return [];
  const chosen = await db
    .select({ id: passages.id, heading: passages.heading, body: passages.body, institution: sources.institution, title: sources.title, url: sources.url, readAt: sources.readAt })
    .from(passages)
    .innerJoin(sources, eq(sources.id, passages.sourceId))
    .where(inArray(passages.id, ids));
  return ids.flatMap((id) => chosen.filter((row) => row.id === id));
}

/** Puts the two ways to search together and takes the best passages. */
export function choose(rows: Row[], asks: Map<string, number>): number[] {
  const most = Math.max(...rows.map(({ words }) => words ?? 0), 1e-9);
  const scored = rows.flatMap(({ id, place, close, words, proves }) => {
    if (close === null) return words ? [{ id, place, score: words }] : [];
    const ready = proves.map((proof) => {
      const [ask = "", fact] = proof.split(" ");
      return (asks.get(ask) ?? -1) - READY - LATER_FACT * Number(fact);
    });
    const score = Math.max(close + (WORDS * (words ?? 0)) / most, ...ready);
    return words || score >= FAR ? [{ id, place, score }] : [];
  });
  scored.sort((a, b) => b.score - a.score || a.id - b.id);
  const taken = new Map<string, number>();
  const first: number[] = [];
  const spare: number[] = [];
  for (const { id, place } of scored) {
    taken.set(place, (taken.get(place) ?? 0) + 1);
    (taken.get(place)! > FROM_ONE_PLACE ? spare : first).push(id);
  }
  return [...first, ...spare].slice(0, LIMIT);
}

/** Rare words count more than common ones, so "duvet" helps more than "apartment". */
function byWords(said: string[], place: string): SQL {
  const last = said.at(-1) ?? "";
  const before = said.slice(-3, -1).join(" ");
  const words = (text: string, weight: number): SQL =>
    sql`select unnest(tsvector_to_array(to_tsvector('english', ${text}))) as word, ${weight}::float as weight`;
  // How rare a word is depends on the pages this person can get. "Deposit" is on the pages of every city.
  const readable = `select search from passages join sources on sources.id = source_id where place in ('finland', '${place}')`;
  return sql`
    with wanted as (
      select word, max(weight) as weight
      from (${words(last, 1)} union all ${words(officeWords(last), 0.9)} union all ${words(before, 0.4)} union all ${words(officeWords(before), 0.3)}) as said
      group by word
    ),
    valued as (
      select wanted.word, wanted.weight * ln(1 + (select count(*) from passages join sources on sources.id = source_id where place in ('finland', ${place})) / known.ndoc::float) as value
      from wanted join ts_stat(${readable}) as known on known.word = wanted.word
    )
    select passages.id, sum(value * (
      ts_rank('{0.1, 0.2, 0.6, 1}', search, quote_literal(word)::tsquery)
      + 0.3 * ts_rank(to_tsvector('english', title), quote_literal(word)::tsquery)
    )) as score
    from passages join sources on sources.id = source_id join valued on search @@ quote_literal(word)::tsquery
    where place in ('finland', ${place})
    group by passages.id`;
}
