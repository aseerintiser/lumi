import type { Source } from "@content/sources";
import { mayRead } from "./robots";
import { hasSentence, pageText } from "./text";

const AGENT = "LumiBot";
const HEADERS = {
  "User-Agent": `${AGENT}/2.0 (+https://github.com/aseerintiser/lumi)`,
  Accept: "text/html,text/plain;q=0.9",
  "Accept-Language": "en",
};

export type SourceCheck = {
  id: string;
  institution: string;
  title: string;
  url: string;
  result: "found" | "changed" | "not-allowed" | "unreachable";
  status: number | null;
};

const open = (url: string | URL) =>
  fetch(url, { headers: HEADERS, cache: "no-store", signal: AbortSignal.timeout(15_000) });

/** No robots.txt means yes. A server that fails to answer means no. */
async function allowed(url: URL) {
  const reply = await open(new URL("/robots.txt", url));
  if (reply.ok) return mayRead(await reply.text(), url.pathname, AGENT);
  return reply.status >= 400 && reply.status < 500;
}

/** Opens one official page and looks for the sentence we expect. It never works around a refusal. */
export async function checkSource(source: Source): Promise<SourceCheck> {
  const { id, institution, title, url, sentence } = source;
  const answer = (result: SourceCheck["result"], status: number | null = null) =>
    ({ id, institution, title, url, result, status });

  try {
    if (!(await allowed(new URL(url)))) return answer("not-allowed");
    const reply = await open(url);
    if (!reply.ok) return answer("unreachable", reply.status);
    return answer(hasSentence(pageText(await reply.text()), sentence) ? "found" : "changed", reply.status);
  } catch {
    return answer("unreachable");
  }
}
