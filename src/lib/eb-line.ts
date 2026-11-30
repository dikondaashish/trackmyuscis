/**
 * The answers that place an employment-based I-485 in USCIS's inventory, and how to name them.
 * Kept apart from eb-inventory.ts so the question on the case page doesn't ship the data.
 */
export const EB_PREFERENCES = [
  { value: "eb1", label: "EB-1: extraordinary ability, outstanding professor or researcher, multinational manager", short: "EB-1" },
  { value: "eb2", label: "EB-2: advanced degree or exceptional ability, including NIW", short: "EB-2" },
  { value: "eb3", label: "EB-3: skilled worker or professional", short: "EB-3" },
  { value: "ew3", label: "EB-3 other worker (EW3)", short: "EB-3 other worker" },
  { value: "eb4", label: "EB-4: special immigrant", short: "EB-4" },
  { value: "crw", label: "EB-4 religious worker", short: "EB-4 religious worker" },
  { value: "eb5", label: "EB-5: investor", short: "EB-5" },
] as const;

export const CHARGEABILITY = [
  { value: "india", label: "India" },
  { value: "china", label: "China (mainland-born)" },
  { value: "mexico", label: "Mexico" },
  { value: "philippines", label: "Philippines" },
  { value: "row", label: "Any other country" },
] as const;

export const asksGreenCardLine = (form: string | null, category: string | null) => form === "I-485" && category === "i485-employment";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2015-03-01" as "March 2015". */
export const priorityMonth = (date: string) => `${MONTH_NAMES[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;

/** "EB-2, India" ("EB-2, other countries" for the rest of the world). */
export function lineName(preference: string, country: string) {
  const p = EB_PREFERENCES.find((e) => e.value === preference)?.short ?? preference.toUpperCase();
  const c = country === "row" ? "all other countries" : (CHARGEABILITY.find((e) => e.value === country)?.label.replace(/ \(.*\)$/, "") ?? country);
  return `${p}, ${c}`;
}
