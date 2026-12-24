/** Forms and contacts of the housing offices, read on their pages on 24 December 2026. */
export type Contact = {
  phone: string;
  tel: string;
  phoneHours: string;
  email?: string;
  address: string;
  addressHours: string;
  page: string;
  form: string;
  /** Some offices have another form for a family, or another page for exchange students. */
  familyForm?: string;
  exchange?: string;
};

export const contacts: Record<string, Contact> = {
  tampere: {
    phone: "0800 95560",
    tel: "080095560",
    phoneHours: "Free call, weekdays 10:00 to 15:30",
    email: "toasoffice@toas.fi",
    address: "Uimalankatu 1 D",
    addressHours: "Office, weekdays 12:00 to 15:30",
    page: "https://toas.fi/en/contact_us/",
    form: "https://hakemus.tampuuri.fi/toas/?hakemustyyppi=15",
    familyForm: "https://hakemus.tampuuri.fi/toas/",
  },
  helsinki: {
    phone: "+358 9 549 900",
    tel: "+3589549900",
    phoneHours: "Weekdays 10:00 to 15:00",
    address: "Höyrykatu 1",
    addressHours: "Office, weekdays 10:00 to 15:00",
    page: "https://hoas.fi/en/contact/contact-details-and-opening-hours/",
    form: "https://hoas.fi/en/housing-application/",
    exchange: "https://hoas.fi/en/applicants/exchange-students/how-to-apply-for-an-exchange-student-apartment/",
  },
  turku: {
    phone: "+358 2 2750 200",
    tel: "+35822750200",
    phoneHours: "Weekdays 12:00 to 15:00",
    email: "office@tys.fi",
    address: "Inspehtorinkatu 12 A",
    addressHours: "Office, weekdays 12:00 to 15:00",
    page: "https://tys.fi/en/contact-information-and-opening-hours",
    form: "https://hakemus.etampuuri.fi/tys/",
    exchange: "https://tys.fi/exchange-students",
  },
  oulu: {
    phone: "+358 8 3173 110",
    tel: "+35883173110",
    phoneHours: "Call the office",
    email: "asuntotoimisto@psoas.fi",
    address: "Mannenkatu 6 A",
    addressHours: "Office, weekdays 10:00 to 15:00",
    page: "https://www.psoas.fi/en/contact/",
    form: "https://www.psoas.fi/en/housing-application/",
    exchange: "https://www.psoas.fi/en/housing-guide/homerun/",
  },
  jyvaskyla: {
    phone: "+358 29 180 4444",
    tel: "+358291804444",
    phoneHours: "Weekdays 12:00 to 15:00",
    email: "koas@koas.fi",
    address: "Kauppakatu 11 A",
    addressHours: "Office, Monday and Wednesday 12:00 to 15:00",
    page: "https://www.koas.fi/en/contact-info/",
    form: "https://www.koas.fi/en/applicants/apply/",
    exchange: "https://www.koas.fi/en/exchange-students/",
  },
  kuopio: {
    phone: "+358 20 710 9740",
    tel: "+358207109740",
    phoneHours: "Weekdays 12:00 to 15:00",
    email: "customerservice@kuopas.fi",
    address: "Torikatu 15",
    addressHours: "Office, weekdays 12:00 to 15:00",
    page: "https://www.kuopas.fi/en/customer-service/contact-us/",
    form: "https://kuopas-markkinointihaku.etampuuri.fi/",
  },
  joensuu: {
    phone: "013 337 7800",
    tel: "0133377800",
    phoneHours: "Weekdays 10:00 to 15:00",
    address: "Merimiehenkatu 30",
    addressHours: "Office, Monday, Wednesday and Friday 12:00 to 15:00",
    page: "https://www.joensuunelli.fi/en/contact/",
    form: "https://www.joensuunelli.fi/en/housing-application/",
  },
  vaasa: {
    phone: "+358 6 3276 511",
    tel: "+35863276511",
    phoneHours: "Weekdays 10:00 to 15:30",
    email: "asuntotoimisto@voas.fi",
    address: "Hartmaninkuja 4",
    addressHours: "Office, weekdays 10:00 to 15:30",
    page: "https://voas.fi/en/contact-us/",
    form: "https://voas.fi/en/housing-application/",
  },
  lappeenranta: {
    phone: "05 668 2800",
    tel: "056682800",
    phoneHours: "Weekdays 8:00 to 16:00",
    email: "info@loas.fi",
    address: "Laserkatu 1 C",
    addressHours: "Office, weekdays 12:00 to 16:00",
    page: "https://www.loas.fi/en/contact-details",
    form: "https://intra.loas.fi/en",
  },
  rovaniemi: {
    phone: "+358 20 7699 180",
    tel: "+358207699180",
    phoneHours: "Weekdays 12:00 to 15:00",
    email: "dasaspa@das.fi",
    address: "Yliopistonkatu 21",
    addressHours: "Office, weekdays 12:00 to 15:00",
    page: "https://www.das.fi/en/contact-us",
    form: "https://www.das.fi/en",
  },
};
