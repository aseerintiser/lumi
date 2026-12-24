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
  /** A name from the question that is on no page. */
  notFound: string;
  /** Something the person said before that matters now, with their own words as the proof. */
  reminder: { text: string; quote: string };
  question: string;
};

/** What the second AI says about each pair of sentences. */
export type Verdict = { talkHasFact: boolean; pairs: { difference: string; misleads: boolean }[] };

export type Fact = {
  /** Lumi's own words. Empty when only the official sentence passed the checks. */
  text: string | null;
  /** The few words of the text to show in bold. */
  key: string | null;
  sentence: string;
  source: Pick<Found, "institution" | "title" | "url" | "heading" | "readAt">;
};

/** What the person told Lumi about their situation. Empty until they say it. */
export type Situation = { city: string | null; coming: "alone" | "family" | null };

/** Something the AI wrote that did not pass. It is shown only in the view "How Lumi checked this". */
export type Removed = { text: string; quote: string; reason: string };

export type Reply =
  | { kind: "answer"; opening: string | null; facts: Fact[]; question: string | null }
  | { kind: "talk"; text: string }
  | { kind: "not-found"; notFound: string | null }
  /** The answer depends on the city, and we do not know it yet. */
  | { kind: "which-city" }
  /** A city where Lumi has no housing pages yet. */
  | { kind: "elsewhere"; city: string }
  | { kind: "urgent" }
  /** A question about health. No AI reads it. */
  | { kind: "health" }
  | { kind: "limit" }
  | { kind: "unavailable" };

/** The steps behind one reply, for the view "How Lumi checked this". */
export type Steps = {
  searched: { title: string; heading: string }[];
  writer: string | null;
  reader: string | null;
  removed: Removed[];
  seconds: number;
};
