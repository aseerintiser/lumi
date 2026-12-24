import { cities } from "./cities";
/**
 * The ready answers, written by hand and shown without AI.
 * **bold** marks the key words, and [brackets] mark the part of the official sentence that proves them.
 * Every night Lumi looks for each sentence on the official page. An answer without its proof is taken away.
 */
export type Coming = "alone" | "family";

export type Ready = {
  id: string;
  city: string;
  coming: Coming | "anyone";
  text: string;
  source: string;
  heading: string;
  sentence: string;
  /** A second page that gives another amount. Lumi shows both and does not choose. */
  other?: { source: string; heading: string; sentence: string };
  /** One short line for the list "What do I know so far?". */
  note?: string;
  next: string[];
};

export const questions: Record<string, string> = {
  room: "How do I get a room?",
  when: "When should I apply?",
  late: "Is it too late to apply?",
  need: "What do I need before I apply?",
  confirm: "Can I apply without a confirmation?",
  wait: "How long will I wait?",
  first: "What do I pay first?",
  now: "Do I have to pay now?",
  top: "What do I pay on top of rent?",
  cost: "What will I pay each month?",
  rent: "How much is the rent?",
  card: "Can I pay by card?",
  bed: "Do I need my own bedding?",
  friend: "Can I live with my friend?",
  stay: "How long can I stay?",
  form: "Where is the form?",
  person: "Talk to a person",
  sofar: "What do I know so far?",
  stress: "This is a bit stressful",
};

/** The list "What do I know so far?" follows this order. */
export const topics: [id: string, label: string][] = [
  ["room", "Which application"],
  ["when", "When to apply"],
  ["wait", "Waiting time"],
  ["first", "What you pay first"],
  ["top", "Monthly fee on top of rent"],
];

const furnished = "toas-furnished";
const regular = "toas-regular";
const payments = "toas-payments";

