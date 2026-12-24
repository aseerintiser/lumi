import type { ReadyHere } from "./type";

export const jyvaskyla: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "Koas has **shared apartments, studios and family homes**.",
        source: "koas-guide",
        heading: "What kind of apartments can I apply for?",
        sentence: "Koas apartments are [studios, shared apartments] for two or three students, studios with shared kitchen, and family apartments, i.e. two-room, three-room or four-room apartments.",
      },
      {
        text: "Exchange students at the University of Jyväskylä ask for a home **when they register at the university**.",
        source: "koas-exchange",
        heading: "Exchange students",
        sentence: "University of Jyväskylä exchange students should apply for housing [when registering on the university website].",
      },
      {
        text: "Exchange students at JAMK have **their own form** on the Koas page.",
        source: "koas-exchange",
        heading: "Exchange students",
        sentence: "This is the housing application form for [JAMK University of Applied Sciences exchange students only].",
      },
    ],
    note: "Shared room, studio or family home",
    next: ["when", "first", "bed"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "**Three months before** you need the home is the earliest day.",
        source: "koas-guide",
        heading: "Please read before applying",
        sentence: "You may apply for housing [at the earliest 3 months before] your actual need for accommodation.",
      },
      {
        text: "Exchange students at JAMK have **fixed dates**. Koas does not look at applications that come earlier.",
        source: "koas-exchange",
        heading: "The time to apply for the spring term 2027 is 18.-30.11.2026.",
        sentence: "Housing applications sent before this time [will not be considered].",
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
        text: "The offer usually comes **a month or less** before the lease starts.",
        source: "koas-faq",
        heading: "Applying",
        sentence: "Usually [a month or less before] the lease start.",
      },
      {
        text: "For a studio, the list is long: **about 10 months**.",
        source: "koas-faq",
        heading: "Applying",
        sentence: "Waiting list for a studio is [approx. 10 months].",
      },
    ],
    note: "A month or less. Studio: about 10 months",
    next: ["valid", "first", "form"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "It is valid for **three months** and you cannot renew it. If you still need a home, send a new one.",
        source: "koas-guide",
        heading: "Please read before applying",
        sentence: "The application is valid for [3 months] from the submission date and cannot be renewed.",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "Koas takes **no deposit**.",
        source: "koas-guide",
        heading: "What is included in the rent?",
        sentence: "Deposit [€0].",
      },
      {
        text: "Exchange students at JAMK pay the first rent, a furniture fee and a **65 euro** processing fee.",
        source: "koas-exchange",
        heading: "Confirming the rental agreement",
        sentence: "By paying the first month’s rent, furniture fee and [processing fee of 65€], you confirm your reservation and commit to the rental agreement.",
      },
    ],
    note: "No deposit",
    next: ["cost", "wait", "form"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "One rent includes **almost everything** you need as a student.",
        source: "koas-guide",
        heading: "What is included in the rent?",
        sentence: "Living at Koas is easy, because [one affordable rent includes almost everything] essential for student life:",
      },
      {
        text: "You pay the rent on the **6th** of the month.",
        source: "koas-faq",
        heading: "Living",
        sentence: "The rent payment is fixed for the [6th of the month].",
      },
    ],
    next: ["first", "bed", "wait"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "The exchange rooms at JAMK have **a pillow and a duvet**.",
        source: "koas-exchange",
        heading: "Apartments for exchange students",
        sentence: "[One pillow and duvet] blanket (standard one person size)",
      },
    ],
    next: ["when", "first", "wait"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "Add your **letter of acceptance** to the application.",
        source: "koas-guide",
        heading: "Please read before applying",
        sentence: "A new student should attach the [letter of acceptance] from the educational institution.",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "**Yes**, in a shared apartment.",
        source: "koas-guide",
        heading: "Shared apartment",
        sentence: "You can apply for a shared apartment [together with a friend].",
      },
      {
        text: "**Each of you sends an application** and names the other one.",
        source: "koas-guide",
        heading: "Shared apartment",
        sentence: "In this case, [each applicant makes their own shared apartment application] and mentions their roommate request in the additional information field of the apartment application.",
      },
    ],
    next: ["when", "wait", "form"],
  },
];
