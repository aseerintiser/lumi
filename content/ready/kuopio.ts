import type { ReadyHere } from "./type";

export const kuopio: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "Most international students live in **furnished shared apartments**.",
        source: "kuopas-exchange",
        heading: "Apartments for exchange students",
        sentence: "Most international students in Kuopio live in [furnished shared apartments].",
      },
      {
        text: "You have **your own room with a lock**. You share the kitchen and the bathroom.",
        source: "kuopas-exchange",
        heading: "Apartments for exchange students",
        sentence: "Each student has a [private, lockable room] and shares the kitchen and bathroom with 1–2 same-gender roommates.",
      },
    ],
    note: "Furnished shared apartment",
    next: ["when", "rent", "first"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "Apply after you have your acceptance letter. **Six months before** you arrive is the earliest.",
        source: "kuopas-exchange",
        heading: "How to apply for student housing",
        sentence: "But please note: you can apply [no earlier than 6 months before] your planned arrival in Kuopio.",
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
        text: "You need the **official Letter of Acceptance**.",
        source: "kuopas-exchange",
        heading: "How to apply for student housing",
        sentence: "You can apply for housing on our website as soon as you have received the [official Letter of Acceptance] from the University of Eastern Finland or Savonia UAS.",
      },
      {
        text: "From outside the EU? Kuopas says to wait for your **residence permit** first.",
        source: "kuopas-exchange",
        heading: "Students from outside the EU",
        sentence: "If you’re coming from outside the EU, we recommend applying for housing [only after you have received your residence permit].",
      },
      {
        text: "If you do not get the permit, you **still have to pay the rent**.",
        source: "kuopas-exchange",
        heading: "Students from outside the EU",
        sentence: "We cannot cancel your housing contract if your permit is denied or delayed, and you are [still responsible for paying the rent].",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "The offer usually comes by email **about one month before** you arrive.",
        source: "kuopas-exchange",
        heading: "After you apply",
        sentence: "We will later send you a housing offer by email – usually [about one month before your arrival], sometimes earlier.",
      },
    ],
    note: "About 1 month before you arrive",
    next: ["offer", "first", "valid"],
  },
  {
    id: "offer",
    coming: "anyone",
    facts: [
      {
        text: "Quickly. You have only **a few days**.",
        source: "kuopas-exchange",
        heading: "After you apply",
        sentence: "You’ll only have [a few days to accept the offer].",
      },
    ],
    next: ["first", "card", "wait"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "It is valid for **three months**.",
        source: "kuopas-apply",
        heading: "Application form",
        sentence: "The application is valid for [three months].",
      },
      {
        text: "Kuopas **reminds you by email** one week before it ends.",
        source: "kuopas-apply",
        heading: "Application form",
        sentence: "You will receive an [email reminder one week before] your application expires.",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "You pay a deposit. It is **250 euros** for a room in a shared apartment, and 400 euros for a studio or family home.",
        source: "kuopas-apply",
        heading: "I was offered an apartment. What next?",
        sentence: "The deposit is [250 €] for a room in a shared apartment, and 400 € for a studio or family apartment.",
      },
    ],
    note: "€250 deposit, or €400 for a studio",
    next: ["card", "offer", "rent"],
  },
  {
    id: "now",
    coming: "anyone",
    facts: [
      {
        text: "**Not yet.** You pay the deposit to accept an offer.",
        source: "kuopas-exchange",
        heading: "What’s in the apartment offer?",
        sentence: "You accept the offer [by paying the deposit] before the deadline stated in the offer.",
      },
    ],
    next: ["first", "wait", "offer"],
  },
  {
    id: "rent",
    coming: "anyone",
    facts: [
      {
        text: "A furnished shared room costs about **279 to 382 euros** a month.",
        source: "kuopas-exchange",
        heading: "Rent and apartments",
        sentence: "Rent for a furnished shared apartment: approx. [279–382 €/month] (per person)",
      },
    ],
    note: "About €279-382 for a furnished shared room",
    next: ["cost", "first", "card"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "In shared apartments, the rent includes **water, electricity and heating**.",
        source: "kuopas-exchange",
        heading: "What does the rent include?",
        sentence: "Shared apartments: rent includes [water, electricity, and heating]",
      },
      {
        text: "In family homes you buy **electricity** yourself.",
        source: "kuopas-exchange",
        heading: "What does the rent include?",
        sentence: "Family apartments: rent includes water and heating, [but not electricity]",
      },
    ],
    next: ["rent", "first", "bed"],
  },
  {
    id: "card",
    coming: "anyone",
    facts: [
      {
        text: "**No.** Kuopas takes only bank transfers for the rent.",
        source: "kuopas-exchange",
        heading: "Rent and apartments",
        sentence: "Rent is paid by [bank transfer only], we can’t accept cash.",
      },
    ],
    next: ["first", "rent", "offer"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "Furnished rooms have a blanket and a pillow, but **no bed linen**.",
        source: "kuopas-exchange",
        heading: "What does the rent include?",
        sentence: "Bed (with mattress, blanket, and pillow – [no bed linen])",
      },
    ],
    next: ["rent", "first", "when"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "**Yes.** You can apply with one or more friends.",
        source: "kuopas-apply",
        heading: "Applying for an apartment with friends",
        sentence: "You can apply for an apartment [together with one or more friends].",
      },
      {
        text: "**Each of you sends an application.**",
        source: "kuopas-apply",
        heading: "Applying for an apartment with friends",
        sentence: "Each applicant [must submit their own application].",
      },
    ],
    next: ["when", "wait", "form"],
  },
  {
    id: "stay",
    coming: "anyone",
    facts: [
      {
        text: "Most contracts have **no end date**. You end it yourself.",
        source: "kuopas-exchange",
        heading: "How long is the notice period?",
        sentence: "Most student tenancy contracts (including exchange and Master’s students) are [open-ended], meaning there is no fixed end date.",
      },
      {
        text: "Tell Kuopas **one full calendar month** before.",
        source: "kuopas-exchange",
        heading: "How long is the notice period?",
        sentence: "For these, the notice period is [one full calendar month].",
      },
    ],
    next: ["cost", "first", "form"],
  },
];
