import type { ReadyHere } from "./type";

export const finland: ReadyHere[] = [
  {
    id: "bank",
    coming: "anyone",
    facts: [
      {
        text: "Take your **passport** to a bank. Another official identity card can work too.",
        source: "info-everyday",
        heading: "Bank account",
        sentence: "When opening a bank account, you need a [passport], identity card for foreign citizens or some other official identity card.",
      },
      {
        text: "A driving licence is **not enough**.",
        source: "info-everyday",
        heading: "Bank account",
        sentence: "You [cannot prove your identity] with a driving licence.",
      },
    ],
    next: ["bankno", "bankid", "phone"],
  },
  {
    id: "bankno",
    coming: "anyone",
    facts: [
      {
        text: "Only for a legal reason. Banks have to serve everyone who **lives legally in an EEA country**, and Finland is one.",
        source: "fin-bank",
        heading: "Can a bank refuse to open a basic payment account for me?",
        sentence: "Banks must provide a basic payment account service on an equal and non-discriminatory basis to all retail customers who are [legally resident in an EEA country].",
      },
      {
        text: "If the bank says no, it must give you the **reason in writing**.",
        source: "fin-bank",
        heading: "Can a bank refuse to open a basic payment account for me?",
        sentence: "If a deposit bank refuses to open a basic payment account for a retail customer or to provide payment services relating to such an account, it must inform the customer of the [specific reason for the refusal without delay, in writing] and free of charge.",
      },
    ],
    next: ["bank", "bankid", "person"],
  },
  {
    id: "bankid",
    coming: "anyone",
    facts: [
      {
        text: "You need a **Finnish personal identity code** for it, and you must be in the population register.",
        source: "fin-bank",
        heading: "Can a bank refuse to provide online banking ID?",
        sentence: "The bank can only refuse an electronic identification service if the customer [does not have a personal identity code] or if he or she has not been entered in the population register.",
      },
      {
        text: "Without these, the bank gives you **a simpler way** to use your account.",
        source: "fin-bank",
        heading: "Can a bank refuse to provide online banking ID?",
        sentence: "In such cases, the bank must offer [a more limited electronic identification method] applicable only for using a payment account with basic features and related services.",
      },
    ],
    next: ["bank", "bankno", "phone"],
  },
  {
    id: "doctor",
    coming: "anyone",
    facts: [
      {
        text: "Write to YTHS, the student health service, in the **YTHSDigi chat**.",
        source: "yths-contact",
        heading: "Chat service",
        sentence: "The easiest way to contact the assessment of need for care is via the [chat in the YTHSDigi service].",
      },
      {
        text: "In the evening, at night or at the weekend, call the Medical Helpline **116 117** first.",
        source: "yths-contact",
        heading: "Before you contact us",
        sentence: "Before visiting an emergency clinic, call the national Medical Helpline at [116 117].",
      },
    ],
    next: ["health", "healthfee"],
  },
  {
    id: "health",
    coming: "anyone",
    facts: [
      {
        text: "It is for students who take their **Bachelor’s or Master’s degree** here and are registered as present.",
        source: "yths-who",
        heading: "The right to use FSHS services",
        sentence: "You can use FSHS services if you are [studying for a Bachelor’s or Master’s degree] and you have registered as present for the current semester at your institution of higher education.",
      },
      {
        text: "**Exchange students cannot use it**, if they do not take their degree in Finland.",
        source: "yths-who",
        heading: "Those not entitled to use FSHS services:",
        sentence: "[International exchange students] not completing a degree in Finland",
      },
    ],
    next: ["doctor", "healthfee"],
  },
  {
    id: "healthfee",
    coming: "anyone",
    facts: [
      {
        text: "You pay a healthcare fee to **Kela** each semester. Nobody sends you a bill, so you have to remember it.",
        source: "yths-fees",
        heading: "Charges and invoicing",
        sentence: "Please remember that you must pay the health care fee to Kela [for each semester unprompted].",
      },
      {
        text: "If you miss an appointment, it costs **56.70 euros**.",
        source: "yths-fees",
        heading: "Charge for an unattended appointment",
        sentence: "Currently, the fee for an unattended appointment is [EUR 56.70].",
      },
    ],
    next: ["doctor", "health"],
  },
  {
    id: "work",
    coming: "anyone",
    facts: [
      {
        text: "With a residence permit for studies, you can work **30 hours a week on average**.",
        source: "info-students",
        heading: "Working",
        sentence: "You can work part-time for up to an average of [30 hours a week].",
      },
      {
        text: "Citizens of EU, EEA and Nordic countries and Switzerland have **no limit**.",
        source: "info-students",
        heading: "Working",
        sentence: "If you are a citizen of an EU or EEA country, Switzerland or Nordic country, you have the right to work [without limitations] during your studentship without needing a permit.",
      },
    ],
    next: ["bank", "phone", "insure"],
  },
  {
    id: "phone",
    coming: "anyone",
    facts: [
      {
        text: "The easy start is a **pre-paid** phone card.",
        source: "info-everyday",
        heading: "Telephone",
        sentence: "You can also buy a [pre-paid subscription].",
      },
      {
        text: "You need **no Finnish identity code and no address** for it.",
        source: "info-everyday",
        heading: "Telephone",
        sentence: "In this case, you [don't need a Finnish personal identity code] or an address in Finland.",
      },
    ],
    next: ["bank", "bankid", "work"],
  },
  {
    id: "insure",
    coming: "anyone",
    facts: [
      {
        text: "Usually **yes**. Many landlords ask for it.",
        source: "info-everyday",
        heading: "Insurance",
        sentence: "Landlords [usually require home insurance] in rental homes.",
      },
    ],
    next: ["bank", "phone", "work"],
  },
];
