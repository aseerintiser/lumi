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
    says: /(?<!\p{L})(tampere|toas|hervanta)(?!\p{L})/iu,
    office: { short: "TOAS", name: "Tampere Student Housing Foundation", url: "https://toas.fi/en/" },
  },
  {
    id: "helsinki",
    name: "Helsinki area",
    says: /(?<!\p{L})(helsinki|espoo|vantaa|kauniainen|otaniemi|hoas)(?!\p{L})/iu,
    office: { short: "Hoas", name: "Foundation for Student Housing in the Helsinki Region", url: "https://hoas.fi/en/" },
  },
  {
    id: "turku",
    name: "Turku",
    says: /(?<!\p{L})(turku|åbo|tys)(?!\p{L})/iu,
    office: { short: "TYS", name: "Turku Student Village Foundation", url: "https://www.tys.fi/en" },
  },
  {
    id: "oulu",
    name: "Oulu",
    says: /(?<!\p{L})(oulu|psoas)(?!\p{L})/iu,
    office: { short: "PSOAS", name: "Student Housing Foundation of Northern Finland", url: "https://www.psoas.fi/" },
  },
  {
    id: "jyvaskyla",
    name: "Jyväskylä",
    says: /(?<!\p{L})(jyv[äa]skyl[äa]|koas)(?!\p{L})/iu,
    office: { short: "Koas", name: "Central Finland Student Housing Foundation", url: "https://koas.fi/en/" },
  },
  {
    id: "kuopio",
    name: "Kuopio",
    says: /(?<!\p{L})(kuopio|kuopas)(?!\p{L})/iu,
    office: { short: "Kuopas", name: "Kuopio Student Housing Company", url: "https://www.kuopas.fi" },
  },
  {
    id: "joensuu",
    name: "Joensuu",
    says: /(?<!\p{L})(joensuu|joensuun elli)(?!\p{L})/iu,
    office: { short: "Elli", name: "Student Housing Company Joensuun Elli", url: "https://www.joensuunelli.fi" },
  },
  {
    id: "vaasa",
    name: "Vaasa",
    says: /(?<!\p{L})(vaasa|vasa|voas)(?!\p{L})/iu,
    office: { short: "VOAS", name: "Vaasa Student Housing Foundation", url: "https://www.voas.fi/" },
  },
  {
    id: "lappeenranta",
    name: "Lappeenranta",
    says: /(?<!\p{L})(lappeenranta|loas)(?!\p{L})/iu,
    office: { short: "LOAS", name: "Lappeenranta Student Housing Foundation", url: "https://loas.fi/en" },
  },
  {
    id: "rovaniemi",
    name: "Rovaniemi",
    says: /(?<!\p{L})(rovaniemi|domus arctica)(?!\p{L})/iu,
    office: {
      short: "DAS",
      name: "Domus Arctica Foundation",
      url: "https://lapinamk.fi/en/student-housing-in-rovaniemi/",
    },
  },
  {
    // Lumi reads no housing office here, so it says so and opens the national guide.
    id: "other",
    name: "Another city",
    says: /(?<!\p{L})(lahti|pori|mikkeli|sein[äa]joki|kouvola|kotka|h[äa]meenlinna|rauma|kokkola|kajaani|savonlinna|kemi|tornio|imatra|another city)(?!\p{L})/iu,
    office: { short: "InfoFinland", name: "InfoFinland", url: "https://infofinland.fi/en/housing/student-housing" },
  },
];

export const cityById = (id: string | null | undefined) => cities.find((city) => city.id === id) ?? null;
export const cityIn = (text: string) => cities.find(({ says }) => says.test(text)) ?? null;
