import { CASE_TOOLS } from "@/lib/case-tools";

export type LateStep = {
  id: string;
  title: string;
  body: string;
  links: { label: string; href: string; external?: boolean }[];
  template?: { label: string; text: string };
};

export type LateDetails = {
  form: string | null;
  category: string | null;
  receipt: string;
  /** "May 26, 2026". */
  received: string | null;
  status: string | null;
  /** True once USCIS takes questions about cases received when this one was. */
  canAsk: boolean;
  /** "Apr 2, 2026": USCIS takes questions about cases received before this day. Null when offices differ. */
  inquiry: string | null;
};

const tool = (id: string) => CASE_TOOLS.find((t) => t.id === id)!.href;

/** Kinds of case that can add premium processing while pending. */
function premiumDays(form: string | null, category: string | null): number | null {
  if (form === "I-129") return 15;
  if (form === "I-140") return category === "i140-eb1c" || category === "i140-eb2niw" ? 45 : 15;
  if (form === "I-765" && (category === "c3a" || category === "c3b" || category === "c3c")) return 30;
  return null;
}

function inquiryText(d: LateDetails) {
  return [
    `I am asking about my Form ${d.form ?? "[form number]"} case, receipt number ${d.receipt}.`,
    d.received ? `USCIS received it on ${d.received}, and it is past the processing time USCIS posts for this kind of case.` : "It is past the processing time USCIS posts for this kind of case.",
    d.status ? `The current status is "${d.status}".` : "",
    "Please tell me where the case stands and whether USCIS needs anything from me.",
  ]
    .filter(Boolean)
    .join(" ");
}

function congressText(d: LateDetails) {
  return [
    "Dear [Representative or Senator name],",
    "",
    "I live in your [district or state] and I am asking for your office's help with a delayed USCIS case.",
    "",
    `Form: ${d.form ?? "[form number]"}`,
    `Receipt number: ${d.receipt}`,
    `Received by USCIS: ${d.received ?? "[date on your receipt notice]"}`,
    `Current status: ${d.status ?? "[status]"}`,
    "",
    "The case is past the processing time USCIS posts. [I asked USCIS about it on (date); the request number is (number).] [Say briefly how the delay affects you.]",
    "",
    "Please ask USCIS about the case. I am glad to sign a privacy release.",
    "",
    "Thank you,",
    "[Full name]",
    "[Address in the district or state]",
    "[Phone and email]",
  ].join("\n");
}

/** What a person can do about a slow case, in the order it usually makes sense. */
export function lateSteps(d: LateDetails): LateStep[] {
  const premium = premiumDays(d.form, d.category);
  const steps: LateStep[] = [
    {
      id: "ask",
      title: d.canAsk ? "Ask USCIS about the delay" : "Wait for the date USCIS takes questions",
      body: d.canAsk
        ? "Your case was received before the date USCIS takes questions about, so you can ask now. Send the online request or call 800-375-5283. Keep the request number: later steps ask for it."
        : d.inquiry
          ? `USCIS only takes questions about cases received before ${d.inquiry}.${d.received ? ` Yours was received ${d.received}.` : ""} USCIS moves this date about once a month. Until then it treats the case as inside normal time.`
          : "USCIS only takes questions once a case is past the inquiry date on its processing times page. Until then it treats the case as inside normal time.",
      links: [
        { label: "How to ask, step by step", href: "/dashboard/answers/contact-uscis-about-delayed-case" },
        ...(d.canAsk ? [{ label: "USCIS online request", href: tool("delay"), external: true }] : []),
      ],
      template: d.canAsk ? { label: "Message you can adapt", text: inquiryText(d) } : undefined,
    },
  ];
  if (premium)
    steps.push({
      id: "premium",
      title: "Consider premium processing",
      body: `This kind of case can usually add premium processing with Form I-907. You pay USCIS a fee and it must act within ${premium} business days. Acting can mean an approval, a denial or a request for evidence. Check that your case qualifies and the current fee first.`,
      links: [
        { label: "How premium processing works", href: "/dashboard/answers/what-is-uscis-premium-processing" },
        { label: "Form I-907 on uscis.gov", href: tool("premium"), external: true },
      ],
    });
  else
    steps.push({
      id: "expedite",
      title: "Ask for an expedite if you qualify",
      body: "USCIS may handle a case faster for severe financial loss, an emergency or urgent humanitarian reason, a nonprofit's request, a government interest, or a clear USCIS error. You need evidence, and USCIS decides case by case.",
      links: [{ label: "Expedite requests on uscis.gov", href: tool("expedite"), external: true }],
    });
  steps.push(
    {
      id: "congress",
      title: "Ask your member of Congress to inquire",
      body: "Your U.S. Representative and Senators have caseworkers who can ask USCIS about a delayed case for people living in their district or state. Most ask you to sign a privacy release. It helps to have asked USCIS yourself first.",
      links: [{ label: "Find your member of Congress", href: tool("congress"), external: true }],
      template: { label: "Letter you can adapt", text: congressText(d) },
    },
    {
      id: "ombudsman",
      title: "Ask the CIS Ombudsman for help",
      body: "The CIS Ombudsman is a free office in the Department of Homeland Security, separate from USCIS. It asks that you contacted USCIS in the last 90 days and gave USCIS at least 60 days to fix the problem.",
      links: [{ label: "Case assistance on dhs.gov", href: tool("ombudsman"), external: true }],
    },
    {
      id: "lawyer",
      title: "Talk to a lawyer if a deadline depends on it",
      body: "If your job, your status or a deadline depends on this case, an immigration lawyer can tell you what applies to you.",
      links: [{ label: "Find an immigration lawyer", href: "/lawyers" }],
    },
  );
  return steps;
}
