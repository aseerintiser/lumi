/** Where to look when a question is not about housing. Lumi does not read these pages, it only opens the right door. */
export type Place = { about: string; name: string; url: string; asked: RegExp };

export const places: Place[] = [
  {
    about: "residence permits",
    name: "Finnish Immigration Service",
    url: "https://migri.fi/en/home",
    asked: /\b(visa|migri|enter ?finland|(residence|student|work) permit|permit|work(ing)? \d+ hours|hours a week)\b/i,
  },
  {
    about: "banking",
    name: "InfoFinland",
    url: "https://www.infofinland.fi/en",
    asked: /\b(bank account|bank id|online banking|open an? (bank )?account|banks?)\b(?! transfer)/i,
  },
  {
    about: "student healthcare",
    name: "Finnish Student Health Service",
    url: "https://www.yths.fi/en/frontpage/",
    asked: /\b(yths|fshs|doctor|dentist|nurse|health ?care|health insurance|sick|medicine|vaccin\w+|psychologist)\b/i,
  },
  {
    about: "tax",
    name: "Finnish Tax Administration",
    url: "https://www.vero.fi/en/",
    asked: /\b(tax(es)?|tax card|vero)\b/i,
  },
  {
    about: "registration and the personal identity code",
    name: "Digital and Population Data Services Agency",
    url: "https://dvv.fi/en/",
    asked: /\b(dvv|identity code|personal id|henkilötunnus|home municipality|register my address)\b/i,
  },
];

export const placeFor = (text: string) => places.find(({ asked }) => asked.test(text)) ?? null;
