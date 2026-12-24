import { database } from "@/db/client";
import { takeOne } from "@/db/usage";

/** Counts how often people say yes or no in the check view. Only a daily number, nothing about the person. */
export async function POST(request: Request) {
  const answer = await request.text();
  if (answer !== "yes" && answer !== "no") return new Response(null, { status: 400 });
  try {
    await takeOne(database(), `checked:${answer}`, 500);
  } catch {
    // The count is not worth an error on the screen.
  }
  return new Response(null, { status: 204 });
}
