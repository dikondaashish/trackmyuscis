/**
 * Form I-983 phase 4: signing online (docs/i983-plan.md). Optional: printing and signing by hand
 * stays the default. A signature is a typed name (which must match the name printed on the form),
 * optionally drawn too, and covers exactly the answers it was given for: each one keeps a
 * fingerprint of those answers, and a later change to them voids it.
 *
 * - The student signs the plan (Section 2) and each evaluation (page 5).
 * - The employer signs the plan (Sections 4 and 6) through their link, after sending it back.
 *   The employer's signature covers only their part, which is all they ever see.
 * - The employer signs each evaluation (page 5) through an evaluation link, which shows only
 *   the student's name and that evaluation.
 *
 * Pure and safe in the browser. No imports with "@/": the tests load this file directly.
 */

import { EVAL_KEYS, evalRange, STUDENT_KEYS, type EvalKind, type I983Answers } from "./i983.ts";
import { EMPLOYER_KEYS } from "./i983-share.ts";

export type SignPart = "plan" | EvalKind;
export type Signer = "student" | "employer";

/** The drawing box: strokes are lists of whole-number points, x then y, inside it. */
export const PAD = { width: 600, height: 200 } as const;
/** A drawn stroke, as flat points: [x0, y0, x1, y1, ...]. */
export type Strokes = number[][];

const MAX_STROKES = 60;
const MAX_POINTS = 4000;

/** Drawn strokes from anywhere, checked: null when there are none (a typed signature) or they're not valid. */
export function cleanStrokes(raw: unknown): Strokes | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_STROKES) return null;
  let points = 0;
  const out: Strokes = [];
  for (const s of raw) {
    if (!Array.isArray(s) || s.length < 2 || s.length % 2) return null;
    const stroke: number[] = [];
    for (let i = 0; i < s.length; i += 2) {
      const [x, y] = [s[i], s[i + 1]];
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x > PAD.width || y > PAD.height) return null;
      stroke.push(x, y);
    }
    points += stroke.length / 2;
    if (points > MAX_POINTS) return null;
    out.push(stroke);
  }
  return out;
}

/** The person who must sign: the student's name as printed on the form, or the employer official's. */
export function expectedSigner(a: I983Answers, signer: Signer) {
  if (signer === "student") return [a.given, a.family].map((s) => s.trim()).filter(Boolean).join(" ");
  return (a.signerSame === "no" ? a.signerName : a.officialName).trim();
}

/** Names compared the way people type them: case, spaces, dots and commas don't matter. */
export const sameName = (x: string, y: string) => {
  const n = (s: string) => s.toLowerCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
  return !!n(x) && n(x) === n(y);
};

/**
 * Exactly what a signature vouches for, in a fixed order, to be fingerprinted (SHA-256 on the
 * server). The plan: every answer outside page 5, or only the employer's part for the employer.
 * An evaluation: the student's name and that evaluation's dates and text.
 */
export function signedContent(a: I983Answers, part: SignPart, signer: Signer) {
  if (part === "plan") {
    const keys = signer === "employer" ? EMPLOYER_KEYS : [...STUDENT_KEYS, ...EMPLOYER_KEYS];
    return JSON.stringify(keys.map((k) => [k, a[k]]));
  }
  const r = evalRange(a, part);
  return JSON.stringify([
    ["family", a.family],
    ["given", a.given],
    ["from", r.from],
    ["to", r.to],
    ["text", a[EVAL_KEYS[part].text].trim()],
  ]);
}

/** Where each signature goes on the form: its signature lines and the dates next to them. */
export const SIGN_LINES: Record<Signer, Partial<Record<SignPart, { signature: string[]; date: string[]; label: string }>>> = {
  student: {
    plan: { signature: ["Signature of Student (1)"], date: ["Date (mm-dd-yyyy) (1)"], label: "Student, Section 2 (the training plan)" },
    mid: { signature: ["Signature of Student (2)"], date: ["Date (mm-dd-yyyy) (4)"], label: "Student, 12-month evaluation (page 5)" },
    final: { signature: ["Signature of Student (3)"], date: ["Date (mm-dd-yyyy) (6)"], label: "Student, final evaluation (page 5)" },
  },
  employer: {
    plan: {
      signature: ["Signature of Employer Official with Signatory Authority (1)", "Signature of Employer Official with Signatory Authority (2)"],
      date: ["Date (mm-dd-yyyy) (2)", "Date (mm-dd-yyyy) (3)"],
      label: "Employer official, Sections 4 and 6",
    },
    mid: {
      signature: ["Signature of Employer Official with Signatory Authority (3)"],
      date: ["Date (mm-dd-yyyy) (5)"],
      label: "Employer official, 12-month evaluation (page 5)",
    },
    final: {
      signature: ["Signature of Employer Official with Signatory Authority (4)"],
      date: ["Date (mm-dd-yyyy) (7)"],
      label: "Employer official, final evaluation (page 5)",
    },
  },
};

/** What a signer can sign: the plan and each evaluation, for both. */
export const canSign = (signer: Signer, part: SignPart) => !!SIGN_LINES[signer][part];

/** A signing date from the signer's own device: a real date within a day of the server's. */
export function checkSignedOn(signedOn: unknown, now: Date): string | null {
  if (typeof signedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(signedOn)) return null;
  const t = Date.parse(`${signedOn}T12:00:00Z`);
  if (Number.isNaN(t) || Math.abs(t - now.getTime()) > 36 * 3_600_000) return null;
  return signedOn;
}

/** One signature for the PDF: where it goes, what to draw, and its line on the signature record page. */
export type Stamp = {
  signature: string[];
  date: string[];
  name: string;
  strokes: Strokes | null;
  signedOn: string;
  record: { label: string; name: string; signedAt: string; country: string | null; fingerprint: string; drawn: boolean };
};
