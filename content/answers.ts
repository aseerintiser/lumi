import { cities } from "./cities";
import { isHealth } from "./health";
import { finland } from "./ready/finland";
import { helsinki } from "./ready/helsinki";
import { joensuu } from "./ready/joensuu";
import { jyvaskyla } from "./ready/jyvaskyla";
import { kuopio } from "./ready/kuopio";
import { lappeenranta } from "./ready/lappeenranta";
import { oulu } from "./ready/oulu";
import { rovaniemi } from "./ready/rovaniemi";
import { tampere } from "./ready/tampere";
import { turku } from "./ready/turku";
import { vaasa } from "./ready/vaasa";
import type { Ready, ReadyHere } from "./ready/type";

export type { Coming, Ready } from "./ready/type";

/**
 * The ready answers, written by hand and shown without AI. Each place has its own file in content/ready.
 * **bold** marks the key words, and [brackets] mark the part of the official sentence that proves them.
 * Every night Lumi looks for each sentence on the official page. An answer without its proof is taken away.
 */
const places: Record<string, ReadyHere[]> = { finland, helsinki, joensuu, jyvaskyla, kuopio, lappeenranta, oulu, rovaniemi, tampere, turku, vaasa };

export const answers: Ready[] = Object.entries(places).flatMap(([city, list]) => list.map((answer) => ({ ...answer, city })));

/** True for questions with the same answer in the whole country. */
export const everywhere = (id: string) => finland.some((answer) => answer.id === id);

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
  valid: "How long is my application valid?",
  offer: "How fast must I answer an offer?",
  none: "What if I find no home?",
  form: "Where is the form?",
  bank: "How do I open a bank account?",
  bankno: "Can a bank say no to me?",
  bankid: "Can I get online banking ID?",
  health: "Can I use student healthcare?",
  doctor: "How do I see a doctor?",
  healthfee: "What does student healthcare cost?",
  work: "How much can I work?",
  phone: "How do I get a phone number?",
  insure: "Do I need home insurance?",
  person: "Talk to a person",
  sofar: "What do I know so far?",
  stress: "This is a bit stressful",
  trust: "How do I know this is right?",
  sure: "Are you sure?",
  data: "What happens to my data?",
  who: "Who are you?",
  poor: "What if I cannot pay the deposit yet?",
  help: "Can you help me with the form?",
  thanks: "Thank you",
};

/** The list "What do I know so far?" follows this order. */
export const topics: [id: string, label: string][] = [
  ["room", "What you can apply for"],
  ["when", "When to apply"],
  ["wait", "Waiting time"],
  ["first", "What you pay first"],
  ["top", "Monthly fee on top of rent"],
];

/** Which ready question a short typed message means. Longer messages go to the AI. */
const MEANS: [RegExp, string][] = [
  // About Lumi itself. An AI must not guess these, so they are written by hand.
  [/\b(my data|my privacy|privacy)\b|\b(do you|does lumi) (save|store|keep)\b|\bdo you remember (me|everything|this chat|my messages)\b/i, "data"],
  [/\bare you (an? )?(ai|robot|human|real|person|bot)\b|\bwho (are|made|built) you\b|\bwhat are you\b/i, "who"],
  [/\bare you sure\b|\bsays who\b/i, "sure"],
  [/\b(can|should|do) i trust\b|\bhow (do|can) i (know|trust)\b|\bis (this|that|it) (really )?(right|true|correct)\b/i, "trust"],
  [/\b(no money|(cannot|can(no|'|’)?t) (pay|afford))\b/i, "poor"],
  [/\bhelp me (with|fill|apply|send|write)\b|\bapply for me\b/i, "help"],
  [/^(ok(ay)?[, ]+)?(thanks?|thank you|thx)\b.{0,20}$/i, "thanks"],
  [/\b(talk|speak|write) (to|with) (a |some)?(person|human|someone|somebody)\b|\b(your|office|toas|their|the) (phone )?number\b|\bcontact\b/i, "person"],
  [/\b(so far|summary|overview)\b/i, "sofar"],
  [/\btoo late\b|\bstill (open|apply|possible)\b/i, "late"],
  // The most common questions. They work without AI, also when the free messages of the day are used up.
  [/^(how (much|big|high) (is|are) (the |my |a )?|what is the |how much )deposit( for (a|the|my) (room|home|apartment))?\W*$/i, "first"],
  [/^(what|how much)( money)? (do|must|should|will|would) i (have to |need to )?pay (first|up ?front|in advance|at the (start|beginning)|(before|when) (i (move|am moving)( in)?|moving( in)?|i (get|pick up|collect) (the|my) keys?))\W*$/i, "first"],
  [/^when (should|can|do|must|could) i apply( for (a|the|my) (room|home|apartment|student home|student housing))?\W*$/i, "when"],
  [/\bfacility (usage )?fee|\b(on top of|besides) (the )?rent\b/i, "top"],
  [/\b(credit |debit |bank )?card\b|\bcash\b/i, "card"],
  [/\b(pay|payment)\b.*\bnow\b|\bnow\b.*\bpay\b/i, "now"],
  [/\bwhere\b.*\b(form|application|apply)\b|\b(form|link)\b.*\bwhere\b|^(the )?(link|form)( please)?\W*$/i, "form"],
  [/\b(application|it)\b.*\b(valid|expire\w*)\b/i, "valid"],
  [/\b(open|get|need|have|create)\b.*\bbank account\b/i, "bank"],
  [/\bbank\b.*\b(refus\w+|reject\w*|say no|said no)\b|\b(refus\w+|reject\w*)\b.*\bbank\b/i, "bankno"],
  [/\b(online bank\w*|bank id|banking id|strong identification)\b/i, "bankid"],
  [/\b(how (much|many hours)|hours)\b.*\bwork\b|\bwork\b.*\bhours\b/i, "work"],
  [/\b(sim card|phone (number|subscription)|pre-?paid)\b/i, "phone"],
  [/\bhome insurance\b/i, "insure"],
  [/\b(yths|fshs|student health\w*)\b.*\b(use|exchange|allowed|can i)\b|\b(use|can i|allowed)\b.*\b(yths|fshs|student health\w*)\b/i, "health"],
  [/\bhealth\s?care fee\b|\b(yths|fshs|student health\w*|doctor)\b.*\b(cost|pay|free|price)\b|\b(cost|pay|free|price)\b.*\b(yths|fshs|student health\w*|doctor)\b/i, "healthfee"],
  [/\bbedding\b|\b(pillow|blanket|duvet|sheets)\b/i, "bed"],
];

const letters = (text: string) => text.toLowerCase().replace(/\W/g, "");

export function meansReady(typed: string) {
  // "How do I get a room in Oulu?" is the same question, with the city already told.
  const said = typed.replace(/,?\s*\b(as|if i am|i am|for)?\s*(an )?exchange students?\b,?/i, (part) => (/^\s*(as|if|i am|for)/i.test(part) ? "" : part));
  const text = cities.reduce((rest, { says }) => rest.replace(new RegExp(`\\b(in|to|for|at)\\s+${says.source}`, "iu"), ""), said);
  if (text.split(/\s+/).length > 12) return isHealth(text) ? "doctor" : null;
  const same = Object.entries(questions).find(([, question]) => letters(question) === letters(text));
  return same?.[0] ?? MEANS.find(([words]) => words.test(text))?.[1] ?? (isHealth(text) ? "doctor" : null);
}
