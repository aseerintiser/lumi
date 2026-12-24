/**
 * The official pages Lumi may use, with one sentence we expect to find on each.
 * If a sentence disappears, the page has changed and a person must look at it.
 * We keep single sentences here, never full copies of a page.
 */
export type Source = {
  id: string;
  institution: string;
  /** "finland" when the page is true everywhere, or the id of one city. */
  place: string;
  title: string;
  url: string;
  sentence: string;
};

const TOAS = "https://toas.fi/en/";

export const sources: Source[] = [
  {
    id: "toas-ways",
    institution: "TOAS",
    place: "tampere",
    title: "Ways to Apply",
    url: `${TOAS}two-ways-to-apply/`,
    sentence:
      "You can apply for a furnished room or with the regular application you can apply for an unfurnished apartment.",
  },
  {
    id: "toas-furnished",
    institution: "TOAS",
    place: "tampere",
    title: "Application for a furnished room",
    url: `${TOAS}application-for-a-furnished-room/`,
    sentence: "You can fill in the application 1-2 months before your arrival.",
  },
  {
    id: "toas-regular",
    institution: "TOAS",
    place: "tampere",
    title: "The Regular Apartment Application",
    url: `${TOAS}applying-for-an-apartment/`,
    sentence: "Submit your application at the earliest one month before you need the accommodation.",
  },
  {
    id: "toas-payments",
    institution: "TOAS",
    place: "tampere",
    title: "Deposit and Rental Payments",
    url: `${TOAS}applying-for-an-apartment/deposit-and-rental-payments/`,
    sentence: "The basic rent and facility usage fee together comprise the total monthly rent.",
  },
];

/** Cities where Lumi knows housing. The others get an honest answer and the right office. */
export const covers = (city: string) => sources.some(({ place }) => place === city);
