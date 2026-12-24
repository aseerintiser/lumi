import { eq, max } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { database } from "@/db/client";
import { answers, sources } from "@/db/schema";

const load = unstable_cache(
  async () => {
    const db = database();
    const [gone, [read]] = await Promise.all([
      db.select({ id: answers.id }).from(answers).where(eq(answers.found, false)),
      db.select({ at: max(sources.readAt) }).from(sources),
    ]);
    return { gone: gone.map(({ id }) => id), readAt: read?.at?.toISOString() ?? null };
  },
  ["page-state"],
  { tags: ["sources"], revalidate: 86_400 },
);

/** Which ready answers lost their proof, and when Lumi last read the pages. Without a database, all ready answers stay. */
export async function pageState() {
  try {
    return await load();
  } catch {
    return { gone: [], readAt: null };
  }
}
