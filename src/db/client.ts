import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

/** Works for Neon on the live site and for the practice database in the tests. */
export type Database = PgDatabase<PgQueryResultHKT>;

let live: Database | undefined;

export function database(): Database {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");
  return (live ??= drizzle(neon(process.env.DATABASE_URL)));
}
