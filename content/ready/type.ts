/** One thing Lumi says, with the official sentence that proves it. [Brackets] mark the part that matters. */
export type Proved = { text: string; source: string; heading: string; sentence: string };

export type Coming = "alone" | "family";

/** A ready answer for one city, or for all of Finland. The first fact is the answer, the others add to it. */
export type ReadyHere = {
  id: string;
  coming: Coming | "anyone";
  facts: Proved[];
  /** A second page that gives another amount. Lumi shows both and does not choose. */
  other?: Omit<Proved, "text">;
  /** One short line for the list "What do I know so far?". */
  note?: string;
  next: string[];
};

export type Ready = ReadyHere & { city: string };
