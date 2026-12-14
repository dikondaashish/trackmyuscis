/**
 * Form I-765 form fill for four categories: F-1 post-completion OPT (c)(3)(B), the STEM OPT
 * extension (c)(3)(C), a pending green card application (c)(9) and H-4 spouses of H-1B workers
 * (c)(26). The questions, their checks and how each answer is written on the
 * official PDF. Safe in the browser (no pdf-lib here; the server fills the file in i765-pdf.ts).
 *
 * Read against the 08/21/25 edition of the form and its instructions. Field names inside the
 * PDF come from older editions and don't match the printed item numbers, so every entry in
 * FIELDS was checked on a rendered page (docs/form-fill-plan.md). A new edition means: prepare
 * the PDF (scripts/prepare-uscis-form.py), check FIELDS again and run tests/form-fill.
 *
 * No imports with "@/": the tests load this file directly.
 */

export const I765_EDITION = "08/21/25";
export const I765_TEMPLATE = "src/assets/forms/i-765-08-21-25.pdf";

export type YesNo = "" | "yes" | "no";
export type Unit = "" | "apt" | "ste" | "flr";
export type Name = { family: string; given: string; middle: string };
export type Address = { street: string; unitType: Unit; unit: string; city: string; state: string; zip: string };

export type Category = "c3b" | "c3c" | "c9" | "c26";
export const CATEGORIES: readonly Category[] = ["c3b", "c3c", "c9", "c26"];
/** The F-1 categories: SEVIS number, passport and the Part 6 history are required for these. */
export const isOpt = (c: Category | "") => c === "c3b" || c === "c3c";
/** How each category is written in item 27, box by box: (c)(3)(B) → ["c", "3", "B"]. */
export const CATEGORY_BOXES: Record<Category, [string, string, string]> = {
  c3b: ["c", "3", "B"],
  c3c: ["c", "3", "C"],
  c9: ["c", "9", ""],
  c26: ["c", "26", ""],
};
export const categoryCode = (c: Category) => CATEGORY_BOXES[c].filter(Boolean).map((b) => `(${b})`).join("");

export type I765Answers = {
  category: "" | Category;
  reason: "" | "initial" | "replacement" | "renewal";
  name: Name;
  otherNames: Name[];
  mailing: Address & { inCareOf: string };
  sameAddress: YesNo;
  physical: Address;
  aNumber: string;
  uscisAccount: string;
  sex: "" | "male" | "female";
  marital: "" | "single" | "married" | "divorced" | "widowed";
  filedBefore: YesNo;
  citizenship: string[];
  birthCity: string;
  birthState: string;
  birthCountry: string;
  /** YYYY-MM-DD, as a date input gives it. Written on the form as mm/dd/yyyy. */
  dob: string;
  i94: string;
  passport: string;
  travelDoc: string;
  passportCountry: string;
  passportExpiry: string;
  lastArrival: string;
  lastArrivalPlace: string;
  statusAtArrival: string;
  currentStatus: string;
  /** The 10 digits after "N". */
  sevis: string;
  degree: string;
  employer: string;
  everifyId: string;
  /** (c)(9): filing this together with Form I-485 (only changes the checklist). */
  withI485: YesNo;
  /** (c)(26), item 29: the H-1B spouse's most recent I-129 receipt number. */
  spouseReceipt: string;
  /** Part 6: earlier SEVIS numbers and earlier CPT or OPT, one per line. */
  previousSevis: string;
  previousTraining: string;
  english: YesNo;
  language: string;
  dayPhone: string;
  mobile: string;
  email: string;
};

const blankName = (): Name => ({ family: "", given: "", middle: "" });
const blankAddress = (): Address => ({ street: "", unitType: "", unit: "", city: "", state: "", zip: "" });

export function emptyI765(): I765Answers {
  return {
    category: "",
    reason: "",
    name: blankName(),
    otherNames: [],
    mailing: { ...blankAddress(), inCareOf: "" },
    sameAddress: "",
    physical: blankAddress(),
    aNumber: "",
    uscisAccount: "",
    sex: "",
    marital: "",
    filedBefore: "",
    citizenship: [""],
    birthCity: "",
    birthState: "",
    birthCountry: "",
    dob: "",
    i94: "",
    passport: "",
    travelDoc: "",
    passportCountry: "",
    passportExpiry: "",
    lastArrival: "",
    lastArrivalPlace: "",
    statusAtArrival: "",
    currentStatus: "",
    sevis: "",
    degree: "",
    employer: "",
    everifyId: "",
    withI485: "",
    spouseReceipt: "",
    previousSevis: "",
    previousTraining: "",
    english: "",
    language: "",
    dayPhone: "",
    mobile: "",
    email: "",
  };
}

