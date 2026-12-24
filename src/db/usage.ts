import { lt, sql } from "drizzle-orm";
import type { Database } from "./client";
import { usage, visitors } from "./schema";

export const today = sql`(now() at time zone 'Europe/Helsinki')::date`;

/**
 * Takes one from today's allowance and says if there was any left.
 * It is one database step, so two visitors can never take the same last one.
 */
export async function takeOne(db: Database, kind: string, limit: number) {
  if (limit < 1) return false;
  const taken = await db
    .insert(usage)
    .values({ day: today, kind, count: 1 })
    .onConflictDoUpdate({
      target: [usage.day, usage.kind],
      set: { count: sql`${usage.count} + 1` },
      setWhere: lt(usage.count, limit),
    })
    .returning({ count: usage.count });
  return taken.length > 0;
}

/** The same for one visitor. "who" never holds a real address. */
export async function takeOneFor(db: Database, who: string, limit: number) {
  const taken = await db
    .insert(visitors)
    .values({ day: today, who, count: 1 })
    .onConflictDoUpdate({
      target: [visitors.day, visitors.who],
      set: { count: sql`${visitors.count} + 1` },
      setWhere: lt(visitors.count, limit),
    })
    .returning({ count: visitors.count });
  return taken.length > 0;
}
