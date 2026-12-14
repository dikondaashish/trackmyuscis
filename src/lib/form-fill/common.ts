/**
 * Pieces every form fill shares: the problems map the screens show, answer cleaning and the
 * small checks. Safe in the browser. No imports with "@/": the tests load these files directly.
 */

/** Field path ("name.family") → what's wrong, in plain words. */
export type Problems = Record<string, string>;

export type YesNo = "" | "yes" | "no";

export const digits = (v: string) => v.replace(/\D/g, "");

/** Drops spaces around an answer and commas or semicolons left at its end ("San Francisco," → "San Francisco"). */
export const tidy = (v: string) => v.trim().replace(/[\s,;]+$/, "");

export const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** States and territories, in the order USCIS forms list them. */
export const US_STATES = [
  "AA", "AE", "AK", "AL", "AP", "AR", "AS", "AZ", "CA", "CO", "CT", "DC", "DE", "FL", "FM", "GA", "GU", "HI", "IA",
  "ID", "IL", "IN", "KS", "KY", "LA", "MA", "MD", "ME", "MH", "MI", "MN", "MO", "MP", "MS", "MT", "NC", "ND", "NE",
  "NH", "NJ", "NM", "NV", "NY", "OH", "OK", "OR", "PA", "PR", "PW", "RI", "SC", "SD", "TN", "TX", "UT", "VA", "VI",
  "VT", "WA", "WI", "WV", "WY",
] as const;

export function need(p: Problems, key: string, value: string, message: string) {
  if (!value.trim()) p[key] = message;
}

export function fits(p: Problems, key: string, value: string, max: number) {
  if (!p[key] && value.trim().length > max) p[key] = `The form has room for ${max} characters. Shorten it to fit.`;
}

/** A YYYY-MM-DD answer: required unless `required` is false, and always a real date when given. */
export function checkDate(p: Problems, key: string, value: string, message: string, required = true) {
  if (!value) {
    if (required) p[key] = message;
  } else if (!isDate(value)) p[key] = "Enter a real date.";
}

/** YYYY-MM-DD → "mm/dd/yyyy", or "mm-dd-yyyy" with sep "-". Empty for anything else. */
export const formDate = (iso: string, sep = "/") => (isDate(iso) ? [iso.slice(5, 7), iso.slice(8, 10), iso.slice(0, 4)].join(sep) : "");