/** Each category in plain words, shown on the first screen and on the public form fill page. */
export const CATEGORY_INFO: Record<Category, { label: string; hint: string }> = {
  c3b: {
    label: "OPT after you finish your program",
    hint: "Post-completion OPT, category (c)(3)(B). USCIS says to file up to 90 days before and no later than 60 days after your program end date, and within 30 days of your school's recommendation in SEVIS.",
  },
  c3c: {
    label: "STEM OPT extension",
    hint: "The 24-month extension, category (c)(3)(C). USCIS says to file up to 90 days before your current OPT ends, and within 60 days of your school's recommendation in SEVIS.",
  },
  c9: {
    label: "Work permit while your green card application is pending",
    hint: "Category (c)(9), with Form I-485 or after you filed it. Asylees and refugees who applied for a green card use (a)(5) or (a)(3) instead, which we don't fill yet.",
  },
  c26: {
    label: "H-4 spouse of an H-1B worker",
    hint: "Category (c)(26). Your spouse needs an approved Form I-140, or H-1B time beyond 6 years under AC21 sections 106(a) and (b).",
  },
};

/** "Your status now" to start from for each category; the person can change it. */
const STATUS_FOR: Record<Category, string> = { c3b: "F-1 student", c3c: "F-1 student", c9: "", c26: "H-4" };

/**
 * "Your status now" after choosing a category: fill in that category's usual status when the
 * field is empty or still holds the previous category's guess. Never over something the person
 * typed, and never cleared: (c)(9) has no usual status, so it keeps what is there.
 */
export function statusForCategory(a: Pick<I765Answers, "category" | "currentStatus">, next: Category): string {
  const guess = STATUS_FOR[next];
  const ours = !a.currentStatus.trim() || (a.category !== "" && a.currentStatus === STATUS_FOR[a.category]);
  return guess && ours ? guess : a.currentStatus;
}

/** Drops spaces around an answer and commas or semicolons left at its end ("San Francisco," → "San Francisco"). */
export const tidy = (v: string) => v.trim().replace(/[\s,;]+$/, "");

/**
 * Saved answers can come from an older version of this file or from anywhere: keep only known
 * keys with the right types, so every other function can trust the shape.
 */
export function cleanI765(raw: unknown): I765Answers {
  const base = emptyI765();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown, max = 600) => (typeof v === "string" ? tidy(v).slice(0, max) : "");
  const pick = <T extends string>(v: unknown, allowed: readonly T[]): T | "" => (allowed.includes(v as T) ? (v as T) : "");
  const name = (v: unknown): Name => {
    const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    return { family: str(o.family, 80), given: str(o.given, 80), middle: str(o.middle, 80) };
  };
  const address = (v: unknown): Address => {
    const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    return {
      street: str(o.street, 80),
      unitType: pick(o.unitType, ["apt", "ste", "flr"] as const),
      unit: str(o.unit, 20),
      city: str(o.city, 80),
      state: str(o.state, 2),
      zip: str(o.zip, 10),
    };
  };
  const out: I765Answers = { ...base };
  for (const key of Object.keys(base) as (keyof I765Answers)[]) {
    const v = r[key];
    switch (key) {
      case "category":
        out.category = pick(v, CATEGORIES);
        break;
      case "reason":
        out.reason = pick(v, ["initial", "replacement", "renewal"] as const);
        break;
      case "sex":
        out.sex = pick(v, ["male", "female"] as const);
        break;
      case "marital":
        out.marital = pick(v, ["single", "married", "divorced", "widowed"] as const);
        break;
      case "sameAddress":
      case "filedBefore":
      case "english":
      case "withI485":
        out[key] = pick(v, ["yes", "no"] as const);
        break;
      case "name":
        out.name = name(v);
        break;
      case "otherNames":
        out.otherNames = Array.isArray(v) ? v.slice(0, MAX_OTHER_NAMES).map(name) : [];
        break;
      case "mailing": {
        const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
        out.mailing = { ...address(v), inCareOf: str(o.inCareOf, 80) };
        break;
      }
      case "physical":
        out.physical = address(v);
        break;
      case "citizenship":
        out.citizenship = Array.isArray(v) && v.length ? v.slice(0, MAX_CITIZENSHIPS).map((c) => str(c, 80)) : [""];
        break;
      default:
        (out as Record<string, unknown>)[key] = typeof v === "string" ? str(v) : base[key];
    }
  }
  return out;
}

export const MAX_OTHER_NAMES = 3;
export const MAX_CITIZENSHIPS = 2;

/** The states and territories the form's own list offers, in its order. */
export const I765_STATES = [
  "AA", "AE", "AK", "AL", "AP", "AR", "AS", "AZ", "CA", "CO", "CT", "DC", "DE", "FL", "FM", "GA", "GU", "HI", "IA",
  "ID", "IL", "IN", "KS", "KY", "LA", "MA", "MD", "ME", "MH", "MI", "MN", "MO", "MP", "MS", "MT", "NC", "ND", "NE",
  "NH", "NJ", "NM", "NV", "NY", "OH", "OK", "OR", "PA", "PR", "PW", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VI",
  "VT", "WA", "WI", "WV", "WY",
] as const;

