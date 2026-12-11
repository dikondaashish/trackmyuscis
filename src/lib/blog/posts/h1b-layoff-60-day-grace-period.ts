/**
 * Facts read 2026-12-01:
 * - 8 CFR 214.1(l)(2), read in the most recent CFR edition on govinfo.gov (ecfr.gov blocks automated
 *   reads): up to 60 consecutive days or until the end of the validity period, whichever is shorter,
 *   once during each authorized validity period; DHS may eliminate or shorten it; no work unless
 *   otherwise authorized.
 * - USCIS "Options for Nonimmigrant Workers Following Termination of Employment". USCIS has moved this
 *   page to its archive ("out of date ... some of the content may still be useful", last updated
 *   01/24/2025). The post says so and leans on the regulation and the current H-1B page for the rules.
 * - USCIS H-1B specialty occupations page (current): portability, return transportation, the 6-year
 *   limit, and the alerts about the $100,000 payment (who it covers; the June 8, 2026 court order
 *   vacating the guidance; the First Circuit denying a stay on July 24, 2026).
 * Demand: "h1b grace period" 1K–10K a month; "h1b layoff" searches follow layoff news.
 */
import cover from "@/assets/blog/h1b-layoff-60-day-grace-period.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bLayoffGracePeriod: BlogPost = {
  slug: "h1b-layoff-60-day-grace-period",
  title: "Laid off on H-1B: the 60-day grace period and your options",
  seoTitle: "H-1B Layoff: 60-Day Grace Period and Your Options",
  description:
    "Laid off on an H-1B? You have up to 60 days. When the clock starts, whether you can work, and your options: a new employer, a change of status, or leaving.",
  topic: "Employment-based",
  published: "2026-12-01",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A man at a home desk circles a day on a wall calendar with one week shaded, beside a laptop showing job cards and a box of belongings on the floor",
  },
  answer:
    "If you lose your job on an H-1B, the regulations give you up to 60 consecutive days, or until your authorized stay ends if that's sooner, during which you're still treated as in status. You can't work during that time. You can stay longer if, before the 60 days end, a new employer files an H-1B petition for you or you file to change status, apply for a green card, or apply for a compelling circumstances work permit.",
  takeaways: [
    "The grace period is **up to 60 consecutive days**, or until your I-94 date, whichever comes first.",
    "USCIS has said the clock starts the day after employment ends, usually based on the last day you're paid.",
    "You can't work during the grace period unless you have another work authorization.",
    "With H-1B portability you can start a new job as soon as the new employer properly files the petition.",
    "The grace period also covers your H-4 spouse and children.",
  ],
  sections: [
    {
      id: "the-rule",
      heading: "What the 60-day grace period is",
      blocks: [
        { kind: "callout", tone: "warning", title: "DHS has proposed ending this grace period", text: "On September 11, 2026, DHS proposed removing the 60-day grace period for E, H-1B, H-1B1, L-1, O-1 and TN workers. It isn't final, so the grace period still applies today. See [the 60-day grace period proposal](/blog/h1b-60-day-grace-period-proposal)." },
        "The rule is in the federal regulations at 8 CFR 214.1(l)(2). It says a worker in H-1B status, and their dependents, won't be treated as having failed to maintain status only because the job ended, for up to 60 consecutive days or until the end of the authorized validity period, whichever is shorter.",
        {
          kind: "table",
          caption: "The H-1B grace period in the regulation",
          head: ["Question", "What the rule says"],
          rows: [
            ["How long?", "Up to 60 consecutive days, or until the authorized validity period ends, whichever is shorter"],
            ["How often?", "Once during each authorized validity period"],
            ["Is it guaranteed?", "No. DHS may eliminate or shorten it as a matter of discretion"],
            ["Can you work?", "No, unless you're otherwise authorized to work"],
            ["Who else is covered?", "Your dependents, such as an H-4 spouse and children"],
            ["Other statuses covered", "E-1, E-2, E-3, H-1B1, L-1, O-1 and TN"],
          ],
          note: "Source: [8 CFR 214.1(l)(2)](https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/section-214.1).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "About USCIS's guidance page",
          text: "USCIS explained these options on a page it has since moved to its archive, with a note that the content is out of date but may still be useful. The regulation itself hasn't moved. Where this post relies on the archived page, it says so. Confirm your own plan with a licensed immigration attorney. [Find an immigration lawyer](/lawyers).",
        },
      ],
    },
    {
      id: "clock",
      heading: "When the 60 days start",
      blocks: [
        "On its archived guidance page, USCIS said the grace period starts the day after termination of employment, which is typically determined by the last day for which a salary or wage is paid.",
        [
          "**You don't apply for it.** USCIS said it decides whether the grace period applied when it reviews your next filing, such as a new employer's petition or a change of status application.",
          "**Your I-94 can cut it short.** If your authorized stay ends in 30 days, you have 30 days, not 60.",
          "**It can apply again later.** USCIS said that if a new employer's petition is approved with a new validity period and you later lose that job too, you may be eligible for another grace period.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Write the date down",
          text: "Ask your employer in writing for your last paid day, count 60 days from the day after it, and compare that with the date on your I-94. Plan around the earlier of the two.",
        },
      ],
    },
    {
      id: "options",
      heading: "Your options before the 60 days end",
      blocks: [
        "USCIS listed four actions that, if taken within the grace period, can let you stay in a period of authorized stay beyond 60 days:",
        {
          kind: "steps",
          items: [
            {
              title: "A new employer files an H-1B petition",
              text: "This is the most common route. The new employer files Form I-129 for you before your grace period ends. See the next section for when you can start working.",
            },
            {
              title: "Apply to change status",
              text: "You file to move to another nonimmigrant status you qualify for. USCIS said an application filed on time stops unlawful presence from building up while it's pending, as long as you kept your status before filing and don't work without authorization.",
            },
            {
              title: "Apply for a green card (adjustment of status)",
              text: "Possible only if you're eligible and a visa is available to you now. See [Form I-485](/forms/i-485) and the [December 2026 Visa Bulletin](/blog/december-2026-visa-bulletin).",
            },
            {
              title: "Apply for a compelling circumstances work permit",
              text: "USCIS said workers with an approved [Form I-140](/forms/i-140) who don't have a visa available under the Visa Bulletin, and who face compelling circumstances, may be eligible for a work permit valid for up to one year. USCIS called it a discretionary stopgap measure.",
            },
          ],
        },
        "If none of these is filed in time, USCIS said the worker and their dependents may need to leave the United States within the 60 days, or by the end of their authorized stay if that's sooner.",
      ],
    },
    {
      id: "new-employer",
      heading: "Changing employers: when you can start work",
      blocks: [
        "USCIS's current H-1B page explains portability, the rule that lets you move to a new H-1B employer without waiting for approval:",
        [
          "**Start date.** You may begin working for the new employer as soon as they properly file a non-frivolous Form I-129 for you, or on the start date requested in that petition, whichever is later.",
          "**Conditions.** You must not have worked without authorization since your last admission, and the new petition must be filed before your period of authorized stay expires.",
          "**While it's pending.** USCIS says your employment is authorized until it makes a decision on the petition.",
          "**If it's denied.** Your authorization to work based on portability ends with the denial.",
        ],
        "Once the petition is filed, the new employer gets a receipt number. Use it to follow the case: see [how to check your H-1B case status](/blog/h1b-case-status).",
        {
          kind: "callout",
          tone: "warning",
          title: "The $100,000 payment",
          text: "USCIS says the $100,000 payment from the September 2025 proclamation, which a September 2026 proclamation extended until September 21, 2027, applies to certain petitions for people who are outside the United States without a valid H-1B visa, or that request consular or port-of-entry notification. USCIS also reports that a federal court vacated its guidance on the payment on June 8, 2026, that it is complying with that order, and that it still plans to collect the payment if the order is lifted. Ask the new employer's attorney how this applies to your petition on the day it's filed.",
        },
      ],
    },
    {
      id: "leaving",
      heading: "If you decide to leave the U.S.",
      blocks: [
        "USCIS's H-1B page says your employer is liable for the reasonable costs of your return transportation if they terminate your employment before the end of your period of authorized stay. That doesn't apply if you resign voluntarily.",
        "Leaving doesn't use up your H-1B time. USCIS's H-1B page describes a total period of admission of generally six years, with extensions beyond that for some workers whose green card cases are in progress.",
      ],
    },
    {
      id: "green-card",
      heading: "If you have a green card case in progress",
      blocks: [
        [
          "**Approved I-140.** An approved I-140 holds your priority date. After 180 days of approval it generally stays valid even if the employer withdraws it. See our [I-140 status guide](/blog/i-140-status-check).",
          "**Pending I-485 for 180 days or more.** USCIS said a worker whose I-485 has been pending at least 180 days, with a valid underlying I-140, can move that petition to a new job offer in the same or a similar occupation.",
          "**Still in PERM or with a pending I-140.** Talk to an attorney before you assume anything carries over. This is the stage where a layoff changes the most.",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "How long can I stay in the U.S. after an H-1B layoff?",
      a: "Up to 60 consecutive days, or until your authorized stay ends, whichever is shorter, under 8 CFR 214.1(l)(2). You can stay longer if a qualifying petition or application is filed for you before that time runs out.",
    },
    {
      q: "When does the H-1B 60-day grace period start?",
      a: "USCIS has said it starts the day after employment ends, which is typically determined by the last day for which a salary or wage is paid.",
    },
    {
      q: "Can I work during the grace period?",
      a: "No. The regulation says you may not work during the grace period unless you're otherwise authorized. With portability, you can start a new H-1B job once the new employer properly files the petition.",
    },
    {
      q: "Do I have to apply for the 60-day grace period?",
      a: "No. USCIS has said it decides whether the grace period applied when it reviews your next filing, such as a new employer's petition or a change of status application.",
    },
    {
      q: "Does the grace period cover my H-4 spouse?",
      a: "Yes. The regulation covers the worker and their dependents.",
    },
    {
      q: "Can I get the grace period more than once?",
      a: "The regulation allows it once during each authorized validity period. USCIS has said a new approved petition with a new validity period can make you eligible again.",
    },
  ],
  sources: [STATUS_SRC.h1bProclamationExtension, STATUS_SRC.gracePeriodRule, STATUS_SRC.h1b, STATUS_SRC.afterTermination, STATUS_SRC.i129],
  links: [
    { href: "/blog/h1b-60-day-grace-period-proposal", label: "DHS proposal to end the 60-day grace period" },
    { href: "/h1b-grace-period-calculator", label: "H-1B 60-day grace period calculator" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/forms/i-129", label: "Form I-129: petition for a nonimmigrant worker" },
    { href: "/blog/i-140-status-check", label: "I-140 status: what an approved petition does" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
