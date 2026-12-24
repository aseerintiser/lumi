import type { ReadyHere } from "./type";

export const lappeenranta: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "You apply to LOAS with one **online form**.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "You can apply for a LOAS student apartment with the [online form].",
      },
      {
        text: "There are many **furnished homes** for exchange students.",
        source: "loas-exchange",
        heading: "Housing for Exchange Students",
        sentence: "LOAS offers exchange students lots of [furnished apartments].",
      },
    ],
    note: "Shared room, studio or family home",
    next: ["when", "first", "top"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "Apply as soon as your study place is confirmed. **Six months before** you move in is the earliest.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "You can apply for an apartment [up to 6 months before] your move-in date.",
      },
    ],
    note: "At the earliest 6 months before",
    next: ["need", "wait", "form"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "Add your **approval letter** from the school. A screenshot of the email is enough.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "An [approval letter] from a local educational institute is required as an attachment to the housing application (eg a screenshot of the approval letter received by email.",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "LOAS **cannot say** how long it takes.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "For these reasons, it is [extremely difficult for us to estimate] the time of an apartment offer.",
      },
      {
        text: "The wait is **much longer in autumn** than in spring.",
        source: "loas-exchange",
        heading: "Housing for Exchange Students",
        sentence: "The waiting time to student apartments in Finland are [significantly longer in the autumn] than in the spring, so reserve plenty of time to find an apartment",
      },
    ],
    note: "LOAS cannot say, longer in autumn",
    next: ["offer", "valid", "first"],
  },
  {
    id: "offer",
    coming: "anyone",
    facts: [
      {
        text: "**In one day.** Look at your email often.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "The offer is valid for [one day].",
      },
    ],
    next: ["first", "wait", "form"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "It is valid for **three months**.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "The application is valid for [three (3) months].",
      },
      {
        text: "LOAS **writes to you** before it ends.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "You will receive [notice by email] about your expiring application.",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "You pay a **contract fee** when you accept a home. The page does not say how much, so look at your offer.",
        source: "loas-rent",
        heading: "Rent and agreement",
        sentence: "LOAS charges all residents a [contract fee] in connection with accepting an apartment offer.",
      },
      {
        text: "You **do not get it back**.",
        source: "loas-rent",
        heading: "Rent and agreement",
        sentence: "The contract fee is [not returned] to the resident upon moving out.",
      },
    ],
    note: "A contract fee, the offer says how much",
    next: ["top", "offer", "wait"],
  },
  {
    id: "top",
    coming: "anyone",
    facts: [
      {
        text: "You pay a usage fee of **33 euros a month** for electricity, water, the laundry room and the sauna.",
        source: "loas-rent",
        heading: "Rent and agreement",
        sentence: "usage fee [33 eur/month], which covers the use of electricity (11 eur/month), water (16 eur/month) and basic services (6 eur/month: laundry room 3 eur and common sauna turns eur.",
      },
      {
        text: "Furniture costs **10 euros** more a month.",
        source: "loas-rent",
        heading: "Rent and agreement",
        sentence: "furniture fee [10 eur/month] for those living in furnished apartments",
      },
    ],
    note: "€33 a month",
    next: ["first", "offer", "wait"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "You can ask for it. Add a document with **the name of your friend**.",
        source: "loas-apply",
        heading: "Applying for an apartment",
        sentence: "If you apply for a shared apartment with a friend (separate lease agreements for private rooms), attach a free form document to the application, in which you mention the [name of the desired flatmate].",
      },
    ],
    next: ["when", "wait", "form"],
  },
];
