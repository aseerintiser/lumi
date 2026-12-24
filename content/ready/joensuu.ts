import type { ReadyHere } from "./type";

export const joensuu: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "If you come alone, you can apply for a **shared apartment or a studio**.",
        source: "elli-apply",
        heading: "What kind of apartments does Elli have?",
        sentence: "Single applicants can apply for Elli’s [shared apartments and studios].",
      },
      {
        text: "The **furnished rooms** are for students who stay a short time.",
        source: "elli-apply",
        heading: "What kind of apartments does Elli have?",
        sentence: "[Furnished rooms] are for short stay students.",
      },
    ],
    note: "Shared apartment or studio",
    next: ["when", "bed", "first"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "**As soon as you have your acceptance.**",
        source: "elli-apply",
        heading: "1. Accept your study placement",
        sentence: "You can submit a housing application to Elli [as soon as you have received an acceptance decision] from your educational institution or if you are already studying at an institution in Joensuu!",
      },
    ],
    note: "With your acceptance",
    next: ["need", "wait", "form"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "Elli asks for **full-time studies that lead to a degree**. If you come for exchange, ask Elli about the furnished rooms.",
        source: "elli-apply",
        heading: "Who can apply for Elli's apartments?",
        sentence: "We require that your studies are [full-time and leading to a degree].",
      },
    ],
    next: ["when", "person", "form"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "For studios there can be a **waiting list**, mostly in autumn.",
        source: "elli-apply",
        heading: "What kind of apartments does Elli have?",
        sentence: "Especially in the fall, there is high demand for studios, so there [may be a waiting list] for them.",
      },
      {
        text: "Shared apartments are **easier to get**.",
        source: "elli-apply",
        heading: "What kind of apartments does Elli have?",
        sentence: "Shared apartments consist of 2–5 unfurnished or furnished rooms and are [more readily available] than studios.",
      },
    ],
    note: "Shared apartments are faster than studios",
    next: ["valid", "first", "form"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "It is valid for **six months**.",
        source: "elli-apply",
        heading: "2. Familiarize yourself with the locations and submit a housing application",
        sentence: "The housing application is valid for [six months] from the date of applying or renewal.",
      },
      {
        text: "You can renew it **by email or phone**.",
        source: "elli-apply",
        heading: "2. Familiarize yourself with the locations and submit a housing application",
        sentence: "The application can be renewed [by e-mail or by phone].",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "Elli takes **no deposit**.",
        source: "elli-apply",
        heading: "3. Accept the housing offer and sign the lease agreement",
        sentence: "Elli [does not charge a security deposit]!",
      },
    ],
    note: "No deposit",
    next: ["bed", "wait", "form"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "Furnished rooms have a **bed with a mattress**, a desk, a chair, a wardrobe and a lamp.",
        source: "elli-apply",
        heading: "What kind of apartments does Elli have?",
        sentence: "Furnished rooms include: [bed with mattress (80×200), desk, chair, wardrobe and lamp].",
      },
    ],
    next: ["first", "when", "wait"],
  },
];
