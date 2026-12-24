import { revalidateTag } from "next/cache";
import { sources } from "@content/sources";
import { database } from "@/db/client";
import { takeOne } from "@/db/usage";
import { refresh } from "@/lib/refresh";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** Vercel opens this address every night. Three runs a day is the most, so nobody can use it to flood the official sites. */
export async function GET() {
  const db = database();
  if (!(await takeOne(db, "refresh", 3))) return Response.json({ message: "Already done today." }, { status: 429 });
  const report = await refresh(db, sources);
  revalidateTag("sources", { expire: 0 });
  return Response.json({ ok: report.every(({ result }) => result === "found"), report });
}