const tampere: Omit<Ready, "city">[] = [
  {
    id: "room",
    coming: "alone",
    text: "You can apply for a **furnished room**. You get a bed, a desk, a chair and a bookshelf.",
    source: furnished,
    heading: "A furnished room",
    sentence: "A furnished room means that the bedroom has [a bed with a mattress, a desk, a chair and a bookshelf].",
    note: "Furnished room application",
    next: ["when", "bed", "first"],
  },
  {
    id: "room",
    coming: "family",
    text: "The furnished rooms are for one person, so you need the **regular application**.",
    source: furnished,
    heading: "Take Note!",
    sentence: "This application is only for single rooms that have furniture, [no family apartments] are offered with this application.",
    note: "Regular application, family apartment",
    next: ["when", "top", "need"],
  },
  {
    id: "when",
    coming: "alone",
    text: "Send your application **one or two months before** you arrive.",
    source: furnished,
    heading: "Take Note!",
    sentence: "You can fill in the application [1-2 months before] your arrival.",
    note: "1-2 months before you arrive",
    next: ["need", "wait", "first"],
  },
  {
    id: "when",
    coming: "family",
    text: "Do not send it too early. **One month before** you need the home is the earliest.",
    source: regular,
    heading: "Who is Eligible to Apply?",
    sentence: "Submit your application at the earliest [one month before] you need the accommodation.",
    note: "At the earliest 1 month before you need the home",
    next: ["need", "top", "form"],
  },
  {
    id: "wait",
    coming: "alone",
    text: "If TOAS has a room for you, the offer comes by email about **3 to 6 weeks** after you apply.",
    source: furnished,
    heading: "Receiving and Accepting an Apartment Offer",
    sentence:
      "A possible apartment offer will be sent via email based on the current availability, your place of study and your possible wishes approximately [within 3-6 weeks] after applying.",
    note: "About 3-6 weeks after you apply",
    next: ["first", "top", "form"],
  },
  {
    id: "first",
    coming: "alone",
    text: "You pay a deposit of **300 euros**. Your offer tells you the last day to pay it.",
    source: furnished,
    heading: "Receiving and Accepting an Apartment Offer",
    sentence: "You will need to pay the required deposit payment [€300] by the given deadline.",
    note: "€300 deposit",
    next: ["card", "top", "wait"],
  },
  {
    id: "now",
    coming: "alone",
    text: "**Not yet.** TOAS sends the payment details with the offer.",
    source: furnished,
    heading: "Paying the Deposit",
    sentence: "The deposit payment details will be given [in the offer email].",
    next: ["first", "wait", "form"],
  },
  {
    id: "top",
    coming: "alone",
    text: "TOAS gives **two different amounts** for a furnished room. I will not choose one for you. Ask TOAS before you sign.",
    source: furnished,
    heading: "Rental Payments",
    sentence:
      "Rent = basic rent informed on the web site + facility usage fee (includes the use of electricity), facility usage fee in furnished rooms is [23€/month].",
    other: {
      source: payments,
      heading: "Facility Usage Fees",
      sentence: "single person facility usage fee (furnished room, International Application) [45 €/month]",
    },
    next: ["first", "cost", "person"],
  },
  {
    id: "top",
    coming: "family",
    text: "You pay a facility usage fee of **35 euros a month** for an unfurnished family home.",
    source: payments,
    heading: "Facility Usage Fees",
    sentence: "family apartment or two people in a studio facility usage fee [35 €/month]",
    note: "€35 a month",
    next: ["when", "need", "form"],
  },
  {
    id: "cost",
    coming: "anyone",
    text: "Each month you pay the **rent and a facility usage fee** together.",
    source: payments,
    heading: "Rental Payments",
    sentence: "The [basic rent and facility usage fee] together comprise the total monthly rent.",
    next: ["top", "first", "person"],
  },
  {
    id: "card",
    coming: "anyone",
    text: "TOAS takes only **direct bank transfers**.",
    source: furnished,
    heading: "Take Note!",
    sentence: "TOAS accepts only [direct bank transfers].",
    next: ["first", "top", "form"],
  },
  {
    id: "bed",
    coming: "alone",
    text: "Yes. Bring or buy a **duvet, a pillow, sheets and towels**. Only the rooms in Pinja have duvets and pillows.",
    source: furnished,
    heading: "A furnished room",
    sentence:
      "The rooms [do not have duvets, pillows, sheets or towels] (Exception: in Pinja the rooms have duvets and pillows).",
    next: ["when", "first", "wait"],
  },
  {
    id: "bed",
    coming: "family",
    text: "Yes. Homes from the regular application come **without furniture**. Only the shared apartments in Mikontalo are different.",
    source: regular,
    heading: "Important information",
    sentence: "With this application, all apartments are [unfurnished], except for shared apartments in Mikontalo.",
    next: ["when", "top", "form"],
  },
  {
    id: "need",
    coming: "alone",
    text: "You need your **acceptance** from the university or school. After that you can apply.",
    source: furnished,
    heading: "Application for a furnished room",
    sentence:
      "This application can be submitted [after receiving the acceptance] to the University or an educational institution in Tampere.",
    next: ["when", "confirm", "form"],
  },
  {
    id: "need",
    coming: "family",
    text: "You need your **confirmed study place**. You can apply only after you have it.",
    source: regular,
    heading: "Who is Eligible to Apply?",
    sentence:
      "You can submit an application only [after you have received confirmation of your study place] and accepted for a full-time degree programme.",
    next: ["when", "top", "form"],
  },
  {
    id: "confirm",
    coming: "alone",
    text: "**Exchange students can.** If you come for a full degree, wait for your acceptance first.",
    source: furnished,
    heading: "Application for a furnished room",
    sentence:
      "If you are an exchange student [you can apply even if you have not received the confirmation] from the study place.",
    next: ["when", "form", "wait"],
  },
  {
    id: "friend",
    coming: "alone",
    text: "You can ask for it. **You each send your own application** and write the other name in the wishes box.",
    source: furnished,
    heading: "Take Note!",
    sentence:
      "If you want to live together with your friend, [both of you need to submit your own application] and write each other’s names on the “wishes” box in the application site.",
    next: ["when", "wait", "form"],
  },
  {
    id: "stay",
    coming: "alone",
    text: "You can live in a furnished room for **one academic year**.",
    source: furnished,
    heading: "Take Note!",
    sentence: "You can live in a furnished room only for [one academic year].",
    next: ["when", "first", "form"],
  },
  {
    id: "stay",
    coming: "family",
    text: "The agreement normally has **no end date**.",
    source: payments,
    heading: "Tenancy Agreement",
    sentence: "Normally the tenancy agreement is made as an open-ended agreement, [without a specific end date].",
    next: ["when", "top", "form"],
  },
  {
    id: "late",
    coming: "alone",
    text: "No. The application for **spring 2027 is open now**.",
    source: furnished,
    heading: "Application period for furnished rooms",
    sentence: "The application period for Spring 2027 is [now open], see the link at the end of this page.",
    next: ["need", "form", "wait"],
  },
  {
    id: "late",
    coming: "family",
    text: "You can still apply, but **July to September** is the hardest time to get a home.",
    source: regular,
    heading: "Important information",
    sentence:
      "During the autumn (mostly July–September), [it can be very difficult to get a room], as there is less availability and newly accepted students are prioritized for shared apartments and family apartments.",
    next: ["when", "need", "form"],
  },
];

