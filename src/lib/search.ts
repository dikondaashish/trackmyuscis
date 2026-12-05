/**
 * Site search index, built on the server from the same content the pages use, so a new
 * form, answer or guide is searchable as soon as it is added.
 */
import { ANSWERS } from "@/lib/answers";
import { BLOG_POSTS } from "@/lib/blog";
import { FAQ, FORMS, GUIDES } from "@/lib/content";
import { FORM_FACTS } from "@/lib/form-facts";
import { STATUS_PAGES, statusHref } from "@/lib/statuses";
import { formatTime, PT_FORMS, PT_OFFICE_PAGES, rangeSummary } from "@/lib/processing-times";
import { cutoffAt, cutoffText, lineName, monthName, VB_LATEST, VB_LINES } from "@/lib/visa-bulletin";
import { PUBLIC_TOOL_LIST } from "@/lib/public-tools";

export type SearchKind = "Status" | "Form" | "Answer" | "Guide" | "Article" | "Help" | "Page";

export type SearchEntry = {
  kind: SearchKind;
  title: string;
  /** One or two sentences shown under the title. */
  text: string;
  href: string;
  /** Extra words that should find this entry but are not shown. */
  more: string;
};

/** Tool and help pages that have no entry of their own in the content lists. */
const PAGES: SearchEntry[] = [
  {
    kind: "Page",
    title: "Case alerts and estimates",
    text: "What a saved case shows for free, and what a plan adds: an email when the status changes, steps for a late case and estimates from real cases.",
    href: "/alerts",
    more: "email alert notification notify plan pass monthly decision date prediction late delayed",
  },
  {
    kind: "Page",
    title: "How our estimates work",
    text: "Where the decision dates and percentages on a case's page come from, the rules behind them and their limits.",
    href: "/estimates",
    more: "estimate prediction predicted decision date real cases method chance odds how long",
  },
  {
    kind: "Page",
    title: "USCIS processing times",
    text: "How to check how long USCIS is taking for your form and office, and what the numbers mean.",
    href: "/processing-times",
    more: "how long wait delay office service center field office case inquiry",
  },
  {
    kind: "Page",
    title: "Find a lawyer",
    text: "Where to find a licensed immigration attorney or an accredited representative, including free and low-cost help.",
    href: "/lawyers",
    more: "attorney legal help pro bono accredited representative nonprofit",
  },
  {
    kind: "Page",
    title: "List your immigration practice",
    text: "For attorneys and DOJ-accredited representatives: apply to be listed in the lawyer directory. Free during launch.",
    href: "/lawyers/join",
    more: "lawyer directory join apply listing fee advertise attorney accredited representative",
  },
  {
    kind: "Page",
    title: "Avoid immigration scams",
    text: "Rules to avoid immigration scams, the warning signs, and where to report a scam.",
    href: "/scams",
    more: "fraud notario fake phone call payment report ftc",
  },
  {
    kind: "Page",
    title: "Check a receipt number",
    text: "Check that a receipt number is written correctly and see which USCIS office issued it. To see its status, save it in a free account.",
    href: "/#track",
    more: "track case tracker decode prefix office",
  },
];