/** How many characters fit, from the PDF's own limits, or the box width for fields without one. */
export const LIMITS = {
  name: 40,
  inCareOf: 34,
  street: 34,
  unit: 6,
  city: 20,
  country: 40,
  place: 40,
  passport: 30,
  status: 40,
  degree: 16,
  employer: 50,
  everifyId: 30,
  email: 38,
  language: 40,
  part6: 450,
} as const;

// ── Steps ────────────────────────────────────────────────────────────────────────────────

export type StepId =
  | "category"
  | "reason"
  | "name"
  | "mailing"
  | "physical"
  | "about"
  | "birth"
  | "numbers"
  | "travel"
  | "arrival"
  | "stem"
  | "c9"
  | "c26"
  | "history"
  | "contact";

export type Step = { id: StepId; title: string; applies?: (a: I765Answers) => boolean };

/** The screens, in order. A screen whose `applies` says no is skipped. */
export const I765_STEPS: Step[] = [
  { id: "category", title: "What you're applying for" },
  { id: "c9", title: "Your green card application", applies: (a) => a.category === "c9" },
  { id: "c26", title: "Your H-1B spouse's petition", applies: (a) => a.category === "c26" },
  { id: "reason", title: "Reason for applying" },
  { id: "name", title: "Your name" },
  { id: "mailing", title: "Mailing address" },
  { id: "physical", title: "Where you live", applies: (a) => a.sameAddress === "no" },
  { id: "about", title: "About you" },
  { id: "birth", title: "Birth and citizenship" },
  { id: "numbers", title: "Your USCIS numbers" },
  { id: "travel", title: "Passport and I-94" },
  { id: "arrival", title: "Arrival and status" },
  { id: "stem", title: "STEM OPT employer", applies: (a) => a.category === "c3c" },
  { id: "history", title: "Earlier SEVIS numbers and training", applies: (a) => isOpt(a.category) },
  { id: "contact", title: "Contact and language" },
];

export const stepsFor = (a: I765Answers) => I765_STEPS.filter((s) => !s.applies || s.applies(a));

// ── Checks ───────────────────────────────────────────────────────────────────────────────

/** Field path ("name.family") → what's wrong, in plain words. */
export type Problems = Record<string, string>;

export const digits = (v: string) => v.replace(/\D/g, "");
/** A USCIS receipt number: 3 letters, 10 digits. */
export const RECEIPT = /^[A-Z]{3}\d{10}$/;
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

function need(p: Problems, key: string, value: string, message: string) {
  if (!value.trim()) p[key] = message;
}
function fits(p: Problems, key: string, value: string, max: number) {
  if (!p[key] && value.trim().length > max) p[key] = `The form has room for ${max} characters. Shorten it to fit.`;
}
function date(p: Problems, key: string, value: string, message: string, required = true) {
  if (!value) {
    if (required) p[key] = message;
  } else if (!isDate(value)) p[key] = "Enter a real date.";
}
function address(p: Problems, prefix: string, a: Address) {
  need(p, `${prefix}.street`, a.street, "Enter the street number and name.");
  fits(p, `${prefix}.street`, a.street, LIMITS.street);
  if (a.unitType && !a.unit.trim()) p[`${prefix}.unit`] = "Enter the apartment, suite or floor number.";
  fits(p, `${prefix}.unit`, a.unit, LIMITS.unit);
  need(p, `${prefix}.city`, a.city, "Enter the city or town.");
  fits(p, `${prefix}.city`, a.city, LIMITS.city);
  if (!(I765_STATES as readonly string[]).includes(a.state)) p[`${prefix}.state`] = "Choose the state.";
  if (!/^\d{5}$/.test(a.zip.trim())) p[`${prefix}.zip`] = "Enter the 5-digit ZIP code.";
}

