import { mayRead } from "@/lib/robots";
import { readPassages } from "@/lib/text";
export const dynamic = "force-dynamic";
export const maxDuration = 280;
/** Only the sites Aseer agreed to on 24 December 2026. */
const SITES = ["hoas.fi", "tys.fi", "psoas.fi", "koas.fi", "kuopas.fi", "joensuunelli.fi", "voas.fi", "loas.fi", "lapinamk.fi", "finanssivalvonta.fi", "op.fi", "s-pankki.fi", "yths.fi", "infofinland.fi"];
const agreed = (url: string) => { const { protocol, host } = new URL(url); return protocol === "https:" && SITES.includes(host.replace(/^www\./, "")); };
const headers = { "User-Agent": "LumiBot/2.0 (+https://github.com/aseerintiser/lumi)", Accept: "text/html,application/xml,text/plain;q=0.9", "Accept-Language": "en" };
const robots = new Map<string, Promise<string | null>>();
const get = (url: string | URL) => fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(20_000) });
const rules = (origin: string) => {
  if (!robots.has(origin)) robots.set(origin, get(`${origin}/robots.txt`).then(async (r) => (r.ok ? r.text() : r.status >= 400 && r.status < 500 ? "" : null)).catch(() => null));
  return robots.get(origin)!;
};
async function look(address: string) {
  try {
    if (!agreed(address)) return { address, result: "not-agreed" };
    const url = new URL(address);
    const allowed = await rules(url.origin);
    if (allowed === null || !mayRead(allowed, url.pathname, "LumiBot")) return { address, result: "not-allowed", robots: allowed?.slice(0, 300) };
    const reply = await get(url);
    const text = await reply.text();
    const final = reply.url;
    if (!agreed(final)) return { address, final, result: "leads-elsewhere" };
    if (!reply.ok) return { address, final, status: reply.status };
    if (/xml|plain/.test(reply.headers.get("content-type") ?? "")) return { address, final, status: 200, sitemap: [...text.matchAll(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)/g)].map((m) => m[1]!.trim()).slice(0, 4000), raw: text.includes("<loc>") ? undefined : text.slice(0, 800) };
    const links = [...text.matchAll(/<a\b[^>]*href="([^"#]+)"[^>]*>([\s\S]*?)<\/a>/gi)].flatMap((m) => { try { return [[new URL(m[1]!, final).href, m[2]!.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 70)]]; } catch { return []; } });
    return { address, final, status: 200, title: /<title[^>]*>([^<]*)/i.exec(text)?.[1]?.trim(), passages: readPassages(text), links };
  } catch (error) {
    return { address, result: error instanceof Error ? error.name : "failed" };
  }
}
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "preview") return new Response(null, { status: 404 });
  const { urls } = (await request.json()) as { urls: string[] };
  const hosts = new Map<string, string[]>();
  for (const url of urls.slice(0, 30)) { const host = new URL(url).host; hosts.set(host, [...(hosts.get(host) ?? []), url]); }
  const all = await Promise.all([...hosts.values()].map(async (list) => {
    const done = [];
    for (const url of list) { done.push(await look(url)); await new Promise((r) => setTimeout(r, url.includes("psoas") ? 5_000 : 1_500)); }
    return done;
  }));
  return Response.json(all.flat());
}
