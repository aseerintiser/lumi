import { type SQL, sql } from "drizzle-orm";
import { boolean, customType, date, index, integer, pgTable, primaryKey, text, timestamp, unique, vector } from "drizzle-orm/pg-core";

const tsvector = customType<{ data: string }>({ dataType: () => "tsvector" });
/** The length of what our model gives for every text. */
const MEANING = 1024;
const when = (name: string) => timestamp(name, { withTimezone: true });

/** Every official page Lumi may use, and how the last visit went. */
export const sources = pgTable("sources", {
  id: text().primaryKey(),
  institution: text().notNull(),
  /** "finland", or the one city the page is about. */
  place: text().notNull().default("finland"),
  title: text().notNull(),
  url: text().notNull().unique(),
  /** found, changed, not-allowed or unreachable. Empty before the first visit. */
  result: text(),
  /** A fingerprint of the text, to see if the page changed. */
  fingerprint: text(),
  /** The last time the page could be read. The answer shows this date. */
  readAt: when("read_at"),
});

/** The text of those pages in small pieces, so a question can find the right one. */
export const passages = pgTable(
  "passages",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    sourceId: text("source_id").notNull().references(() => sources.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    heading: text().notNull(),
    body: text().notNull(),
    /** What the passage means, as 1024 numbers from an AI model. Empty until the model has read it. */
    meaning: vector({ dimensions: MEANING }),
    /** The ready questions it answers, the most important fact first, such as "when 0". */
    proves: text().array().notNull().default(sql`'{}'`),
    /** Postgres keeps this up to date itself. The heading counts more than the body. */
    search: tsvector()
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', ${passages.heading}), 'A') || setweight(to_tsvector('english', ${passages.body}), 'B')`,
      ),
  },
  (table) => [unique().on(table.sourceId, table.position), index().using("gin", table.search)],
);

/** What the ready questions mean. A typed question close to one of them leads to the sentence that proves its answer. */
export const asks = pgTable("asks", {
  id: text().primaryKey(),
  question: text().notNull(),
  meaning: vector({ dimensions: MEANING }).notNull(),
});

/** The ready answers are written in content/. Here Lumi remembers if each proof is still on its page. */
export const answers = pgTable("answers", {
  /** City, question and situation, such as "tampere when alone". */
  id: text().primaryKey(),
  sourceId: text("source_id").notNull().references(() => sources.id, { onDelete: "cascade" }),
  sentence: text().notNull(),
  found: boolean().notNull(),
  checkedAt: when("checked_at").notNull().defaultNow(),
});

/** One line for every nightly visit to a page. */
export const checks = pgTable("checks", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  sourceId: text("source_id").notNull().references(() => sources.id, { onDelete: "cascade" }),
  result: text().notNull(),
  status: integer(),
  checkedAt: when("checked_at").notNull().defaultNow(),
});

/** Daily totals only. Nothing here belongs to a person. */
export const usage = pgTable(
  "usage",
  { day: date().notNull(), kind: text().notNull(), count: integer().notNull() },
  (table) => [primaryKey({ columns: [table.day, table.kind] })],
);

/**
 * Stops one visitor from using all the free AI replies of a day.
 * "who" is a scrambled form of the address, different every day, and the row is deleted the next day.
 */
export const visitors = pgTable(
  "visitors",
  { day: date().notNull(), who: text().notNull(), count: integer().notNull() },
  (table) => [primaryKey({ columns: [table.day, table.who] })],
);