export function checkStep(id: StepId, a: I765Answers): Problems {
  const p: Problems = {};
  switch (id) {
    case "category":
      if (!a.category) p.category = "Choose what you're applying for.";
      break;
    case "reason":
      if (!a.reason) p.reason = "Choose one reason.";
      break;
    case "name":
      need(p, "name.family", a.name.family, "Enter your family name (last name).");
      need(p, "name.given", a.name.given, "Enter your given name (first name).");
      for (const k of ["family", "given", "middle"] as const) fits(p, `name.${k}`, a.name[k], LIMITS.name);
      a.otherNames.forEach((n, i) => {
        if (!n.family.trim() && !n.given.trim()) p[`otherNames.${i}.family`] = "Enter this name, or remove it.";
        for (const k of ["family", "given", "middle"] as const) fits(p, `otherNames.${i}.${k}`, n[k], LIMITS.name);
      });
      break;
    case "mailing":
      fits(p, "mailing.inCareOf", a.mailing.inCareOf, LIMITS.inCareOf);
      address(p, "mailing", a.mailing);
      if (!a.sameAddress) p.sameAddress = "Choose yes or no.";
      break;
    case "physical":
      address(p, "physical", a.physical);
      break;
    case "about":
      if (!a.sex) p.sex = "Choose one.";
      if (!a.marital) p.marital = "Choose one.";
      date(p, "dob", a.dob, "Enter your date of birth.");
      break;
    case "birth":
      need(p, "birthCity", a.birthCity, "Enter the city, town or village.");
      need(p, "birthCountry", a.birthCountry, "Enter the country.");
      for (const k of ["birthCity", "birthState", "birthCountry"] as const) fits(p, k, a[k], LIMITS.country);
      need(p, "citizenship.0", a.citizenship[0] ?? "", "Enter your country of citizenship.");
      a.citizenship.forEach((c, i) => fits(p, `citizenship.${i}`, c, LIMITS.country));
      break;
    case "numbers": {
      const an = digits(a.aNumber);
      if (a.aNumber.trim() && (an.length < 7 || an.length > 9)) p.aNumber = "An A-Number has 7 to 9 digits.";
      if (a.uscisAccount.trim() && digits(a.uscisAccount).length !== 12) p.uscisAccount = "A USCIS online account number has 12 digits.";
      if (!a.filedBefore) p.filedBefore = "Choose yes or no.";
      break;
    }
    case "travel":
      if (a.i94.trim() && !/^[A-Za-z0-9]{11}$/.test(a.i94.trim())) p.i94 = "An I-94 number has 11 letters and numbers.";
      if (isOpt(a.category)) need(p, "passport", a.passport, "Enter your passport number.");
      fits(p, "passport", a.passport, LIMITS.passport);
      fits(p, "travelDoc", a.travelDoc, LIMITS.passport);
      // A passport is required for F-1 students. Others enter one only if they traveled on it.
      if (a.passport.trim() || a.travelDoc.trim() || isOpt(a.category)) {
        need(p, "passportCountry", a.passportCountry, "Enter the country that issued it.");
        date(p, "passportExpiry", a.passportExpiry, "Enter the expiration date.");
      } else date(p, "passportExpiry", a.passportExpiry, "", false);
      fits(p, "passportCountry", a.passportCountry, LIMITS.country);
      break;
    case "arrival":
      date(p, "lastArrival", a.lastArrival, "Enter the date you last arrived.");
      need(p, "lastArrivalPlace", a.lastArrivalPlace, "Enter where you arrived.");
      fits(p, "lastArrivalPlace", a.lastArrivalPlace, LIMITS.place);
      need(p, "statusAtArrival", a.statusAtArrival, "Enter your status when you arrived.");
      fits(p, "statusAtArrival", a.statusAtArrival, LIMITS.status);
      need(p, "currentStatus", a.currentStatus, "Enter your current status.");
      fits(p, "currentStatus", a.currentStatus, LIMITS.status);
      if ((isOpt(a.category) || a.sevis.trim()) && digits(a.sevis).length !== 10) p.sevis = "Enter the 10 digits after the N.";
      break;
    case "stem":
      need(p, "degree", a.degree, "Enter your degree and major.");
      fits(p, "degree", a.degree, LIMITS.degree);
      need(p, "employer", a.employer, "Enter the employer's name as it is in E-Verify.");
      fits(p, "employer", a.employer, LIMITS.employer);
      need(p, "everifyId", a.everifyId, "Enter the E-Verify company ID.");
      fits(p, "everifyId", a.everifyId, LIMITS.everifyId);
      break;
    case "c9":
      if (!a.withI485) p.withI485 = "Choose yes or no.";
      break;
    case "c26":
      if (!RECEIPT.test(a.spouseReceipt.trim().toUpperCase())) p.spouseReceipt = "A receipt number has 3 letters and 10 digits, like EAC2690012345.";
      break;
    case "history":
      fits(p, "previousSevis", a.previousSevis, LIMITS.part6);
      fits(p, "previousTraining", a.previousTraining, LIMITS.part6);
      if (a.previousSevis.split("\n").length > 8) p.previousSevis = "Use at most 8 lines.";
      if (a.previousTraining.split("\n").length > 8) p.previousTraining = "Use at most 8 lines.";
      break;
    case "contact":
      if (!a.english) p.english = "Choose yes or no.";
      if (a.english === "no") {
        need(p, "language", a.language, "Enter the language the interpreter used.");
        fits(p, "language", a.language, LIMITS.language);
      }
      if (digits(a.dayPhone).length !== 10) p.dayPhone = "Enter a 10-digit U.S. phone number.";
      if (a.mobile.trim() && digits(a.mobile).length !== 10) p.mobile = "Enter a 10-digit U.S. phone number.";
      if (a.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) p.email = "Enter a valid email address.";
      fits(p, "email", a.email, LIMITS.email);
      break;
  }
  return p;
}

/** The first screen with a problem, or null when every screen is complete. */
export function firstIncomplete(a: I765Answers): StepId | null {
  for (const s of stepsFor(a)) if (Object.keys(checkStep(s.id, a)).length) return s.id;
  return null;
}

