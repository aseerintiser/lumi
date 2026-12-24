/** Student cities, and the office that rents homes to students there. */
export type City = {
  id: string;
  name: string;
  /** Names people use for the city or its office. */
  says: RegExp;
  office: { short: string; name: string; url: string };
};

export const cities: City[] = [
  {
    id: "tampere",
    name: "Tampere",
    says: /\b(tampere|toas|hervanta)\b/i,
    office: { short: "TOAS", name: "Tampere Student Housing Foundation", url: "https://toas.fi/en/" },
  },
  {
    id: "helsinki",
    name: "Helsinki area",
    says: /\b(helsinki|espoo|vantaa|kauniainen|otaniemi|hoas)\b/i,
    office: { short: "HOAS", name: "Foundation for Student Housing in the Helsinki Region", url: "https://hoas.fi/en/" },
  },
  {
    id: "turku",
    name: "Turku",
    says: /\b(turku|åbo|tys)\b/i,
    office: { short: "TYS", name: "Turku Student Village Foundation", url: "https://www.tys.fi/en" },
  },
  {
    id: "oulu",
    name: "Oulu",
    says: /\b(oulu|psoas)\b/i,
    office: { short: "PSOAS", name: "Student Housing Foundation of Northern Finland", url: "https://www.psoas.fi/" },
  },
  {
    id: "jyvaskyla",
    name: "Jyväskylä",
    says: /\b(jyv[äa]skyl[äa]|koas)\b/i,
    office: { short: "KOAS", name: "Central Finland Student Housing Foundation", url: "https://koas.fi/en/" },
  },
  {
    id: "kuopio",
    name: "Kuopio",
    says: /\b(kuopio|kuopas)\b/i,
    office: { short: "Kuopas", name: "Kuopio Student Housing Company", url: "https://www.kuopas.fi" },
  },
  {
    id: "joensuu",
    name: "Joensuu",
    says: /\b(joensuu|joensuun elli)\b/i,
    office: { short: "Elli", name: "Student Housing Company Joensuun Elli", url: "https://www.joensuunelli.fi" },
  },
  {
    id: "vaasa",
    name: "Vaasa",
    says: /\b(vaasa|vasa|voas)\b/i,
    office: { short: "VOAS", name: "Vaasa Student Housing Foundation", url: "https://www.voas.fi/" },
  },
  {
    id: "lappeenranta",
    name: "Lappeenranta",
    says: /\b(lappeenranta|loas)\b/i,
    office: { short: "LOAS", name: "Lappeenranta Student Housing Foundation", url: "https://loas.fi/en" },
  },
  {
    id: "rovaniemi",
    name: "Rovaniemi",
    says: /\b(rovaniemi|domus arctica)\b/i,
    office: {
      short: "DAS",
      name: "Domus Arctica Foundation",
      url: "https://lapinamk.fi/en/student-housing-in-rovaniemi/",
    },
  },
];

export const cityById = (id: string | null | undefined) => cities.find((city) => city.id === id) ?? null;
export const cityIn = (text: string) => cities.find(({ says }) => says.test(text)) ?? null;
