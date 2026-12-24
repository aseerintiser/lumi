import type { ReadyHere } from "./type";

export const vaasa: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "You can apply if you **study for a degree** in the Vaasa area.",
        source: "voas-faq",
        heading: "Applying for housing and moving in",
        sentence: "You can apply for student housing if you are [studying for a degree] in a school in Vaasa area.",
      },
      {
        text: "Exchange students share a **furnished apartment**, two or three students together.",
        source: "voas-exchange",
        heading: "Information for Exchange Students",
        sentence: "The exchange students’ apartments are shared between 2-3 students, and [basic furniture is included] in all rooms.",
      },
    ],
    note: "Student home, or a furnished exchange room",
    next: ["when", "first", "bed"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "You can apply **all year**.",
        source: "voas-faq",
        heading: "Applying for housing and moving in",
        sentence: "We accept housing applications [throughout the year].",
      },
      {
        text: "Exchange students should apply **as soon as they can**.",
        source: "voas-exchange",
        heading: "Applying, availability and apartment assignment",
        sentence: "We encourage you to send an application [as soon as possible].",
      },
    ],
    note: "All year, as early as you can",
    next: ["need", "wait", "form"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "If your studies have not started, add a copy of your **admission letter**.",
        source: "voas-apply",
        heading: "Housing application",
        sentence: "If your studies haven’t begun yet, you can attach a [copy of an admission letter].",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "If there is a home, the offer comes about **a month or two before** the agreement starts.",
        source: "voas-faq",
        heading: "Applying for housing and moving in",
        sentence: "An offer can be made approximately [a month or two before] the tenancy agreement would start, given that we have available apartments to offer.",
      },
      {
        text: "VOAS **cannot promise** a home to every exchange student.",
        source: "voas-exchange",
        heading: "Information for Exchange Students",
        sentence: "Due to high demand for apartments, especially during the autumn semester, we [can’t guarantee housing] for all exchange students.",
      },
    ],
    note: "About 1-2 months before the start",
    next: ["valid", "first", "need"],
  },
  {
    id: "valid",
    coming: "anyone",
    facts: [
      {
        text: "It is valid for **three months**.",
        source: "voas-faq",
        heading: "Applying for housing and moving in",
        sentence: "The application is valid for [three (3) months] from the submission date.",
      },
      {
        text: "If you still need a home then, **ask VOAS by email** to renew it.",
        source: "voas-faq",
        heading: "Applying for housing and moving in",
        sentence: "If you wish to keep your application active in the system after the three months, please [contact us by email] to request a renewal of the application.",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "You pay a security fee of **200 euros**. When you pay it, you say yes to the home.",
        source: "voas-fee",
        heading: "Security fee",
        sentence: "VOAS apartment offers are always accepted by paying a security fee of [€200].",
      },
    ],
    note: "€200 security fee",
    next: ["card", "now", "top"],
  },
  {
    id: "now",
    coming: "anyone",
    facts: [
      {
        text: "**Not yet.** You pay when you have an offer and want the home.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "When you have received an offer for a room, you can accept it [by paying the security fee] according to the instructions.",
      },
    ],
    next: ["first", "card", "wait"],
  },
  {
    id: "card",
    coming: "anyone",
    facts: [
      {
        text: "**No.** Only a direct bank transfer works. It can come from another country.",
        source: "voas-fee",
        heading: "How can the security fee be paid?",
        sentence: "The security fee can only be paid with a [direct bank transfer].",
      },
    ],
    next: ["first", "top", "wait"],
  },
  {
    id: "top",
    coming: "anyone",
    facts: [
      {
        text: "In most houses you pay a **water fee of 30 euros** a month.",
        source: "voas-faq",
        heading: "Moving in and living in a VOAS apartment",
        sentence: "In most of our properties, tenants pay a fixed water fee of [€30 per month] per person.",
      },
      {
        text: "A furnished room costs **10 to 12 euros** more a month.",
        source: "voas-faq",
        heading: "Moving in and living in a VOAS apartment",
        sentence: "The furniture fee for these rooms is [10–12 €] per month.",
      },
    ],
    note: "€30 a month for water in most houses",
    next: ["cost", "first", "card"],
  },
  {
    id: "cost",
    coming: "anyone",
    facts: [
      {
        text: "In the exchange homes, the rent includes **electricity**.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "[Electricity is included] in the rent.",
      },
      {
        text: "It includes internet too, but you **need a router**.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "Internet connection is included, but please note that you [need a router] to access it.",
      },
      {
        text: "You pay on the **6th** of each month, even if you arrive later.",
        source: "voas-exchange",
        heading: "Rent payments",
        sentence: "The due date for paying the rent is always the [6th of each month] and it cannot be postponed – even if you arrive in Finland later.",
      },
    ],
    next: ["top", "first", "bed"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "Yes. There are **no pillows, blankets or curtains** in the exchange homes.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "There are [no curtains, pillows, blankets] or other similar textiles in the apartment.",
      },
    ],
    next: ["when", "first", "wait"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "**Yes.** You each send your own application and write the other name in it.",
        source: "voas-apply",
        heading: "Housing application",
        sentence: "When applying for a shared apartment with a friend, you both need to fill out [separate, individual applications] and mention the friend’s name in the “More information” field.",
      },
    ],
    next: ["when", "wait", "form"],
  },
  {
    id: "stay",
    coming: "anyone",
    facts: [
      {
        text: "Exchange students get an agreement for **the whole semester**.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "The fixed-term tenancy agreement covers, by default, [the entire semester]:",
      },
      {
        text: "You **cannot end it early**.",
        source: "voas-exchange",
        heading: "Tenancy agreement and apartment",
        sentence: "Please note that the agreement [cannot be terminated in the middle] of the agreement period.",
      },
    ],
    next: ["cost", "first", "form"],
  },
];