/** "123-45-6789" → "123456789", or null when it isn't 9 digits. Never stored. */
export function cleanSsn(v: string) {
  const d = digits(v);
  return d.length === 9 ? d : null;
}

// ── Writing the answers on the form ──────────────────────────────────────────────────────

/** mm/dd/yyyy, the way the form asks. */
export const formDate = (iso: string) => (isDate(iso) ? `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}` : "");

/** USCIS: "If a question does not apply to you, type or print N/A." */
const NA = "N/A";
const orNA = (v: string) => v.trim() || NA;

const P = "form1[0].";
/** Every PDF field the fill writes, by printed item. Checked on a rendered 08/21/25 page. */
export const FIELDS = {
  reason: { initial: `${P}Page1[0].Part1_Checkbox[0]`, replacement: `${P}Page1[0].Part1_Checkbox[1]`, renewal: `${P}Page1[0].Part1_Checkbox[2]` },
  name: [`${P}Page1[0].Line1a_FamilyName[0]`, `${P}Page1[0].Line1b_GivenName[0]`, `${P}Page1[0].Line1c_MiddleName[0]`],
  otherNames: [
    [`${P}Page1[0].Line2a_FamilyName[0]`, `${P}Page1[0].Line2b_GivenName[0]`, `${P}Page1[0].Line2c_MiddleName[0]`],
    [`${P}Page1[0].Line3a_FamilyName[1]`, `${P}Page1[0].Line3b_GivenName[1]`, `${P}Page1[0].Line3c_MiddleName[1]`],
    [`${P}Page1[0].Line3a_FamilyName[0]`, `${P}Page1[0].Line3b_GivenName[0]`, `${P}Page1[0].Line3c_MiddleName[0]`],
  ],
  mailing: {
    inCareOf: `${P}Page2[0].Line4a_InCareofName[0]`,
    street: `${P}Page2[0].Line4b_StreetNumberName[0]`,
    apt: `${P}Page2[0].Pt2Line5_Unit[2]`,
    ste: `${P}Page2[0].Pt2Line5_Unit[0]`,
    flr: `${P}Page2[0].Pt2Line5_Unit[1]`,
    unit: `${P}Page2[0].Pt2Line5_AptSteFlrNumber[0]`,
    city: `${P}Page2[0].Pt2Line5_CityOrTown[0]`,
    state: `${P}Page2[0].Pt2Line5_State[0]`,
    zip: `${P}Page2[0].Pt2Line5_ZipCode[0]`,
  },
  sameAddress: { yes: `${P}Page2[0].Part2Line5_Checkbox[1]`, no: `${P}Page2[0].Part2Line5_Checkbox[0]` },
  physical: {
    street: `${P}Page2[0].Pt2Line7_StreetNumberName[0]`,
    apt: `${P}Page2[0].Pt2Line7_Unit[2]`,
    ste: `${P}Page2[0].Pt2Line7_Unit[0]`,
    flr: `${P}Page2[0].Pt2Line7_Unit[1]`,
    unit: `${P}Page2[0].Pt2Line7_AptSteFlrNumber[0]`,
    city: `${P}Page2[0].Pt2Line7_CityOrTown[0]`,
    state: `${P}Page2[0].Pt2Line7_State[0]`,
    zip: `${P}Page2[0].Pt2Line7_ZipCode[0]`,
  },
  aNumber: `${P}Page2[0].Line7_AlienNumber[0]`,
  uscisAccount: `${P}Page2[0].Line8_ElisAccountNumber[0]`,
  sex: { male: `${P}Page2[0].Line9_Checkbox[1]`, female: `${P}Page2[0].Line9_Checkbox[0]` },
  marital: {
    single: `${P}Page2[0].Line10_Checkbox[2]`,
    married: `${P}Page2[0].Line10_Checkbox[3]`,
    divorced: `${P}Page2[0].Line10_Checkbox[1]`,
    widowed: `${P}Page2[0].Line10_Checkbox[0]`,
  },
  filedBefore: { yes: `${P}Page2[0].Line19_Checkbox[1]`, no: `${P}Page2[0].Line19_Checkbox[0]` },
  ssn: `${P}Page2[0].Line12b_SSN[0]`,
  citizenship: [`${P}Page2[0].Line17a_CountryOfBirth[0]`, `${P}Page2[0].Line17b_CountryOfBirth[0]`],
  birthCity: `${P}Page3[0].Line18a_CityTownOfBirth[0]`,
  birthState: `${P}Page3[0].Line18b_CityTownOfBirth[0]`,
  birthCountry: `${P}Page3[0].Line18c_CountryOfBirth[0]`,
  dob: `${P}Page3[0].Line19_DOB[0]`,
  i94: `${P}Page3[0].Line20a_I94Number[0]`,
  passport: `${P}Page3[0].Line20b_Passport[0]`,
  travelDoc: `${P}Page3[0].Line20c_TravelDoc[0]`,
  passportCountry: `${P}Page3[0].Line20d_CountryOfIssuance[0]`,
  passportExpiry: `${P}Page3[0].Line20e_ExpDate[0]`,
  lastArrival: `${P}Page3[0].Line21_DateOfLastEntry[0]`,
  lastArrivalPlace: `${P}Page3[0].place_entry[0]`,
  statusAtArrival: `${P}Page3[0].Line23_StatusLastEntry[0]`,
  currentStatus: `${P}Page3[0].Line24_CurrentStatus[0]`,
  sevis: `${P}Page3[0].Line26_SEVISnumber[0]`,
  category: [`${P}Page3[0].#area[1].section_1[0]`, `${P}Page3[0].#area[1].section_2[0]`, `${P}Page3[0].#area[1].section_3[0]`],
  degree: `${P}Page3[0].Line27a_Degree[0]`,
  employer: `${P}Page3[0].Line27b_Everify[0]`,
  everifyId: `${P}Page3[0].Line27c_EverifyIDNumber[0]`,
  c26Receipt: `${P}Page3[0].Line28_ReceiptNumber[0]`,
  c35Receipt: `${P}Page3[0].Line18a_Receipt[0].Line30a_ReceiptNumber[0]`,
  english: `${P}Page4[0].Pt3Line1Checkbox[1]`,
  interpreter: `${P}Page4[0].Pt3Line1Checkbox[0]`,
  language: `${P}Page4[0].Pt3Line1b_Language[0]`,
  dayPhone: `${P}Page4[0].Pt3Line3_DaytimePhoneNumber1[0]`,
  mobile: `${P}Page4[0].Pt3Line4_MobileNumber1[0]`,
  email: `${P}Page4[0].Pt3Line5_Email[0]`,
  part6Name: [`${P}Page7[0].Line1a_FamilyName[0]`, `${P}Page7[0].Line1b_GivenName[0]`, `${P}Page7[0].Line1c_MiddleName[0]`],
  part6ANumber: `${P}Page7[0].Line7_AlienNumber[0]`,
  /** Part 6 blocks 3 to 7: page, part, item and the answer. */
  part6: [
    [`${P}Page7[0].Pt6Line3a_PageNumber[0]`, `${P}Page7[0].Pt6Line3b_PartNumber[0]`, `${P}Page7[0].Pt6Line3c_ItemNumber[0]`, `${P}Page7[0].Pt6Line4d_AdditionalInfo[1]`],
    [`${P}Page7[0].Pt6Line4a_PageNumber[0]`, `${P}Page7[0].Pt6Line4b_PartNumber[0]`, `${P}Page7[0].Pt6Line4c_ItemNumber[0]`, `${P}Page7[0].Pt6Line4d_AdditionalInfo[0]`],
    [`${P}Page7[0].Pt6Line5a_PageNumber[0]`, `${P}Page7[0].Pt6Line5b_PartNumber[0]`, `${P}Page7[0].Pt6Line5c_ItemNumber[0]`, `${P}Page7[0].Pt6Line5d_AdditionalInfo[0]`],
  ],
} as const;

