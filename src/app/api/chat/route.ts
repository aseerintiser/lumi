import { database } from "@/db/client";
import { answer } from "@/lib/reply";
import type { Message } from "@/lib/reply/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MOST = { messages: 8, person: 300, lumi: 900 };

/** Takes the conversation from the browser. Nothing in it is saved. */
export async function POST(request: Request) {
  const messages = read(await request.json().catch(() => null));
  if (!messages) return Response.json({ message: "Send a short conversation that ends with a question." }, { status: 400 });

  const result = await answer(database(), messages);
  // A preview also shows what was removed and why. The live site never does.
  return Response.json(process.env.VERCEL_ENV === "preview" ? result : result.reply);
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
