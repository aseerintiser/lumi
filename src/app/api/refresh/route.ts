import { revalidateTag } from "next/cache";
import { answers } from "@content/answers";
import { sources } from "@content/sources";
import { database } from "@/db/client";
import { takeOne } from "@/db/usage";
import { checkAnswers, neverRead, refresh } from "@/lib/refresh";

export const dynamic = "force-dynamic";
export const maxDuration = 200;

/** Vercel opens this address every night. Three runs a day is the most, so nobody can use it to flood the official sites. */
export async function GET() {
  const db = database();
  let list = sources;
  if (!(await takeOne(db, "refresh", 3))) {
    // New pages do not wait for the night, but nothing is read again.
    list = await neverRead(db, sources);
    if (!list.length || !(await takeOne(db, "refresh-new", 3))) return Response.json({ message: "Already done today." }, { status: 429 });
  }
  const report = await refresh(db, list, undefined, sources);
  const withoutProof = await checkAnswers(db, answers);
  revalidateTag("sources", { expire: 0 });
  return Response.json({ ok: report.every(({ result }) => result === "found") && !withoutProof.length, report, withoutProof });
}