export type FormValues = {
  text: Record<string, string>;
  checks: string[];
  dropdowns: Record<string, string>;
};

/** Part 6 entries: earlier SEVIS numbers (item 26) and earlier CPT or OPT (item 27), as USCIS asks for OPT. */
export function part6Entries(a: I765Answers) {
  if (!isOpt(a.category)) return [];
  const lines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean).join("\n");
  const out: { page: string; part: string; item: string; text: string }[] = [];
  if (lines(a.previousSevis)) out.push({ page: "3", part: "2", item: "26", text: `Previously used SEVIS numbers:\n${lines(a.previousSevis)}` });
  if (lines(a.previousTraining)) out.push({ page: "3", part: "2", item: "27", text: `Previously authorized CPT or OPT:\n${lines(a.previousTraining)}` });
  return out;
}

/** Everything the PDF gets, by field name. Pure, so the tests can check it without a PDF. */
export function i765Values(a: I765Answers, ssn: string | null): FormValues {
  const text: Record<string, string> = {};
  const checks: string[] = [];
  const dropdowns: Record<string, string> = {};
  const t = (field: string, value: string) => (text[field] = value.trim());

  if (a.reason) checks.push(FIELDS.reason[a.reason]);

  const [nf, ng, nm] = FIELDS.name;
  t(nf, a.name.family);
  t(ng, a.name.given);
  t(nm, orNA(a.name.middle));

  const others = a.otherNames.filter((n) => n.family.trim() || n.given.trim());
  if (!others.length) FIELDS.otherNames[0].forEach((f) => t(f, NA));
  others.forEach((n, i) => {
    const [f, g, m] = FIELDS.otherNames[i];
    t(f, orNA(n.family));
    t(g, orNA(n.given));
    t(m, orNA(n.middle));
  });

  type AddressFields = Record<"street" | "apt" | "ste" | "flr" | "unit" | "city" | "state" | "zip", string>;
  const writeAddress = (fields: AddressFields, addr: Address) => {
    t(fields.street, addr.street);
    if (addr.unitType) {
      checks.push(fields[addr.unitType]);
      t(fields.unit, addr.unit);
    }
    t(fields.city, addr.city);
    if ((I765_STATES as readonly string[]).includes(addr.state)) dropdowns[fields.state] = addr.state;
    t(fields.zip, addr.zip);
  };
  t(FIELDS.mailing.inCareOf, orNA(a.mailing.inCareOf));
  writeAddress(FIELDS.mailing, a.mailing);
  if (a.sameAddress) checks.push(FIELDS.sameAddress[a.sameAddress]);
  if (a.sameAddress === "no") writeAddress(FIELDS.physical, a.physical);

  const aNumber = digits(a.aNumber);
  t(FIELDS.aNumber, aNumber ? aNumber.padStart(9, "0") : NA);
  t(FIELDS.uscisAccount, digits(a.uscisAccount) || NA);
  if (a.sex) checks.push(FIELDS.sex[a.sex]);
  if (a.marital) checks.push(FIELDS.marital[a.marital]);
  if (a.filedBefore) checks.push(FIELDS.filedBefore[a.filedBefore]);
  if (ssn) t(FIELDS.ssn, ssn);

  a.citizenship.slice(0, MAX_CITIZENSHIPS).forEach((c, i) => c.trim() && t(FIELDS.citizenship[i], c));
  t(FIELDS.birthCity, a.birthCity);
  t(FIELDS.birthState, orNA(a.birthState));
  t(FIELDS.birthCountry, a.birthCountry);
  t(FIELDS.dob, formDate(a.dob));

  t(FIELDS.i94, a.i94.trim().toUpperCase() || NA);
  t(FIELDS.passport, a.passport.trim().toUpperCase() || NA);
  t(FIELDS.travelDoc, orNA(a.travelDoc));
  t(FIELDS.passportCountry, a.passportCountry.trim() || NA);
  t(FIELDS.passportExpiry, formDate(a.passportExpiry) || NA);
  t(FIELDS.lastArrival, formDate(a.lastArrival));
  t(FIELDS.lastArrivalPlace, a.lastArrivalPlace);
  t(FIELDS.statusAtArrival, a.statusAtArrival);
  t(FIELDS.currentStatus, a.currentStatus);
  t(FIELDS.sevis, digits(a.sevis) || NA);

  if (a.category) CATEGORY_BOXES[a.category].forEach((box, i) => t(FIELDS.category[i], box));
  if (a.category === "c3c") {
    t(FIELDS.degree, a.degree);
    t(FIELDS.employer, a.employer);
    t(FIELDS.everifyId, a.everifyId);
  } else {
    [FIELDS.degree, FIELDS.employer, FIELDS.everifyId].forEach((f) => t(f, NA));
  }
  t(FIELDS.c26Receipt, a.category === "c26" ? a.spouseReceipt.trim().toUpperCase() : NA);
  t(FIELDS.c35Receipt, NA);

  if (a.english === "yes") checks.push(FIELDS.english);
  if (a.english === "no") {
    checks.push(FIELDS.interpreter);
    t(FIELDS.language, a.language);
  }
  t(FIELDS.dayPhone, digits(a.dayPhone));
  t(FIELDS.mobile, digits(a.mobile) || NA);
  t(FIELDS.email, orNA(a.email));

  // Part 6 carries the name and A-Number on top, so a loose page can be matched to the form.
  const [pf, pg, pm] = FIELDS.part6Name;
  t(pf, a.name.family);
  t(pg, a.name.given);
  t(pm, orNA(a.name.middle));
  t(FIELDS.part6ANumber, aNumber ? aNumber.padStart(9, "0") : NA);
  part6Entries(a).forEach((e, i) => {
    const [page, part, item, info] = FIELDS.part6[i];
    t(page, e.page);
    t(part, e.part);
    t(item, e.item);
    t(info, e.text);
  });

  // Empty strings never overwrite anything; drop them so the field stays blank.
  for (const k of Object.keys(text)) if (!text[k]) delete text[k];
  return { text, checks, dropdowns };
}

