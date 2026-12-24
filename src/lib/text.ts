const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  euro: "€", ndash: "–", mdash: "—", hellip: "…",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  auml: "ä", ouml: "ö", aring: "å", Auml: "Ä", Ouml: "Ö", Aring: "Å",
};

const fromCode = (code: number) =>
  Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";

function decode(text: string) {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return NAMED[name] ?? whole;
    return fromCode(/^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10));
  });
}

const LONGEST = 700;

export type Passage = { heading: string; body: string };

const clean = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

/** Cuts a long text between sentences, never inside one. */
function pieces(text: string) {
  const parts: string[] = [];
  for (const sentence of text.split(/(?<=[.!?])\s+(?=[A-ZÄÖÅ])/)) {
    const last = parts.at(-1);
    if (last && last.length + sentence.length < LONGEST) parts[parts.length - 1] = `${last} ${sentence}`;
    else parts.push(sentence);
  }
  return parts;
}

/** Turns a web page into short passages. Each one keeps the heading it stood under. */
export function readPassages(html: string): Passage[] {
  const visible = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template|svg|nav|form|button)\b[\s\S]*?<\/\1\s*>/gi, " ");
  const main = /<main\b[^>]*>([\s\S]*)<\/main\s*>/i.exec(visible)?.[1] ?? visible;
  const blocks = main
    // A bold word inside a sentence must not split it. A new block must.
    .replace(/<\/?(a|abbr|b|em|i|mark|span|strong|sub|sup|u)\b[^>]*>/gi, "")
    .replace(/<br\s*\/?>/gi, " ")
    .split(/(<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]\s*>)|<\/?(?:p|li|ul|ol|div|section|article|header|footer|table|tr|td|th|dt|dd|dl|blockquote|figure|details|summary)\b[^>]*>/i);

  const passages: Passage[] = [];
  let heading = "";
  let open = false;
  for (const block of blocks) {
    const text = clean(block ?? "");
    if (!text) continue;
    if (/^<h[1-6]/i.test(block!)) {
      heading = text;
      open = false;
      continue;
    }
    for (const body of pieces(text)) {
      const last = passages.at(-1);
      if (open && last && last.body.length + body.length < LONGEST) last.body += `\n${body}`;
      else passages.push({ heading, body });
      open = true;
    }
  }
  return passages;
}

/** Makes different quotes, dashes and spaces equal. It never changes words or numbers. */
export function normalise(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[\u200b\u00ad\ufeff]/g, "")
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** True only when the whole sentence is in the text, word for word. */
export function hasSentence(text: string, sentence: string) {
  const wanted = normalise(sentence);
  return wanted.length > 0 && normalise(text).includes(wanted);
}
