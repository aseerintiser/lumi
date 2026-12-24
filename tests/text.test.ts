import { describe, expect, it } from "vitest";
import { hasSentence, readPassages, withoutRepeats } from "@/lib/text";

describe("reading a page", () => {
  it("keeps what people see, under the right heading", () => {
    const html = `<nav>Menu</nav><main><style>p{}</style><h2>Fees &amp; dates</h2><p>You pay <b>10&nbsp;&euro;</b> a month.</p>
      <ul><li>Pay on time.</li></ul><h3>Keys</h3><div>Ask <a href="/x">the office</a>.</div><script>var a="hidden"</script></main><p>Footer</p>`;
    expect(readPassages(html)).toEqual([
      { heading: "Fees & dates", body: "You pay 10 € a month.\nPay on time." },
      { heading: "Keys", body: "Ask the office." },
    ]);
  });

  it("cuts a long text between sentences, never inside one", () => {
    const sentence = "This sentence about housing is here only to make the text long enough. ";
    const parts = readPassages(`<h2>Long</h2><p>${sentence.repeat(30)}</p>`);
    expect(parts.length).toBeGreaterThan(2);
    for (const { heading, body } of parts) {
      expect(heading).toBe("Long");
      expect(body.length).toBeLessThan(351);
      expect(body.startsWith("This sentence") && body.endsWith("enough.")).toBe(true);
    }
  });
});

it("drops menus that stand on every page, and links that say nothing", () => {
  const menu = { heading: "Contact", body: "Tel. 000" };
  const own = { heading: "Fees", body: "You pay 10 €." };
  expect(withoutRepeats([[own, menu], [menu]])).toEqual([[own], []]);
  expect(readPassages("<h2>Apply</h2><p>Apply here</p>")).toEqual([]);
});

describe("finding an official sentence", () => {
  const page = "Apply 1–2 months before. You don’t need a card.";

  it("accepts other dashes, quotes and spaces", () => {
    expect(hasSentence(page, "Apply 1-2 months  before.")).toBe(true);
    expect(hasSentence(page, "You don't need a card.")).toBe(true);
  });

  it("refuses a changed number, a changed word and an empty sentence", () => {
    expect(hasSentence(page, "Apply 1-3 months before.")).toBe(false);
    expect(hasSentence(page, "You need a card.")).toBe(false);
    expect(hasSentence(page, " ")).toBe(false);
  });
});
