import { desc, eq, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { passages, sources } from "@/db/schema";
import type { Found, Message } from "./types";

/** People and offices use different words for the same thing. */
const OFFICE_WORDS: [RegExp, string][] = [
  [/\b(flat|home|house|housing|accommodation|dorm\w*|place to (live|stay)|studio)\b/i, "apartment room"],
  [/\b(cost|price|expensive|cheap|money|how much|fees?)\b/i, "rent deposit fee payment"],
  [/\b(wife|husband|spouse|partner|kids?|child(ren)?|baby|famil\w+)\b/i, "family apartment"],
  [/\b(when|deadline|early|late|date|start)\b/i, "period months before arrival submit"],
  [/\b(wait\w*|how long|answer|reply|hear back)\b/i, "offer weeks"],
  [/\b(bed|bedding|pillow|blanket|sheets?|towels?|desk|furniture|bring)\b/i, "furnished unfurnished furniture duvets"],
  [/\b(card|cash|bank|transfer)\b/i, "bank transfer payment"],
  [/\b(contact|phone|call|email|office)\b/i, "contact customer service"],
  [/\b(contract|lease|agreement|move out|leave|cancel)\b/i, "tenancy agreement notice"],
];

export function searchWords(text: string) {
  return [text, ...OFFICE_WORDS.filter(([said]) => said.test(text)).map(([, official]) => official)].join(" ");
}

const LIMIT = 4;

/** Finds the best passages. The last message counts most, and the ones before it help with "and for my wife?". */
export async function search(db: Database, messages: Message[]): Promise<Found[]> {
  const said = messages.filter(({ from }) => from === "person").map(({ text }) => text);
  const last = searchWords(said.at(-1) ?? "");
  const before = searchWords(said.slice(-3, -1).join(" "));
  // Any of the words may match. The best mix comes first.
  const any = (text: string) => sql`replace(plainto_tsquery('english', ${text})::text, ' & ', ' | ')::tsquery`;
  const score = sql`ts_rank(${passages.search}, ${any(last)}, 1) + 0.35 * ts_rank(${passages.search}, ${any(before)}, 1)`;

  return db
    .select({
      id: passages.id,
      heading: passages.heading,
      body: passages.body,
      institution: sources.institution,
      title: sources.title,
      url: sources.url,
      readAt: sources.readAt,
    })
    .from(passages)
    .innerJoin(sources, eq(passages.sourceId, sources.id))
    .where(sql`${passages.search} @@ ${any(last)} or ${passages.search} @@ ${any(before)}`)
    .orderBy(desc(score), passages.id)
    .limit(LIMIT);
}
