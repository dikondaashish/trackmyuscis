import { FORM_FACTS } from "../form-facts.ts";
import type { I765Answers } from "./i765.ts";

/**
 * The "Before you file" list under the download, by category. Read from the I-765 instructions
 * (08/21/25): Who May File for each category and Required Documentation. Fees come from
 * form-facts.ts (the Fee Schedule), never from here.
 */

const FACTS = FORM_FACTS["i-765"];
const I94_COPY = /^A copy of your Form I-94/;

export type Checklist = { fee: string; documents: string[]; deadline: string | null; note: string | null };

export function i765Checklist(a: I765Answers): Checklist {
  const paper = FACTS.fees.find((f) => /paper/i.test(f.label));
  const online = FACTS.fees.find((f) => /online/i.test(f.label));
  const withI485 = FACTS.fees.find((f) => /I-485/.test(f.label));
  const standardFee = `${paper?.amount} on paper, ${online?.amount} online.`;

  // USCIS doesn't ask (c)(9) applicants for the I-94, passport or travel document copy.
  const base = (FACTS.documents?.items ?? []).filter((d) => !(a.category === "c9" && I94_COPY.test(d)));

  switch (a.category) {
    case "c3b":
      return {
        fee: standardFee,
        documents: [...base, "Evidence of any CPT or OPT you had before, and the academic level of each"],
        deadline: "Within 30 days of your DSO's recommendation.",
        note: null,
      };
    case "c3c":
      return {
        fee: standardFee,
        documents: [
          ...base,
          "Evidence that your degree is on the STEM Designated Degree Program List",
          "If the extension is based on an earlier STEM degree: a copy of that degree and evidence the school is accredited and SEVP-certified",
        ],
        deadline: "Within 60 days of your DSO's recommendation.",
        note: null,
      };
    case "c9":
      return {
        fee: `${withI485?.amount} if you paid for your I-485 on or after April 1, 2024. Otherwise, check USCIS's Fee Schedule.`,
        documents:
          a.withI485 === "yes"
            ? [...base, "Send this form in the same package as your Form I-485"]
            : [...base, "A copy of your Form I-485 receipt notice, or other proof that it is pending"],
        deadline: null,
        note: null,
      };
    case "c26":
      return {
        fee: standardFee,
        documents: [
          ...base,
          "Proof of your H-4 status: your current I-797 notice for Form I-539, or an I-94 showing your H-4 admission or latest extension",
          "Your marriage certificate",
          "Your spouse's I-797 notice for an approved Form I-140, or evidence of their H-1B extension under AC21 sections 106(a) and (b)",
        ],
        deadline: null,
        note: "You can file it with your I-539 and your spouse's I-129.",
      };
    default:
      return { fee: standardFee, documents: base, deadline: null, note: null };
  }
}
