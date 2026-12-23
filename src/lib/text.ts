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

/** Turns a web page into the plain text a person would read. */
export function pageText(html: string) {
  const visible = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, " ")
    // A bold word inside a sentence must not split it. A new block must.
    .replace(/<\/?(a|abbr|b|em|i|mark|span|strong|sub|sup|u)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ");
  return decode(visible).replace(/\s+/g, " ").trim();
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

/** True only when the whole sentence is on the page, word for word. */
export function hasSentence(page: string, sentence: string) {
  const wanted = normalise(sentence);
  return wanted.length > 0 && normalise(page).includes(wanted);
}
