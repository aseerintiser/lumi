import type { ReadyHere } from "./type";

export const helsinki: ReadyHere[] = [
  {
    id: "room",
    coming: "anyone",
    facts: [
      {
        text: "You can apply as a **full-time degree student**. Hoas also has a rule about student financial aid. If you are not from Finland, ask Hoas what it means for you.",
        source: "hoas-apply",
        heading: "1. Apply as soon as you have been admitted to a school",
        sentence: "You can apply for a Hoas apartment, if you are a [full time degree student], you are entitled to student financial aid and your school is in the capital area or surrounding municipalities.",
      },
      {
        text: "**Exchange students** have their own furnished homes, if their school works with Hoas.",
        source: "hoas-exchange",
        heading: "1. Who can apply?",
        sentence: "You are eligible to apply if you are attending [one of our co-operating schools] in Helsinki, Espoo, or Vantaa.",
      },
    ],
    note: "Student home, or a furnished exchange home",
    next: ["when", "first", "person"],
  },
  {
    id: "when",
    coming: "anyone",
    facts: [
      {
        text: "Degree students can apply **as soon as they have a study place**.",
        source: "hoas-apply",
        heading: "When and how can I apply for a Hoas apartment?",
        sentence: "You can submit an application [as soon as you have been admitted] to a school.",
      },
      {
        text: "Exchange students wait for the first day: **1 April** for autumn and **1 October** for spring.",
        source: "hoas-exchange",
        heading: "3. Submit an application",
        sentence: "Submit the application when our application period starts: [for autumn 1st of April and for spring 1st of October], 12 at noon.",
      },
    ],
    note: "With a study place. Exchange: 1 April or 1 October",
    next: ["wait", "need", "form"],
  },
  {
    id: "wait",
    coming: "anyone",
    facts: [
      {
        text: "It can take **days or a few months**. It depends on what you choose in the application.",
        source: "hoas-apply",
        heading: "4. We try to find an apartment that matches your criteria",
        sentence: "The waiting time varies from [days to a few months] depending on the choices you made on the housing application.",
      },
      {
        text: "Rooms in shared apartments come **much faster**.",
        source: "hoas-apply",
        heading: "4. We try to find an apartment that matches your criteria",
        sentence: "Rooms in a shared apartments become available [significantly faster] than other types of housing.",
      },
    ],
    note: "Days to a few months",
    next: ["valid", "first", "offer"],
  },
  {
    id: "offer",
    coming: "anyone",
    facts: [
      {
        text: "The offer comes by email. Accept it **before the date in the offer**.",
        source: "hoas-exchange",
        heading: "5. Housing offer",
        sentence: "You will receive your housing offer by email, read the offer carefully and accept it in the applicant online service [by the given due date].",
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
        source: "hoas-apply",
        heading: "3. Keep your application up to date",
        sentence: "Your application is valid for [three (3) months] from the date of submission.",
      },
      {
        text: "Update it **once a month** if you are looking actively.",
        source: "hoas-apply",
        heading: "3. Keep your application up to date",
        sentence: "If you are looking for an apartment actively, we recommend that you update your application at least [once a month].",
      },
    ],
    next: ["wait", "when", "form"],
  },
  {
    id: "first",
    coming: "anyone",
    facts: [
      {
        text: "Most people pay **no deposit** at Hoas.",
        source: "hoas-deposit",
        heading: "Deposit",
        sentence: "Hoas apartment deposit is [0 euros].",
      },
      {
        text: "Exchange students pay a deposit. It is **260 euros** in a shared apartment and 500 euros in other homes.",
        source: "hoas-deposit",
        heading: "Exceptions",
        sentence: "We require deposit if: You have payment defaults You rent an exchange student apartment The amount of security deposit is: [260 euros in shared apartment 500 euros in other apartment types]",
      },
    ],
    note: "No deposit. Exchange: €260 or €500",
    next: ["card", "now", "offer"],
  },
  {
    id: "now",
    coming: "anyone",
    facts: [
      {
        text: "**Not yet.** You pay the deposit when you have an offer. The payment details are in that email.",
        source: "hoas-deposit",
        heading: "How to pay the deposit",
        sentence: "You can find the payment information [on the housing offer email].",
      },
    ],
    next: ["first", "card", "wait"],
  },
  {
    id: "card",
    coming: "anyone",
    facts: [
      {
        text: "**International students can.** You have to register for it first.",
        source: "hoas-deposit",
        heading: "How to pay the deposit",
        sentence: "International students can also pay the deposit with [debit or credit card].",
      },
      {
        text: "Register **before** you need to pay.",
        source: "hoas-deposit",
        heading: "How to pay the deposit",
        sentence: "Using debit or credit card to pay the deposit requires [registration beforehand].",
      },
    ],
    next: ["first", "offer", "form"],
  },
  {
    id: "bed",
    coming: "anyone",
    facts: [
      {
        text: "The furnished exchange rooms have a **duvet, a pillow and bed linen**.",
        source: "hoas-furniture",
        heading: "What’s included in your roomShowClose",
        sentence: "[Duvet and pillow Bed linen (bed sheet, duvet cover, pillow case)]",
      },
      {
        text: "Bring your own **towels**.",
        source: "hoas-furniture",
        heading: "What do I need to bring or buy?ShowClose",
        sentence: "You will need to bring [your own towels].",
      },
    ],
    next: ["when", "first", "wait"],
  },
  {
    id: "need",
    coming: "anyone",
    facts: [
      {
        text: "You need a study place. Hoas writes to you if it needs your **study certificate**.",
        source: "hoas-apply",
        heading: "When and how can I apply for a Hoas apartment?",
        sentence: "We will contact you if we need [study certificates] from you in order to process your application.",
      },
    ],
    next: ["when", "form", "wait"],
  },
  {
    id: "friend",
    coming: "anyone",
    facts: [
      {
        text: "**Yes.** You can apply together with a friend or a partner.",
        source: "hoas-apply",
        heading: "2. Fill in the application",
        sentence: "You can apply for an apartment either alone or [together with a partner or a friend].",
      },
    ],
    next: ["when", "wait", "form"],
  },
];
