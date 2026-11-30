/**
 * Approved family-based I-130s waiting for a visa number, by family preference and the relative's
 * country of birth, from USCIS's quarterly count. A family preference case shows the count for its
 * own category and country; the owner gives the country on the case page (saved in
 * cases.chargeability, the same values the green card line uses). Refresh with
 * scripts/uscis-i130-awaiting-to-json.py (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-i130-awaiting-data.json";
import { familyPreference } from "@/lib/family-preference";

const ROWS = data.rows as unknown as Record<string, Record<string, number | null>>;
const COUNTRY_NAMES: Record<string, string> = { china: "China", india: "India", mexico: "Mexico", philippines: "Philippines", row: "All other countries" };

export type FamilyQueue = {
  /** "June 30, 2026". */
  asOf: string;
  /** "June 2026". */
  bulletin: string | null;
  /** "F4". */
  code: string;
  /** "brothers and sisters of U.S. citizens". */
  name: string;
  /** "India", or "countries other than China, India, Mexico and the Philippines". */
  place: string;
  yours: number | null;
  total: number | null;
  /** Every country USCIS lists for this category, the case's own marked. */
  countries: { label: string; n: number; yours: boolean }[];
};

/** The count for this case's category and country, or null when it isn't a family preference case or the country is missing. */
export function familyQueue(form: string | null, category: string | null, country: string | null): FamilyQueue | null {
  const pref = familyPreference(form, category);
  if (!pref || !country || !ROWS[country]) return null;
  return {
    asOf: data.label,
    bulletin: data.bulletin,
    code: pref.code,
    name: pref.name,
    place: country === "row" ? "countries other than China, India, Mexico and the Philippines" : COUNTRY_NAMES[country],
    yours: ROWS[country][pref.code] ?? null,
    total: ROWS.total?.[pref.code] ?? null,
    countries: Object.keys(COUNTRY_NAMES)
      .filter((k) => ROWS[k]?.[pref.code] != null)
      .map((k) => ({ label: COUNTRY_NAMES[k], n: ROWS[k][pref.code]!, yours: k === country }))
      .sort((a, b) => b.n - a.n),
  };
}
