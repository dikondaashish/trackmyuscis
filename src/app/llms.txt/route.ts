import { COMPANY } from "@/lib/company";
import { FAQ, FORMS, GUIDES, USCIS_CASE_STATUS, USCIS_PROCESSING_TIMES } from "@/lib/content";
import { ANSWERS } from "@/lib/answers";
import { BLOG_POSTS } from "@/lib/blog";
import { LEGAL_DOCS, POLICY_ORDER } from "@/lib/legal";
import { DIRECTORY, directoryFee } from "@/lib/directory";
import { PT_CHECKED, PT_FORMS, PT_OFFICE_FORMS, officePages, rangeSummary } from "@/lib/processing-times";
import { FEE_SCHEDULE_EDITION, FORM_FACTS, feeSentence } from "@/lib/form-facts";
import { STATUS_PAGES, statusHref } from "@/lib/statuses";
import { PAID_PLANS_LIVE, PASS_MONTHS, PLANS, PREMIUM_CASE_NOTE, planPrice } from "@/lib/billing/plans";
import { SITE_SUMMARY } from "@/lib/seo";
import { cutoffAt, cutoffText, lineName, monthName, VB_CHECKED, VB_FIRST, VB_LATEST, VB_LINES } from "@/lib/visa-bulletin";
import { CIVICS_CHECKED } from "@/lib/civics";
import { NATURALIZATION_CHECKED } from "@/lib/naturalization";
import { OPT_CHECKED } from "@/lib/opt-dates";
import { PUBLIC_TOOL_LIST } from "@/lib/public-tools";

/**
 * llms.txt (https://llmstxt.org): a plain summary of the site for AI assistants.
 * Built from the same content as the pages, so it stays in step with them.
 */
const url = (path: string) => `${COMPANY.siteUrl}${path}`;

