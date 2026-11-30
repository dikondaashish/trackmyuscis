/**
 * Our I-130 categories that are family preference categories (they wait for a visa number), with
 * USCIS's code and a plain name. Immediate relatives of U.S. citizens don't wait, so they aren't here.
 * Kept apart from the data so the question on the case page doesn't ship it.
 */
const PREFERENCES: Record<string, { code: string; name: string }> = {
  "i130-adult-child-citizen": { code: "F1", name: "unmarried sons and daughters 21 or older of U.S. citizens" },
  "i130-family-lpr": { code: "F2A", name: "spouses and children under 21 of green card holders" },
  "i130-adult-child-lpr": { code: "F2B", name: "unmarried sons and daughters 21 or older of green card holders" },
  "i130-married-child-citizen": { code: "F3", name: "married sons and daughters of U.S. citizens" },
  "i130-sibling-citizen": { code: "F4", name: "brothers and sisters of U.S. citizens" },
};

export const familyPreference = (form: string | null, category: string | null) => (form === "I-130" && category ? (PREFERENCES[category] ?? null) : null);

/** The countries USCIS counts separately, then everyone else. Same values as cases.chargeability. */
export const BIRTH_COUNTRIES = [
  { value: "india", label: "India" },
  { value: "china", label: "China (mainland)" },
  { value: "mexico", label: "Mexico" },
  { value: "philippines", label: "Philippines" },
  { value: "row", label: "Another country" },
] as const;

export const birthCountryName = (value: string | null) => BIRTH_COUNTRIES.find((c) => c.value === value)?.label ?? null;