export const answers: Ready[] = tampere.map((answer) => ({ ...answer, city: "tampere" }));

/** Forms and contacts, read on the official pages on 24 December 2026. */
export const contacts: Record<string, { phone: string; tel: string; phoneHours: string; email: string; address: string; addressHours: string; page: string; form: Record<Coming, string> }> = {
  tampere: {
    phone: "0800 95560",
    tel: "080095560",
    phoneHours: "Free call, weekdays 10:00 to 15:30",
    email: "toasoffice@toas.fi",
    address: "Uimalankatu 1 D",
    addressHours: "Office, weekdays 12:00 to 15:30",
    page: "https://toas.fi/en/contact_us/",
    form: {
      alone: "https://hakemus.tampuuri.fi/toas/?hakemustyyppi=15",
      family: "https://hakemus.tampuuri.fi/toas/",
    },
  },
};

/** Which ready question a short typed message means. Longer messages go to the AI. */
const MEANS: [RegExp, string][] = [
  [/\b(talk|speak|write) (to|with) (a |some)?(person|human|someone|somebody)\b|\b(phone number|contact)\b/i, "person"],
  [/\b(so far|summary|overview)\b/i, "sofar"],
  [/\btoo late\b|\bstill (open|apply|possible)\b/i, "late"],
  [/\bfacility (usage )?fee|\b(on top of|besides) (the )?rent\b/i, "top"],
  [/\b(credit |debit |bank )?card\b|\bcash\b/i, "card"],
  [/\b(pay|payment)\b.*\bnow\b|\bnow\b.*\bpay\b/i, "now"],
  [/\bwhere\b.*\b(form|application|apply)\b|\b(form|link)\b.*\bwhere\b|^(the )?(link|form)( please)?\W*$/i, "form"],
  [/\bbedding\b|\b(pillow|blanket|duvet|sheets)\b/i, "bed"],
];

const letters = (text: string) => text.toLowerCase().replace(/\W/g, "");

export function meansReady(typed: string) {
  // "How do I get a room in Oulu?" is the same question, with the city already told.
  const text = cities.reduce((rest, { says }) => rest.replace(new RegExp(`\\b(in|to|for|at)\\s+${says.source}`, "i"), ""), typed);
  if (text.split(/\s+/).length > 12) return null;
  const same = Object.entries(questions).find(([, question]) => letters(question) === letters(text));
  return same?.[0] ?? MEANS.find(([words]) => words.test(text))?.[1] ?? null;
}
