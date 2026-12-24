import { type SQL, sql } from "drizzle-orm";
import { customType, date, index, integer, pgTable, primaryKey, text, timestamp, unique } from "drizzle-orm/pg-core";

const tsvector = customType<{ data: string }>({ dataType: () => "tsvector" });
const when = (name: string) => timestamp(name, { withTimezone: true });

/** Every official page Lumi may use, and how the last visit went. */
export const sources = pgTable("sources", {
  id: text().primaryKey(),
  institution: text().notNull(),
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

/** The ready questions. They are written in content/ and copied here. */
export const answers = pgTable("answers", {
  id: text().primaryKey(),
  question: text().notNull(),
  /** anyone, alone or family. */
  situation: text().notNull(),
  reply: text().notNull(),
  /** Empty when no official page has the answer. */
  sourceId: text("source_id").references(() => sources.id),
  sentence: text(),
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
