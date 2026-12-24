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

/** Turns texts into meanings with one of the free models, to compare them. */
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response(null, { status: 404 });
  const { model, texts } = (await request.json()) as { model: string; texts: string[] };
  const reply = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, input: texts }),
  });
  return Response.json({ status: reply.status, body: reply.ok ? await reply.json() : (await reply.text()).slice(0, 400) });
}
