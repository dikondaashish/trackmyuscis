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
  const standardFee = `${paper?.amount} filed on paper, ${online?.amount} filed online. Check it on USCIS's Fee Schedule before you pay.`;

  // USCIS doesn't ask (c)(9) applicants for the I-94, passport or travel document copy.
  const base = (FACTS.documents?.items ?? []).filter((d) => !(a.category === "c9" && I94_COPY.test(d)));

  switch (a.category) {
    case "c3b":
      return {
        fee: standardFee,
        documents: [...base, "Evidence of any CPT or OPT you had before, and the academic level of each"],
        deadline: "Your school must put its OPT recommendation in SEVIS first, and USCIS must get your form within 30 days of it.",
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
        deadline: "Your school must put its STEM OPT recommendation in SEVIS first, and USCIS must get your form within 60 days of it.",
        note: null,
      };
    case "c9":
      return {
        fee: `${withI485?.amount} if your Form I-485 was filed with a fee on or after April 1, 2024. Other (c)(9) cases can pay a different fee or none, so find yours on USCIS's Fee Schedule before you pay.`,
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
        note: "You can send this with Form I-539, and with your spouse's Form I-129. USCIS decides the I-539 before this form.",
      };
    default:
      return { fee: standardFee, documents: base, deadline: null, note: null };
  }
}
