import { type SQL, sql } from "drizzle-orm";
import { cityById } from "@content/cities";
import type { Database } from "@/db/client";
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

const LIMIT = 7;

/**
 * Finds the best passages. Rare words count more than common ones, so "duvet" helps more than "apartment".
 * It looks only at pages about all of Finland and about the person's own city.
 * The last message counts most, and the ones before it help with "and for my wife?".
 */
export async function search(db: Database, messages: Message[], city: string | null): Promise<Found[]> {
  const said = messages.filter(({ from }) => from === "person").map(({ text }) => text);
  const last = said.at(-1) ?? "";
  const before = said.slice(-3, -1).join(" ");
  const words = (text: string, weight: number): SQL =>
    sql`select unnest(tsvector_to_array(to_tsvector('english', ${text}))) as word, ${weight}::float as weight`;

  const place = cityById(city)?.id ?? "finland";
  // How rare a word is depends on the pages this person can get. "Deposit" is on the pages of every city.
  const readable = `select search from passages join sources on sources.id = source_id where place in ('finland', '${place}')`;

  const query = sql<Found>`
    with wanted as (
      select word, max(weight) as weight
      from (${words(last, 1)} union all ${words(officeWords(last), 0.9)} union all ${words(before, 0.4)} union all ${words(officeWords(before), 0.3)}) as said
      group by word
    ),
    valued as (
      select wanted.word, wanted.weight * ln(1 + (select count(*) from passages join sources on sources.id = source_id where place in ('finland', ${place})) / known.ndoc::float) as value
      from wanted join ts_stat(${readable}) as known on known.word = wanted.word
    ),
    ranked as (
      select passages.id, sum(value * (
        ts_rank('{0.1, 0.2, 0.6, 1}', search, quote_literal(word)::tsquery)
        + 0.3 * ts_rank(to_tsvector('english', title), quote_literal(word)::tsquery)
      )) as score
      from passages join sources on sources.id = source_id join valued on search @@ quote_literal(word)::tsquery
      where place in ('finland', ${place})
      group by passages.id
      order by score desc, passages.id
      limit ${LIMIT}
    )
    select passages.id, heading, body, institution, title, url, read_at as "readAt"
    from ranked join passages on passages.id = ranked.id join sources on sources.id = passages.source_id
    order by score desc, passages.id`;
  const result = (await db.execute(query)) as unknown as { rows: Found[] };
  return result.rows;
}
