import { asc, eq } from "drizzle-orm";
import { database } from "@/db/client";
import { passages, sources } from "@/db/schema";

export const dynamic = "force-dynamic";

/** Only for comparing search versions on a private preview. Never part of the live version. */
export async function GET() {
  if (process.env.VERCEL_ENV !== "preview") return new Response(null, { status: 404 });
  const rows = await database()
    .select({ source: passages.sourceId, position: passages.position, heading: passages.heading, body: passages.body, place: sources.place, title: sources.title, url: sources.url, institution: sources.institution })
    .from(passages)
    .innerJoin(sources, eq(sources.id, passages.sourceId))
    .orderBy(asc(passages.sourceId), asc(passages.position));
  return Response.json(rows);
}
