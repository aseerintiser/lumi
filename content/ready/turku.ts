import type { ReadyHere } from "./type";

export const turku: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "**Full-time students** in Turku can apply to TYS.",
        source: "tys-apply",
        heading: "Who can apply?",
        sentence: "[full-time students] of post-comprehensive school educational institutes in Turku",
      },
      {
        text: "TYS also keeps **around 410 homes** for exchange students.",
        source: "tys-exchange",
        heading: "Welcome to TYS´s exchange student webpages!",
        sentence: "TYS has [around 410 apartments] allocated to exhange students coming to study for one or two semesters to universities in Turku.",
      },
    ],
    note: "Shared room, studio or family home",
    next: ["when", "bed", "first"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "**Three months before** you need the home is the earliest day.",
        source: "tys-apply",
        heading: "How can I apply?",
        sentence: "Fill in the application [3 months before] the apartment is needed at the earliest.",
      },
      {
        text: "For exchange students it also starts **three months before** they arrive.",
        source: "tys-exchange",
        heading: "Welcome to TYS´s exchange student webpages!",
        sentence: "Application time for exchange students starts [three months before arrival].",
      },
    ],
    note: "At the earliest 3 months before",
    next: ["need", "wait", "form"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "Offers usually come **about four to six weeks before** the contract starts.",
        source: "tys-apply",
        heading: "How can I apply?",
        sentence: "Apartment offers are usually sent about [four to six weeks before] the contract is about to start.",
      },
    ],
    note: "About 4-6 weeks before the contract starts",
    next: ["offer", "valid", "first"],
  },
  {
    id: "offer",
    coming: "anyone",
    facts: [
      {
        text: "Exchange students get **one offer**, and it is open for **four days**.",
        source: "tys-exchange",
        heading: "Welcome to TYS´s exchange student webpages!",
        sentence: "Please also note that we will only send [one offer per application and the offer is valid for four days].",
      },
    ],
    next: ["first", "wait", "bed"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "Renew it **every three months**. If you do not, TYS deletes it.",
        source: "tys-apply",
        heading: "How can I apply?",
        sentence: "Remember to renew your application [every three months] through the applicant service, otherwise the application will be deleted automatically.",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "There is a contract fee of **60 euros**.",
        source: "tys-fees",
        heading: "Other payments",
        sentence: "Contract fee of [60 euros] is charged for all new contracts.",
      },
    ],
    note: "€60 contract fee",
    next: ["cost", "offer", "bed"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "The rent includes **electricity, internet and four sauna shifts**. In almost all houses it includes water too.",
        source: "tys-fees",
        heading: "Fees",
        sentence: "The rent of TYS's apartment includes [electricity, internet, four sauna shifts per month] and in almost all housing locations water.",
      },
      {
        text: "You pay the rent on the **6th** of each month.",
        source: "tys-fees",
        heading: "Rent payments",
        sentence: "The due date of rent invoices is the [6th day of each month].",
      },
    ],
    next: ["first", "bed", "wait"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "Be careful. The furnished rooms have a bed but **no mattress**.",
        source: "tys-apply",
        heading: "More information about applying",
        sentence: "Furnished rooms have bed (80x200cm, [no mattress]), desk, chair and bookshelf.",
      },
    ],
    next: ["first", "cost", "when"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "If your studies have not started yet, you need the **acceptance certificate** from your school.",
        source: "tys-apply",
        heading: "Who can apply?",
        sentence: "an [acceptance certificate] from the educational institution, if you have been admitted and are applying for housing before your studies have begun.",
      },
    ],
    next: ["when", "confirm", "form"],
  },
  {
    id: "confirm",
    coming: "anyone",
    facts: [
      {
        text: "**Yes.** You can apply while you wait for the result of student selection.",
        source: "tys-apply",
        heading: "How can I apply?",
        sentence: "Those waiting for the results of student selection can fill in the application [before their student place is confirmed].",
      },
    ],
    next: ["when", "need", "form"],
  },
];
