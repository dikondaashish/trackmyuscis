/**
 * Where each USCIS field office is and which area it serves, from the file USCIS's own field office
 * locator loads (one row per ZIP code). Built by `node scripts/office-facts.mjs`; see
 * docs/processing-times-refresh.md. Keyed by the office's page slug ("el-paso-tx").
 */
import { US_STATES } from "@/lib/directory";
import data from "@/lib/office-facts-data.json";

export type OfficeFacts = {
  code: string;
  /** The locator's name for the office ("Rio Grande Valley"), which can differ from the page's ("Harlingen, TX"). */
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  district: string;
  /** ZIP codes assigned to the office. */
  zips: number;
  countyCount: number;
  /** [state code, counties served there], most counties first. */
  states: [string, number][];
  /** "Name|ST": every county when there are 12 or fewer, otherwise the 10 with the most ZIP codes. */
  counties: string[];
  /** "Name|ST": the places with the most ZIP codes. */
  cities: string[];
};

/** Date of the USCIS file the facts were read from (YYYY-MM-DD). */
export const OFFICE_FACTS_SOURCE: string = data.source;
export const USCIS_FIELD_OFFICES = "https://www.uscis.gov/about-us/find-a-uscis-office/field-offices";

const OFFICES = data.offices as unknown as Record<string, OfficeFacts>;
export const getOfficeFacts = (slug: string): OfficeFacts | undefined => OFFICES[slug];

const STATE_NAMES: Record<string, string> = {
  ...Object.fromEntries(US_STATES),
  FM: "the Federated States of Micronesia",
  MH: "the Marshall Islands",
  PW: "Palau",
};
export const stateName = (code: string) => STATE_NAMES[code] ?? code;

/** "a", "a and b", "a, b and c". */
const list = (items: string[]) => (items.length < 3 ? items.join(" and ") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/** What USCIS's county column holds in each state. */
function unit(states: string[], count: number) {
  const one = count === 1;
  if (states.length === 1 && states[0] === "LA") return one ? "parish" : "parishes";
  if (states.length === 1 && states[0] === "PR") return one ? "municipality" : "municipalities";
  if (states.length === 1 && states[0] === "AK") return one ? "borough or census area" : "boroughs and census areas";
  if (states.every((s) => ["VI", "GU", "MP", "FM", "MH", "PW", "AS"].includes(s))) return one ? "island area" : "island areas";
  return one ? "county" : "counties";
}

const place = (key: string, withState: boolean) => {
  const [name, state] = key.split("|");
  return withState ? `${name} (${state})` : name;
};

/** "123 Main Street, Suite 4, Irving, TX 75063". */
export const officeAddress = (f: OfficeFacts) => `${f.street}, ${f.city}, ${f.state} ${f.zip}`;

/** One sentence when the office's building is in a different town than its name says, or the locator names it differently. */
export function officeNameNote(f: OfficeFacts, pageName: string) {
  const pageCity = pageName.replace(/,\s[A-Z]{2}$/, "");
  const same = (a: string, b: string) => a.toLowerCase().replace(/[^a-z]/g, "") === b.toLowerCase().replace(/[^a-z]/g, "");
  const renamed = !same(f.name, pageCity) && !same(f.name.replace(/^Ft\.?/i, "Fort"), pageCity);
  const moved = !same(f.city, pageCity) && !same(f.city, f.name);
  if (renamed && moved) return `USCIS's office locator calls it the ${f.name} field office, and the building is in ${f.city}.`;
  if (renamed) return `USCIS's office locator calls it the ${f.name} field office.`;
  if (moved) return `The building is in ${f.city}, not in ${pageCity} itself.`;
  return undefined;
}

/** "all or part of 26 counties in Texas (16) and New Mexico (10), including El Paso (TX), …" (no capital, no full stop). */
export function officeAreaText(f: OfficeFacts) {
  const codes = f.states.map(([code]) => code);
  const many = codes.length > 1;
  const word = unit(codes, f.countyCount);
  const names = list(f.counties.map((key) => place(key, many)));
  if (f.countyCount === 1) return `all or part of one ${word}: ${names}, ${stateName(codes[0])}`;
  const where = many ? list(f.states.map(([code, n]) => `${stateName(code)} (${n})`)) : stateName(codes[0]);
  const all = f.counties.length === f.countyCount;
  return `all or part of ${f.countyCount} ${word} in ${where}${all ? ": " : ", including "}${names}`;
}

/** "Dallas, Fort Worth, Arlington, Tyler and Irving": the places with the most ZIP codes. */
export function officeCitiesText(f: OfficeFacts) {
  if (f.cities.length < 2) return undefined;
  const many = new Set(f.cities.map((key) => key.split("|")[1])).size > 1;
  return list(f.cities.map((key) => place(key, many)));
}
