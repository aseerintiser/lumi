import { describe, expect, it } from "vitest";
import { hasSentence, pageText } from "@/lib/text";

describe("reading a page", () => {
  it("keeps what people see and drops the code", () => {
    const html = `<style>p{}</style><h2>Fees</h2><p>You pay <b>10&nbsp;&euro;</b> a month.</p><script>var a="hidden"</script>`;
    expect(pageText(html)).toBe("Fees You pay 10 € a month.");
  });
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
