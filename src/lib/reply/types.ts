export type Message = { from: "person" | "lumi"; text: string };

/** A passage from an official page, with the page it came from. */
export type Found = {
  id: number;
  heading: string;
  body: string;
  institution: string;
  title: string;
  url: string;
  readAt: Date | string | null;
};

/** What the AI must send back. Nothing in it is trusted before the checks. */
export type Draft = {
  kind: "answer" | "talk" | "none";
  opening: string;
  facts: { text: string; key: string; passage: number; quote: string }[];
  question: string;
};

export type Fact = {
  /** Lumi's own words. Empty when only the official sentence passed the checks. */
  text: string | null;
  /** The few words of the text to show in bold. */
  key: string | null;
  sentence: string;
  source: Pick<Found, "institution" | "title" | "url" | "heading" | "readAt">;
};

/** For tests and for previews. A visitor never receives it. */
export type Removed = { text: string; quote: string; reason: string };

export type Reply =
  | { kind: "answer"; opening: string | null; facts: Fact[]; question: string | null }
  | { kind: "talk"; text: string }
  | { kind: "not-found" }
  | { kind: "urgent" }
  | { kind: "limit" }
  | { kind: "unavailable" };
