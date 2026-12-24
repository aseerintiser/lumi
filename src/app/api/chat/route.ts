import { createHmac } from "node:crypto";
import { cityById } from "@content/cities";
import { database } from "@/db/client";
import { takeOneFor } from "@/db/usage";
import { answer } from "@/lib/reply";
import type { Message, Situation } from "@/lib/reply/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MOST = { messages: 60, person: 300, lumi: 900 };
/** Typed messages for one visitor in one day. The ready questions have no limit. */
const EACH = 20;

/** Takes the conversation from the browser. Nothing in it is saved or logged. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const messages = read(body);
  if (!messages) return Response.json({ message: "Send a short conversation that ends with a question." }, { status: 400 });

  try {
    const db = database();
    const preview = process.env.VERCEL_ENV === "preview";
    if (!preview && !(await takeOneFor(db, scrambled(request), EACH))) return Response.json({ reply: { kind: "limit" } });
    // A preview can test one company.
    const only = preview ? (body as { only?: "groq" | "cloudflare" }).only : undefined;
    return Response.json(await answer(db, messages, situationIn(body), { only }));
  } catch (error) {
    console.error(`Chat failed: ${error instanceof Error ? error.name : "unknown"}`);
    return Response.json({ reply: { kind: "unavailable" } });
  }
}

/** The same visitor gets the same letters for one day. They cannot be turned back into an address. */
function scrambled(request: Request) {
  const address = request.headers.get("x-real-ip") ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", process.env.DATABASE_URL ?? "").update(`${day} ${address}`).digest("base64url").slice(0, 22);
}

function situationIn(body: unknown): Situation {
  const { city, coming } = body as Partial<Situation>;
  return { city: cityById(city)?.id ?? null, coming: coming === "alone" || coming === "family" ? coming : null };
}

function read(body: unknown): Message[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || !list.length) return null;
  const messages: Message[] = [];
  for (const item of list.slice(-MOST.messages) as Partial<Message>[]) {
    if ((item?.from !== "person" && item?.from !== "lumi") || typeof item.text !== "string") return null;
    const text = item.text.trim();
    if (!text || text.length > MOST[item.from]) return null;
    messages.push({ from: item.from, text });
  }
  return messages.at(-1)!.from === "person" ? messages : null;
}