export function buildSearchIndex(): SearchEntry[] {
  return [
    ...STATUS_PAGES.map((s) => ({
      kind: "Status" as const,
      title: s.name,
      text: s.meaning,
      href: statusHref(s),
      more: ["case status meaning", ...(s.alsoShownAs ?? []), ...(s.faq ?? []).map((f) => f.q)].join(" "),
    })),
    ...ANSWERS.map((a) => ({
      kind: "Answer" as const,
      title: a.question,
      text: a.short,
      href: `/answers/${a.slug}`,
      more: [a.topic, a.seoTitle ?? "", ...a.sections.map((s) => s.heading)].join(" "),
    })),
    ...FORMS.map((f) => ({
      kind: "Form" as const,
      title: `Form ${f.form}: ${f.title}`,
      text: f.about,
      href: `/forms/${f.slug}`,
      more: [f.label, "fee cost documents checklist who files edition", FORM_FACTS[f.slug]?.who ?? "", ...f.sections.map((s) => s.heading), ...f.milestones].join(" "),
    })),
    ...PT_FORMS.map((p) => ({
      kind: "Page" as const,
      title: `Form ${p.form.form} processing time`,
      text: `Official USCIS time: ${rangeSummary(p)}.`,
      href: `/processing-times/${p.form.slug}`,
      more: `how long wait ${p.form.label} ${p.form.title} office field office service center ${p.categories.map((c) => c.name).join(" ")}`,
    })),
    ...PT_OFFICE_PAGES.map((o) => ({
      kind: "Page" as const,
      title: `Form ${o.p.form.form} processing time in ${o.name}`,
      text: `Official USCIS time at this field office: ${formatTime(o.office)}.`,
      href: `/processing-times/${o.p.form.slug}/${o.slug}`,
      more: `how long wait field office ${o.p.form.label} ${o.category.name}`,
    })),
    {
      kind: "Page" as const,
      title: "Visa Bulletin priority date checker",
      text: `Check whether your priority date is current in the ${monthName(VB_LATEST)} Visa Bulletin, with every cut-off since January 2023.`,
      href: "/visa-bulletin",
      more: "visa bulletin priority date current final action dates for filing green card wait line eb1 eb2 eb3 eb5 f1 f2a f2b f3 f4 india china mexico philippines",
    },
    {
      kind: "Page" as const,
      title: "Citizenship test practice",
      text: "Practice the civics test with all 128 official questions: a practice test that runs like the interview, flash cards, and the reading and writing words.",
      href: "/citizenship-test",
      more: "citizenship test civics test naturalization test n-400 interview 100 questions 128 questions 2025 2008 65/20 flash cards practice quiz reading writing vocabulary english test",
    },
    {
      kind: "Page" as const,
      title: "When can I apply for citizenship?",
      text: "Find the first day you can file Form N-400: 90 days before your green card anniversary, with your days in the U.S. and trips abroad counted the way USCIS counts them.",
      href: "/citizenship-date-calculator",
      more: "citizenship date calculator n-400 early filing calculator eligibility naturalization when can i apply 5 years 3 years spouse married continuous residence physical presence 913 days 548 days trips abroad 6 months one year",
    },
    {
      kind: "Page" as const,
      title: "OPT and STEM OPT dates",
      text: "When to apply for OPT, when it ends, your 90 days without a job and every STEM OPT extension deadline, from your program end date.",
      href: "/opt-date-calculator",
      more: "opt date calculator opt calculator stem opt calculator f-1 student i-765 c3b c3c filing window 90 days before 60 days after program end date i-20 start date end date unemployment days 150 days 180 day extension grace period cap-gap i-983 validation report",
    },
    ...PUBLIC_TOOL_LIST.map((t) => ({ kind: "Page" as const, title: t.name, text: t.description, href: t.path, more: t.keywords })),
    ...VB_LINES.map((l) => ({
      kind: "Page" as const,
      title: `${lineName(l.category, l.country)} priority date`,
      text: `Final action date in the ${monthName(VB_LATEST)} bulletin: ${cutoffText(cutoffAt("final", l.category.id, l.country.id))}.`,
      href: `/visa-bulletin/${l.slug}`,
      more: `visa bulletin priority date ${l.category.code} ${l.category.code.replace("-", "")} ${l.category.name} ${l.country.label} ${l.country.id === "row" ? "row rest of world all countries" : ""}`,
    })),
    ...GUIDES.map((g) => ({
      kind: "Guide" as const,
      title: g.title,
      text: g.summary,
      href: `/guides/${g.slug}`,
      more: [g.seoTitle ?? "", ...g.sections.map((s) => s.heading)].join(" "),
    })),
    ...BLOG_POSTS.map((p) => ({
      kind: "Article" as const,
      title: p.title,
      text: p.description,
      href: `/blog/${p.slug}`,
      more: [p.topic, p.seoTitle ?? "", ...p.sections.map((s) => s.heading), ...p.faq.map((f) => f.q)].join(" "),
    })),
    ...FAQ.map((f) => ({ kind: "Help" as const, title: f.q, text: f.a, href: "/help", more: "help center" })),
    ...PAGES,
  ];
}