// ── The answers, item by item, for the review screen and the answers sheet ───────────────

const REASONS = {
  initial: "Initial permission to accept employment",
  replacement: "Replacement or correction (not due to USCIS error)",
  renewal: "Renewal of my permission to accept employment",
} as const;
const UNITS = { apt: "Apt.", ste: "Ste.", flr: "Flr." } as const;
const yn = (v: YesNo) => (v === "yes" ? "Yes" : v === "no" ? "No" : "");
const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

function addressLine(a: Address) {
  const unit = a.unitType ? ` ${UNITS[a.unitType]} ${a.unit}` : "";
  return `${a.street}${unit}, ${a.city}, ${a.state} ${a.zip}`;
}

export type SheetRow = { item: string; label: string; value: string; step: StepId };

/** Each answer next to its printed item, in form order. "Not given" where the form gets N/A. */
export function i765Sheet(a: I765Answers): SheetRow[] {
  const none = (v: string) => v.trim() || "None (N/A on the form)";
  const rows: SheetRow[] = [
    { item: "Part 1", label: "Reason for applying", value: a.reason ? REASONS[a.reason] : "", step: "reason" },
    { item: "Part 2, 1", label: "Full legal name", value: [a.name.given, a.name.middle, a.name.family].filter((s) => s.trim()).join(" "), step: "name" },
    {
      item: "Part 2, 2 to 4",
      label: "Other names used",
      value: none(a.otherNames.map((n) => [n.given, n.middle, n.family].filter((s) => s.trim()).join(" ")).filter(Boolean).join("; ")),
      step: "name",
    },
    { item: "Part 2, 5", label: "Mailing address", value: `${a.mailing.inCareOf.trim() ? `In care of ${a.mailing.inCareOf.trim()}, ` : ""}${addressLine(a.mailing)}`, step: "mailing" },
    { item: "Part 2, 6", label: "Mailing address is where you live", value: yn(a.sameAddress), step: "mailing" },
  ];
  if (a.sameAddress === "no") rows.push({ item: "Part 2, 7", label: "Physical address", value: addressLine(a.physical), step: "physical" });
  rows.push(
    { item: "Part 2, 8", label: "A-Number", value: none(digits(a.aNumber)), step: "numbers" },
    { item: "Part 2, 9", label: "USCIS online account number", value: none(digits(a.uscisAccount)), step: "numbers" },
    { item: "Part 2, 10", label: "Sex", value: cap(a.sex), step: "about" },
    { item: "Part 2, 11", label: "Marital status", value: cap(a.marital), step: "about" },
    { item: "Part 2, 12", label: "Filed Form I-765 before", value: yn(a.filedBefore), step: "numbers" },
    { item: "Part 2, 13", label: "Social Security number", value: "Typed when you download. We never save it.", step: "numbers" },
    { item: "Part 2, 14", label: "Countries of citizenship", value: a.citizenship.filter((c) => c.trim()).join("; "), step: "birth" },
    { item: "Part 2, 15", label: "Place of birth", value: [a.birthCity, a.birthState, a.birthCountry].filter((s) => s.trim()).join(", "), step: "birth" },
    { item: "Part 2, 16", label: "Date of birth", value: formDate(a.dob), step: "about" },
    { item: "Part 2, 17", label: "I-94 number", value: none(a.i94.toUpperCase()), step: "travel" },
    { item: "Part 2, 18", label: "Passport number", value: none(a.passport.toUpperCase()), step: "travel" },
    { item: "Part 2, 19", label: "Travel document number", value: none(a.travelDoc), step: "travel" },
    { item: "Part 2, 20", label: "Country that issued it", value: none(a.passportCountry), step: "travel" },
    { item: "Part 2, 21", label: "Passport expiration date", value: formDate(a.passportExpiry), step: "travel" },
    { item: "Part 2, 22", label: "Date of last arrival", value: formDate(a.lastArrival), step: "arrival" },
    { item: "Part 2, 23", label: "Place of last arrival", value: a.lastArrivalPlace, step: "arrival" },
    { item: "Part 2, 24", label: "Status at last arrival", value: a.statusAtArrival, step: "arrival" },
    { item: "Part 2, 25", label: "Current status", value: a.currentStatus, step: "arrival" },
    { item: "Part 2, 26", label: "SEVIS number", value: digits(a.sevis) ? `N${digits(a.sevis)}` : none(""), step: "arrival" },
    { item: "Part 2, 27", label: "Eligibility category", value: a.category ? categoryCode(a.category) : "", step: "category" },
  );
  if (a.category === "c3c") {
    rows.push(
      { item: "Part 2, 28.a", label: "Degree", value: a.degree, step: "stem" },
      { item: "Part 2, 28.b", label: "Employer's name in E-Verify", value: a.employer, step: "stem" },
      { item: "Part 2, 28.c", label: "E-Verify company ID", value: a.everifyId, step: "stem" },
    );
  }
  if (a.category === "c26") rows.push({ item: "Part 2, 29", label: "H-1B spouse's I-129 receipt number", value: a.spouseReceipt.toUpperCase(), step: "c26" });
  rows.push(
    { item: "Part 3, 1", label: "Read in English", value: a.english === "no" ? `No, an interpreter read it in ${a.language}` : yn(a.english), step: "contact" },
    { item: "Part 3, 3", label: "Daytime phone", value: digits(a.dayPhone), step: "contact" },
    { item: "Part 3, 4", label: "Mobile phone", value: none(digits(a.mobile)), step: "contact" },
    { item: "Part 3, 5", label: "Email", value: none(a.email), step: "contact" },
  );
  for (const e of part6Entries(a)) rows.push({ item: `Part 6 (page ${e.page}, item ${e.item})`, label: e.text.split("\n")[0].replace(/:$/, ""), value: e.text.split("\n").slice(1).join("; "), step: "history" });
  return rows;
}
