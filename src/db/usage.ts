import { lt, sql } from "drizzle-orm";
import type { Database } from "./client";
import { usage } from "./schema";

/**
 * Takes one from today's allowance and says if there was any left.
 * It is one database step, so two visitors can never take the same last one.
 */
export async function takeOne(db: Database, kind: string, limit: number) {
  if (limit < 1) return false;
  const taken = await db
    .insert(usage)
    .values({ day: sql`(now() at time zone 'Europe/Helsinki')::date`, kind, count: 1 })
    .onConflictDoUpdate({
      target: [usage.day, usage.kind],
      set: { count: sql`${usage.count} + 1` },
      setWhere: lt(usage.count, limit),
    })
    .returning({ count: usage.count });
  return taken.length > 0;
}
