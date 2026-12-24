import type { ReadyHere } from "./type";

export const tampere: ReadyHere[] = [
  {
    id: "room",
    coming: "alone",
    facts: [
      {
        text: "You can apply for a **furnished room**. You get a bed, a desk, a chair and a bookshelf.",
        source: "toas-furnished",
        heading: "A furnished room",
        sentence: "A furnished room means that the bedroom has [a bed with a mattress, a desk, a chair and a bookshelf].",
      },
    ],
    note: "Furnished room application",
    next: ["when", "bed", "first"],
  },
  {
    id: "room",
    coming: "family",
    facts: [
      {
        text: "The furnished rooms are for one person, so you need the **regular application**.",
        source: "toas-furnished",
        heading: "Take Note!",
        sentence: "This application is only for single rooms that have furniture, [no family apartments] are offered with this application.",
      },
    ],
    note: "Regular application, family apartment",
    next: ["when", "top", "need"],
  },
  {
    id: "when",
    coming: "alone",
    facts: [
      {
        text: "Send your application **one or two months before** you arrive.",
        source: "toas-furnished",
        heading: "Take Note!",
        sentence: "You can fill in the application [1-2 months before] your arrival.",
      },
    ],
    note: "1-2 months before you arrive",
    next: ["need", "wait", "first"],
  },
  {
    id: "when",
    coming: "family",
    facts: [
      {
        text: "Do not send it too early. **One month before** you need the home is the earliest.",
        source: "toas-regular",
        heading: "Who is Eligible to Apply?",
        sentence: "Submit your application at the earliest [one month before] you need the accommodation.",
      },
    ],
    note: "At the earliest 1 month before you need the home",
    next: ["need", "top", "form"],
  },
  {
    id: "wait",
    coming: "alone",
    facts: [
      {
        text: "If TOAS has a room for you, the offer comes by email about **3 to 6 weeks** after you apply.",
        source: "toas-furnished",
        heading: "Receiving and Accepting an Apartment Offer",
        sentence: "A possible apartment offer will be sent via email based on the current availability, your place of study and your possible wishes approximately [within 3-6 weeks] after applying.",
      },
    ],
    note: "About 3-6 weeks after you apply",
    next: ["first", "top", "form"],
  },
  {
    id: "first",
    coming: "alone",
    facts: [
      {
        text: "You pay a deposit of **300 euros**. Your offer tells you the last day to pay it.",
        source: "toas-furnished",
        heading: "Receiving and Accepting an Apartment Offer",
        sentence: "You will need to pay the required deposit payment [€300] by the given deadline.",
      },
    ],
    note: "€300 deposit",
    next: ["card", "top", "wait"],
  },
  {
    id: "now",
    coming: "alone",
    facts: [
      {
        text: "**Not yet.** TOAS sends the payment details with the offer.",
        source: "toas-furnished",
        heading: "Paying the Deposit",
        sentence: "The deposit payment details will be given [in the offer email].",
      },
    ],
    next: ["first", "wait", "form"],
  },
  {
    id: "top",
    coming: "alone",
    facts: [
      {
        text: "TOAS gives **two different amounts** for a furnished room. I will not choose one for you. Ask TOAS before you sign.",
        source: "toas-furnished",
        heading: "Rental Payments",
        sentence: "Rent = basic rent informed on the web site + facility usage fee (includes the use of electricity), facility usage fee in furnished rooms is [23€/month].",
      },
    ],
    other: {
      source: "toas-payments",
      heading: "Facility Usage Fees",
      sentence: "single person facility usage fee (furnished room, International Application) [45 €/month]",
    },
    next: ["first", "cost", "person"],
  },
  {
    id: "top",
    coming: "family",
    facts: [
      {
        text: "You pay a facility usage fee of **35 euros a month** for an unfurnished family home.",
        source: "toas-payments",
        heading: "Facility Usage Fees",
        sentence: "family apartment or two people in a studio facility usage fee [35 €/month]",
      },
    ],
    note: "€35 a month",
    next: ["when", "need", "form"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "Each month you pay the **rent and a facility usage fee** together.",
        source: "toas-payments",
        heading: "Rental Payments",
        sentence: "The [basic rent and facility usage fee] together comprise the total monthly rent.",
      },
    ],
    next: ["top", "first", "person"],
  },
  {
    id: "card",
    coming: "anyone",
    facts: [
      {
        text: "TOAS takes only **direct bank transfers**.",
        source: "toas-furnished",
        heading: "Take Note!",
        sentence: "TOAS accepts only [direct bank transfers].",
      },
    ],
    next: ["first", "top", "form"],
  },
  {
    id: "bed",
    coming: "alone",
    facts: [
      {
        text: "Yes. Bring or buy a **duvet, a pillow, sheets and towels**. Only the rooms in Pinja have duvets and pillows.",
        source: "toas-furnished",
        heading: "A furnished room",
        sentence: "The rooms [do not have duvets, pillows, sheets or towels] (Exception: in Pinja the rooms have duvets and pillows).",
      },
    ],
    next: ["when", "first", "wait"],
  },
  {
    id: "bed",
    coming: "family",
    facts: [
      {
        text: "Yes. Homes from the regular application come **without furniture**. Only the shared apartments in Mikontalo are different.",
        source: "toas-regular",
        heading: "Important information",
        sentence: "With this application, all apartments are [unfurnished], except for shared apartments in Mikontalo.",
      },
    ],
    next: ["when", "top", "form"],
  },
  {
    id: "need",
    coming: "alone",
    facts: [
      {
        text: "You need your **acceptance** from the university or school. After that you can apply.",
        source: "toas-furnished",
        heading: "Application for a furnished room",
        sentence: "This application can be submitted [after receiving the acceptance] to the University or an educational institution in Tampere.",
      },
    ],
    next: ["when", "confirm", "form"],
  },
  {
    id: "need",
    coming: "family",
    facts: [
      {
        text: "You need your **confirmed study place**. You can apply only after you have it.",
        source: "toas-regular",
        heading: "Who is Eligible to Apply?",
        sentence: "You can submit an application only [after you have received confirmation of your study place] and accepted for a full-time degree programme.",
      },
    ],
    next: ["when", "top", "form"],
  },
  {
    id: "confirm",
    coming: "alone",
    facts: [
      {
        text: "**Exchange students can.** If you come for a full degree, wait for your acceptance first.",
        source: "toas-furnished",
        heading: "Application for a furnished room",
        sentence: "If you are an exchange student [you can apply even if you have not received the confirmation] from the study place.",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "friend",
    coming: "alone",
    facts: [
      {
        text: "You can ask for it. **You each send your own application** and write the other name in the wishes box.",
        source: "toas-furnished",
        heading: "Take Note!",
        sentence: "If you want to live together with your friend, [both of you need to submit your own application] and write each other’s names on the “wishes” box in the application site.",
      },
    ],
    next: ["when", "wait", "form"],
  },
  {
    id: "stay",
    coming: "alone",
    facts: [
      {
        text: "You can live in a furnished room for **one academic year**.",
        source: "toas-furnished",
        heading: "Take Note!",
        sentence: "You can live in a furnished room only for [one academic year].",
      },
    ],
    next: ["when", "first", "form"],
  },
  {
    id: "stay",
    coming: "family",
    facts: [
      {
        text: "The agreement normally has **no end date**.",
        source: "toas-payments",
        heading: "Tenancy Agreement",
        sentence: "Normally the tenancy agreement is made as an open-ended agreement, [without a specific end date].",
      },
    ],
    next: ["when", "top", "form"],
  },
  {
    id: "late",
    coming: "alone",
    facts: [
      {
        text: "No. The application for **spring 2027 is open now**.",
        source: "toas-furnished",
        heading: "Application period for furnished rooms",
        sentence: "The application period for Spring 2027 is [now open], see the link at the end of this page.",
      },
    ],
    next: ["need", "form", "wait"],
  },
  {
    id: "late",
    coming: "family",
    facts: [
      {
        text: "You can still apply, but **July to September** is the hardest time to get a home.",
        source: "toas-regular",
        heading: "Important information",
        sentence: "During the autumn (mostly July–September), [it can be very difficult to get a room], as there is less availability and newly accepted students are prioritized for shared apartments and family apartments.",
      },
    ],
    next: ["when", "need", "form"],
  },
];
