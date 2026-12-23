import { unstable_cache } from "next/cache";
import { sources } from "@content/sources";
import { checkSource, type SourceCheck } from "@/lib/read-source";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Kept for a day, so visitors to this address can never flood the official sites.
const check = unstable_cache(
  async () => {
    const pages: SourceCheck[] = [];
    for (const source of sources) pages.push(await checkSource(source));
    return { checkedAt: new Date().toISOString(), pages };
  },
  ["source-check"],
  { revalidate: 86_400 },
);

export async function GET() {
  const result = await check();
  return Response.json({ ok: result.pages.every((page) => page.result === "found"), ...result });
}
