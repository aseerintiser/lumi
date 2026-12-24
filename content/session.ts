/**
 * "Step into the study": the real questions, one real situation and published quotes from the Master's thesis.
 * Questions: appendices B, C and E. Quotes: chapter 4. The words are not changed. "..." marks words that are left out.
 */
export const RECALL = "Please think back to your first months in Finland and imagine you are in the situation described.";

export const BEFORE = [
  "Thinking back to your first months in Finland, which services or systems were most difficult for you to understand, and how did you typically look for information about them?",
  "During that period, did you use any chatbot, search tool, or digital assistant? If so, how would you describe that experience?",
  "Back then, what would have made information provided by a digital assistant feel trustworthy enough for you to act on it?",
];

export const SITUATION = {
  context:
    "You have recently arrived in Finland and need to find student housing, and you are not familiar with how the student housing system works or where students usually apply.",
  task: "Use Lumi to find out what you would need to do first to apply for student housing.",
};

export const AFTER = [
  "How did it feel to use the assistant overall?",
  "Was there a moment when something the assistant said or showed made you feel confident or reassured? Could you describe what happened?",
  "Was there a moment when you felt uncertain, doubtful, or uneasy? Could you describe what happened?",
  "Thinking back to your first months in Finland, if you had had an assistant like Lumi at that time, would it have helped you? In what way, or why not?",
  "How reliable did the information from the assistant feel to you, and what specifically gave you that sense?",
  "Was there anything you expected the assistant to provide but did not find? What would you have liked to see?",
  "Is there anything else about your experience that we haven't discussed but you think is important?",
];

export type Finding = { quote: string; who: string; found: string; principle: string };

export const FINDINGS: Finding[] = [
  {
    quote: "As it is taking me to the right website, so that is reliable.",
    who: "P02, last interview",
    found: "Trust was borrowed from a known Finnish office.",
    principle: "Source-anchored",
  },
  {
    quote: "It felt calming, because it reduced the feeling of chaos.",
    who: "P15, last interview",
    found: "Clear structure felt like care.",
    principle: "Structurally minimal",
  },
  {
    quote: "Reliability for me is not only whether the answer is correct in general, but whether it is correct for my situation.",
    who: "P15, last interview",
    found: "A right answer for someone else still left doubt.",
    principle: "Scope-stated",
  },
  {
    quote: "I would first check information in Lumi, then I would verify it with probably somewhere else.",
    who: "P05, last interview",
    found: "Happy students checked too. Checking was part of trusting.",
    principle: "Verification-supporting",
  },
  {
    quote: "Just as soon as I got the wrong answer, my confidence in Lumi system almost came to like, half ...",
    who: "P06, last interview",
    found: "Trust grew slowly and fell in one moment.",
    principle: "Hallucination-conservative",
  },
  {
    quote: "If I am sick, I do not want to read too much.",
    who: "P14, healthcare situation",
    found: "The same answer weighs more when life is hard.",
    principle: "Vulnerability-aware",
  },
  {
    quote: "I would prefer if Lumi could directly give me the number instead of just saying that you should go to the University website.",
    who: "P08, last interview",
    found: "Knowing where to go was not enough. Students wanted the next step.",
    principle: "Action-closing",
  },
];
