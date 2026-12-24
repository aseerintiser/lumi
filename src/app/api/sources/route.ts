import { asc, count, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { database } from "@/db/client";
import { passages, sources } from "@/db/schema";

export const dynamic = "force-dynamic";

// The answer changes once a night, so the database can sleep in between.
const list = unstable_cache(
  () =>
    database()
      .select({
        institution: sources.institution,
        title: sources.title,
        url: sources.url,
        result: sources.result,
        readAt: sources.readAt,
        passages: count(passages.id),
      })
      .from(sources)
      .leftJoin(passages, eq(passages.sourceId, sources.id))
      .groupBy(sources.id)
      .orderBy(asc(sources.id)),
  ["sources"],
  { tags: ["sources"], revalidate: 86_400 },
);

export async function GET() {
  return Response.json(await list());
}
