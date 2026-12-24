import type { ReadyHere } from "./type";

export const oulu: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "Degree students fill in the **online application** at PSOAS.",
        source: "psoas-faq",
        heading: "📝 Applying for Housing",
        sentence: "Fill out the [online application] in the PSOAS application system anytime.",
      },
      {
        text: "Exchange students choose their room online on a special day, called **Homerun**. The first person who clicks gets it.",
        source: "psoas-homerun",
        heading: "Follow these simple steps:",
        sentence: "[Be the first to click] the “Reserve” button on your preferred apartment and it’s yours!",
      },
    ],
    note: "Online application. Exchange: Homerun day",
    next: ["when", "wait", "bed"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "You can apply at **any time**.",
        source: "psoas-faq",
        heading: "📝 Applying for Housing",
        sentence: "Fill out the online application in the PSOAS application system [anytime].",
      },
      {
        text: "Exchange students apply before Homerun day. PSOAS sends the details **by email**.",
        source: "psoas-homerun",
        heading: "Follow these simple steps:",
        sentence: "Watch your inbox for [an email from PSOAS] with details about the upcoming Homerun event.",
      },
    ],
    note: "Any time. Exchange: before Homerun day",
    next: ["wait", "confirm", "form"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "PSOAS **does not give exact times**. It depends on the home, the place and the season.",
        source: "psoas-faq",
        heading: "📝 Applying for Housing",
        sentence: "Unfortunately, we [can’t give exact waiting times].",
      },
    ],
    note: "No exact time",
    next: ["when", "cost", "form"],
  },
  {
    id: "confirm",
    coming: "anyone",
    facts: [
      {
        text: "**Yes.** You can apply before you have a study place.",
        source: "psoas-faq",
        heading: "📝 Applying for Housing",
        sentence: "Can I apply even if I don’t have a study place yet? [Yes, you can.]",
      },
      {
        text: "Before you get a home, you have to **show that you are a student**.",
        source: "psoas-faq",
        heading: "📝 Applying for Housing",
        sentence: "To receive an apartment, you’ll need to [confirm your student status] according to PSOAS rules.",
      },
    ],
    next: ["when", "wait", "form"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "You pay the rent on the **5th** of each month, to the bank account of PSOAS.",
        source: "psoas-faq",
        heading: "💶 Apartments and Payments",
        sentence: "Rent is due on the [5th of each month] and paid to the PSOAS bank account.",
      },
    ],
    next: ["bed", "wait", "form"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "Most shared rooms come **without furniture**. Some furnished rooms are available.",
        source: "psoas-homes",
        heading: "1. Shared Apartments (Solu)",
        sentence: "[Usually unfurnished], some furnished rooms available",
      },
    ],
    next: ["when", "wait", "form"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "Exchange students can. Plan it together and **book at the same time** on Homerun day.",
        source: "psoas-homerun",
        heading: "Follow these simple steps:",
        sentence: "Coordinate with them to [book together] during the Homerun event for a shared apartment experience.",
      },
    ],
    next: ["when", "wait", "form"],
  },
];
