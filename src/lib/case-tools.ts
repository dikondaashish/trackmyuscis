/**
 * Official tools for a case that needs help: each one is a page run by the U.S. government.
 * Which ones come first depends on where the case is.
 */
export type CaseTool = { id: string; name: string; what: string; note?: string; href: string };

const E_REQUEST = "https://egov.uscis.gov/e-request/Intro.do";

export const CASE_TOOLS: CaseTool[] = [
  {
    id: "delay",
    name: "Case outside normal processing time",
    what: "Ask USCIS about a case past the inquiry date on its processing times page",
    note: "Not accepted if USCIS sent a notice, got your reply to a request for evidence, or updated the case in the last 60 days.",
    href: E_REQUEST,
  },
  {
    id: "expedite",
    name: "Expedite request",
    what: "Severe financial loss, an emergency, a nonprofit, a government interest or a clear USCIS error",
    note: "Ask by phone, through Emma or by secure message, with evidence. Not considered when the case can use premium processing.",
    href: "https://www.uscis.gov/forms/filing-guidance/expedite-requests",
  },
  {
    id: "premium",
    name: "Premium processing (Form I-907)",
    what: "USCIS acts within a set time or refunds the fee. Some kinds of case only",
    href: "https://www.uscis.gov/i-907",
  },
  {
    id: "notice",
    name: "Notice never arrived",
    what: "A receipt, request for evidence, appointment or decision notice lost in the mail",
    note: "Check your case status first. Wait at least 60 days after filing.",
    href: E_REQUEST,
  },
  {
    id: "card",
    name: "Card never arrived",
    what: "A green card or work permit that was mailed but did not reach you",
    note: "Track the USPS number first.",
    href: E_REQUEST,
  },
  {
    id: "document",
    name: "Document never arrived",
    what: "A naturalization certificate, travel document or other document mailed to you",
    href: E_REQUEST,
  },
  { id: "typo", name: "Mistake on a notice or card", what: "USCIS made a typo on your notice, card or document", href: E_REQUEST },
  {
    id: "address",
    name: "Change your address",
    what: "Within 10 days of moving, so notices and cards reach you",
    href: "https://www.uscis.gov/addresschange",
  },
  {
    id: "biometrics",
    name: "Reschedule biometrics",
    what: "In your USCIS online account",
    note: "Not online if it was already rescheduled twice, is within 12 hours or has passed. Call 800-375-5283.",
    href: "https://my.uscis.gov/accounts/biometrics/overview",
  },
  {
    id: "accommodations",
    name: "Disability accommodations",
    what: "For an interview, biometrics or oath ceremony appointment",
    note: "Ask as soon as you get the appointment notice.",
    href: "https://www.uscis.gov/accommodations",
  },
  {
    id: "appointment",
    name: "Request an in-person appointment",
    what: "A passport stamp as proof of status, emergency travel permission and other field office visits",
    href: "https://my.uscis.gov/en/appointment/v2",
  },
  { id: "contact", name: "USCIS Contact Center", what: "800-375-5283 · TTY 800-767-1833", href: "https://www.uscis.gov/contactcenter" },
  {
    id: "emma",
    name: "Ask Emma",
    what: "USCIS's virtual assistant, in English and Spanish",
    href: "https://www.uscis.gov/tools/meet-emma-our-virtual-assistant",
  },
  {
    id: "ombudsman",
    name: "CIS Ombudsman",
    what: "Case help when contacting USCIS did not fix it",
    href: "https://www.dhs.gov/case-assistance",
  },
  {
    id: "congress",
    name: "Your member of Congress",
    what: "Their office can ask USCIS about a case for you",
    href: "https://www.congress.gov/members/find-your-member",
  },
];

/** The tools that fit a status best, by id, most useful first. */
export function toolsForStatus(status: string | null, late: boolean | null): string[] {
  const s = status ?? "";
  let ids: string[];
  if (/\b(card|document|certificate)\b/i.test(s)) ids = ["card", "address", "typo"];
  else if (/approved/i.test(s)) ids = ["card", "notice", "typo"];
  else if (/denied|rejected|terminated|revoked/i.test(s)) ids = ["notice", "contact", "ombudsman"];
  else if (/interview|biometric|fingerprint|appointment/i.test(s)) ids = ["biometrics", "accommodations", "address"];
  else if (/evidence|notice/i.test(s)) ids = ["notice", "address", "contact"];
  else ids = ["expedite", "premium", "address"];
  return late ? ["delay", ...ids.filter((id) => id !== "delay")] : ids;
}
