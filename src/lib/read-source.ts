import type { Source } from "@content/sources";
import { mayRead } from "./robots";
import { hasSentence, type Passage, readPassages } from "./text";

const AGENT = "LumiBot";
const HEADERS = {
  "User-Agent": `${AGENT}/2.0 (+https://github.com/aseerintiser/lumi)`,
  Accept: "text/html,text/plain;q=0.9",
  "Accept-Language": "en",
};

export type Reading = {
  result: "found" | "changed" | "not-allowed" | "unreachable";
  status: number | null;
  /** Empty when the page could not be read. */
  passages: Passage[];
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
export async function readSource({ url, sentence }: Source): Promise<Reading> {
  const failed = (result: Reading["result"], status: number | null = null) => ({ result, status, passages: [] });

  try {
    if (!(await allowed(new URL(url)))) return failed("not-allowed");
    const reply = await open(url);
    if (!reply.ok) return failed("unreachable", reply.status);
    const passages = readPassages(await reply.text());
    // The whole sentence must sit in one passage, because one passage is all the AI will see.
    const found = passages.some(({ body }) => hasSentence(body, sentence));
    return { result: found ? "found" : "changed", status: reply.status, passages };
  } catch {
    return failed("unreachable");
  }
}