export function GET() {
  const lines = [
    "# TrackMyUSCIS",
    "",
    `> ${SITE_SUMMARY} With a free account, people save their U.S. Citizenship and Immigration Services (USCIS) receipt numbers and see each case's current status and history, checked with the official USCIS Case Status API, and USCIS's own estimate for the case.${PAID_PLANS_LIVE ? " An optional paid plan adds an estimate of when a decision is likely from real decided cases, email alerts and steps for a late case." : ""} The site also explains every case status, each form's fee, documents and steps, and the official processing time for every form and office, in plain English. It is not affiliated with USCIS or the U.S. government and does not give legal advice; USCIS notices and uscis.gov are the official source.`,
    "",
    "Key facts:",
    "- A USCIS receipt number is 13 characters: a 3-letter office code (such as IOE, MSC, EAC, WAC, LIN, SRC) followed by 10 digits. It is printed on the receipt notice, Form I-797C.",
    `- Case tracking is free and needs an account: saved receipt numbers are checked with USCIS about once a day and the dashboard shows the status and its history.${PAID_PLANS_LIVE ? "" : " Email alerts for status changes are not switched on yet."}`,
    "- Free with every saved case: USCIS's estimate (the time within which USCIS finishes 80% of cases of that form, kind and office, counted from the day USCIS received the case) and whether the case is past the date USCIS posts for asking about a late case.",
    ...(PAID_PLANS_LIVE
      ? [
          `- A paid plan is optional. It adds an email when the status changes, steps for a case that is past USCIS's normal time, and TrackMyUSCIS's own estimate from real decided cases (the dates by which half, and 9 in 10, of matching cases were approved, and the chance of a decision in the next 30 and 90 days).`,
          `- Plan prices: ${PLANS.pass.name} ${planPrice("pass")} once for one case, covered until USCIS decides it, for up to ${PASS_MONTHS} months; ${PLANS.monthly.name} ${planPrice("monthly")} a month for one case; ${PLANS.family.name} ${planPrice("family")} once for ${PLANS.family.cases} cases. ${PREMIUM_CASE_NOTE}`,
          "- Approval charts require 30 matching approvals in the last 12 months. Separate decision predictions can use one to ten recent matching cases. They are general information, not a promise about any case.",
        ]
      : []),
    "- The quick receipt number check on the home page needs no account and runs in the browser; that number is not sent to TrackMyUSCIS or stored, and the check does not show a status.",
    `- Official case status: ${USCIS_CASE_STATUS}`,
    `- Official processing times: ${USCIS_PROCESSING_TIMES}`,
    "- Only licensed attorneys and DOJ-accredited representatives may give immigration legal advice.",
    "",
    "## Tools",
    "",
    `- [Case tracker](${url("/sign-up")}): Free account that saves USCIS receipt numbers and shows each case's current status and history, checked about once a day.`,
    `- [Receipt number check](${url("/#track")}): Checks a USCIS receipt number's format and tells you which office issued it. No account needed.`,
    ...(PAID_PLANS_LIVE
      ? [
          `- [Case alerts and estimates](${url("/alerts")}): What a saved case shows for free and what a plan adds: email alerts when the status changes, steps for a late case and decision-date estimates from real cases.`,
          `- [Pricing](${url("/pricing")}): Free tracking, and the price of each plan.`,
        ]
      : []),
    `- [How our estimates work](${url("/estimates")}): Where the decision dates and percentages on a case's page come from (USCIS's posted processing times and real decided cases), the rules for matching cases, the 30-case minimum and what the estimates can't tell you.`,
    `- [Processing times](${url("/processing-times")}): The official USCIS processing time for each form, category and office, read every month, and how to read the number.`,
    `- [Visa Bulletin priority date checker](${url("/visa-bulletin")}): Enter a category, country and priority date to see whether it is current under the final action and dates for filing charts of the newest Visa Bulletin (${monthName(VB_LATEST)}), and in which bulletins since ${monthName(VB_FIRST)} it was. Also lists every cut-off in the newest bulletin. Official dates only, no predictions.`,
    `- [Citizenship test practice](${url("/citizenship-test")}): USCIS's official civics questions and answers for the 2025 test (128 questions; up to 20 asked, 12 right to pass) and the 2008 test (100 questions; up to 10 asked, 6 to pass), with a practice test that stops the way the interview does, flash cards, the 65/20 questions, and the official reading and writing word lists. Answers that change with elections checked against USCIS on ${CIVICS_CHECKED}.`,
    `- [Citizenship date calculator](${url("/citizenship-date-calculator")}): Enter a green card date, the 5-year or 3-year (spouse of a U.S. citizen) path and trips abroad to get the first day Form N-400 can be filed: 90 days before the green card anniversary, no earlier than 3 years of marriage to a citizen on the spouse path, with at least 913 (5-year) or 548 (3-year) days in the U.S., and with trips of more than 180 days or a year or more handled as the USCIS Policy Manual describes. Travel days count as days in the U.S. Worked out in the browser. Rules checked ${NATURALIZATION_CHECKED}.`,
    `- [OPT and STEM OPT date calculator](${url("/opt-date-calculator")}): Enter an F-1 program end date (and, if chosen, an OPT start date) to get every post-completion OPT date under 8 CFR 214.2(f): the Form I-765 filing window (90 days before to 60 days after the program end date, and within 30 days of the DSO recommendation), the start-date range (up to 60 days after), the 12-month end date (never past 14 months after the program end), the 90th day without a job and the 60 days after OPT. Optionally adds the 24-month STEM OPT extension: its filing window (up to 90 days before OPT ends), the 180-day work extension while pending, validation reports every 6 months, the Form I-983 evaluation and the 150-day unemployment limit. The July 17, 2026 rule that shortened these to 30 days was vacated by a court on November 16, 2026. Worked out in the browser. Rules checked ${OPT_CHECKED}.`,
    ...PUBLIC_TOOL_LIST.map((t) => `- [${t.name}](${url(t.path)}): ${t.llms}`),
    `- [Find an immigration lawyer](${url("/lawyers")}): A directory of license-checked immigration attorneys and DOJ-accredited representatives, searchable by state or city and kind of case, plus where to find free or low-cost legal help and how to check that a lawyer is real. Attorneys are checked with their state bar and representatives on the DOJ roster before a listing appears. Each lawyer has a profile page with their first-consultation fee, how they meet clients (video, phone, in person), office address, languages, education, memberships, the bar record we checked (standing, admission date and public discipline) and reviews from TrackMyUSCIS members, which are checked before they are published.`,
    `- [Case statuses explained](${url("/status-explained")}): Plain-English meaning of each common USCIS case status, what to do and what usually comes next. Each status has its own page.`,
    "",
    "## Processing times by form",
    "",
    `Official USCIS times (80% of cases finished within), read for every office on ${PT_CHECKED}:`,
    ...PT_FORMS.map((p) => `- [Form ${p.form.form} processing time](${url(`/processing-times/${p.form.slug}`)}): ${rangeSummary(p)}.`),
    "",
    "## Visa Bulletin dates by category and country",
    "",
    `Every final action date and date for filing since ${monthName(VB_FIRST)}, read from the State Department on ${VB_CHECKED}. ${monthName(VB_LATEST)} final action dates:`,
    ...VB_LINES.map((l) => `- [${lineName(l.category, l.country)} priority date](${url(`/visa-bulletin/${l.slug}`)}): ${cutoffText(cutoffAt("final", l.category.id, l.country.id))}.`),
    "",
    "## Processing times by field office",
    "",
    ...PT_OFFICE_FORMS.flatMap((p) => {
      const pages = officePages(p);
      return [
        `Form ${p.form.form} has a page for each of ${pages.length} USCIS field offices at ${url(`/processing-times/${p.form.slug}/`)}<office>, for example:`,
        ...pages.filter((o) => ["new-york-city-ny", "los-angeles-ca", "houston-tx", "chicago-il", "miami-fl", "seattle-wa"].includes(o.slug)).map((o) => `- [Form ${p.form.form} processing time in ${o.name}](${url(`/processing-times/${p.form.slug}/${o.slug}`)})`),
        "",
      ];
    }),
    "",
    "## USCIS forms",
    "",
    `Fees are from the USCIS Fee Schedule (Form G-1055), edition ${FEE_SCHEDULE_EDITION}.`,
    ...FORMS.map((f) => {
      const fee = feeSentence(f.slug);
      const facts = FORM_FACTS[f.slug];
      return `- [Form ${f.form}: ${f.title}](${url(`/forms/${f.slug}`)}): ${f.about}${fee ? ` General filing fee: ${fee}.` : ""}${facts ? ` Current edition: ${facts.edition}.` : ""}`;
    }),
    "",
    "## Guides",
    "",
    ...GUIDES.map((g) => `- [${g.title}](${url(`/guides/${g.slug}`)}): ${g.summary}`),
    `- [Avoid immigration scams](${url("/scams")}): ${LEGAL_DOCS.scams.summary}`,
    "",
    "## Blog",
    "",
    ...BLOG_POSTS.map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)}): ${p.answer}`),
    "",
    "## Answers",
    "",
    ...ANSWERS.map((a) => `- [${a.question}](${url(`/answers/${a.slug}`)}): ${a.short}`),
    "",
    "## Case statuses",
    "",
    ...STATUS_PAGES.map((s) => `- [${s.name}](${url(statusHref(s))}): ${s.short ?? s.meaning}`),
    "",
    "## Common questions",
    "",
    ...FAQ.flatMap((q) => [`- ${q.q} ${q.a}`]),
    "",
    "## Optional",
    "",
    `- [About](${url("/about")}): What TrackMyUSCIS does, where its information comes from and how it is paid for${PAID_PLANS_LIVE ? " (optional plans for people following a case, and a flat fee from lawyers listed in the directory)" : ""}.`,
    `- [Contact](${url("/contact")}): ${COMPANY.email.support}`,
    `- [List your immigration practice](${url("/lawyers/join")}): For lawyers. Licensed immigration attorneys and DOJ-accredited representatives can apply to be listed in the TrackMyUSCIS lawyer directory. ${DIRECTORY.freeAtLaunch ? `Free while the directory is launching, then a flat ${directoryFee}.` : `A flat ${directoryFee}.`} It is an advertising fee, never a fee per client or a share of legal fees, and every license is checked before a listing appears.`,
    ...POLICY_ORDER.map((k) => `- [${LEGAL_DOCS[k].title}](${url(`/${k}`)}): ${LEGAL_DOCS[k].summary}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
