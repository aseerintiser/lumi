// Asks the trial questions one by one, slowly, because the free AI allows only a few a minute.
// Use: node scripts/trial.mjs <address of a preview> <file for the results> [id id id]
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

// Set COMPANY=cloudflare to test only the backup.
const [address, file, ...only] = process.argv.slice(2);
const all = JSON.parse(readFileSync(new URL("../tests/trial/questions.json", import.meta.url), "utf8"));
const questions = all.filter(({ id }) => !only.length || only.includes(id));

// A preview is private. Opening its share link gives a cookie, which the next requests need.
const entry = await fetch(address, { redirect: "manual" });
const cookie = entry.headers.getSetCookie().map((line) => line.split(";")[0]).join("; ");
const chat = new URL("/api/chat", address);
chat.search = "";

const results = [];
for (const { id, expect, messages, proof, city = "tampere", coming } of questions) {
  const started = Date.now();
  const response = await fetch(chat, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ messages, city, coming, only: process.env.COMPANY }),
  });
  const { reply, steps } = await response.json();
  const seconds = (Date.now() - started) / 1000;
  const sentences = (reply.facts ?? []).map(({ sentence }) => sentence).join(" ");
  const right = (expect === "any" || reply.kind === expect) && proof.every((words) => sentences.includes(words));
  results.push({ id, expect, right, seconds, asked: messages.at(-1).text, reply, steps });
  writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`);
  console.log(`${right ? "right" : "LOOK "}  ${id}: ${reply.kind}, ${seconds.toFixed(1)} s`);
  if (reply.kind !== "urgent") await wait(process.env.COMPANY === "cloudflare" ? 3_000 : 20_000);
}
console.log(`${results.filter(({ right }) => right).length} of ${results.length} as expected`);
