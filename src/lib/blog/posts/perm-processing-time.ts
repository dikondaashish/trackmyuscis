/**
 * Facts read 2026-12-01, reread 2026-12-19: U.S. Department of Labor, flag.dol.gov/processingtimes.
 * - PERM processing times as of 11/30/2026 (10/31/2026 had the same averages), analyst review queue, average calendar days for
 *   determinations in the last 30 days (300), 90 days (315) and 180 days (360). Audit and supervised
 *   recruitment queues aren't presented.
 * - Prevailing wage determinations as of 11/30/2026: PERM requests filed in August 2026 (OEWS) and
 *   July 2026 (non-OEWS) were being processed; PERM redeterminations September 2026, Center Director
 *   reviews September 2026; remaining PERM requests by receipt month: August 5,090, September 14,365,
 *   October 13,123, November 11,199.
 * - Update schedule: end of the first work week of each month.
 * The six-year H-1B link comes from the USCIS H-1B page (see h1b-extension-6-year-limit).
 * PERM_AS_OF and the numbers change monthly: reread the page and update them together.
 * Demand: "perm processing time" 10K–100K a month.
 */
import cover from "@/assets/blog/perm-processing-time.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const PERM_AS_OF = "November 30, 2026";

export const permProcessingTime: BlogPost = {
  slug: "perm-processing-time",
  title: "PERM processing time: how long labor certification takes right now",
  seoTitle: "PERM Processing Time: Current DOL Numbers",
  description:
    "The Department of Labor's current PERM processing time, how long the prevailing wage step takes, how to read the numbers and what you can do while you wait.",
  topic: "Employment-based",
  published: "2026-12-01",
  author: "charlie",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A woman at an office desk studies a monitor showing a bar chart and a step timeline, with a wall calendar and a stack of folders nearby",
  },
  answer: `The Department of Labor reports that PERM applications decided in the 30 days before ${PERM_AS_OF} took an average of 300 calendar days in its analyst review queue, about 10 months. Before that step, the employer needs a prevailing wage determination: at the end of October the department was processing PERM wage requests filed in August 2026. PERM is handled by the Department of Labor, not USCIS, so it has no USCIS receipt number.`,
  takeaways: [
    `PERM analyst review: **300 calendar days** on average for cases decided in the 30 days to ${PERM_AS_OF}.`,
    "Over the last 90 days the average was 315 days, and over the last 180 days it was 360: the more recent the period, the lower the average.",
    "Prevailing wage step: the department was processing PERM requests filed in August 2026 (July 2026 for non-standard wage sources).",
    "The Department of Labor updates these numbers in the first work week of each month.",
    "Only your employer or its attorney can see the case. You can't check PERM in USCIS Case Status Online.",
  ],
  sections: [
    {
      id: "current-time",
      heading: "The current PERM processing time",
      blocks: [
        {
          kind: "table",
          caption: `PERM processing times, analyst review, as of ${PERM_AS_OF}`,
          head: ["Cases decided in the", "Average calendar days", "Roughly"],
          rows: [
            ["Last 30 days", "300", "10 months"],
            ["Last 90 days", "315", "10½ months"],
            ["Last 180 days", "360", "12 months"],
          ],
          note: "Source: U.S. Department of Labor, [Processing times](https://flag.dol.gov/processingtimes). The months column is our conversion at 30 days a month.",
        },
        "These are averages for cases that went through analyst review, the normal path. The department says it doesn't publish times for the audit and supervised recruitment queues, because those cases are a very small share of the workload. If your case is audited, expect it to take longer than these numbers.",
        {
          kind: "callout",
          tone: "info",
          title: "An average, not a deadline",
          text: "USCIS's times show how long 80% of cases took. The Department of Labor's PERM number is an average, so plenty of cases took longer than it. Use it to plan, not to count down.",
        },
      ],
    },
    {
      id: "prevailing-wage",
      heading: "The prevailing wage step comes first",
      blocks: [
        { kind: "callout", tone: "warning", title: "Higher wage levels from February 9, 2027", text: "DOL's final rule of December 11, 2026 raises all four prevailing wage levels for PERM wage requests filed on or after February 9, 2027 (Level I to the 34th percentile, Level IV to the 88th). Wage determinations already issued aren't reopened. See [the new wage levels](/blog/h1b-prevailing-wage-levels-2027)." },
        "Before filing PERM, the employer asks the Department of Labor what the job must pay. That's the prevailing wage determination. The department publishes which filing month it has reached:",
        {
          kind: "table",
          caption: `Prevailing wage determinations for PERM, as of ${PERM_AS_OF}`,
          head: ["Type of request", "The department is processing requests filed in"],
          rows: [
            ["Standard wage data (OEWS)", "August 2026"],
            ["Other wage sources (non-OEWS)", "July 2026"],
            ["Redeterminations", "September 2026"],
            ["Center Director reviews", "September 2026"],
          ],
          note: "Source: U.S. Department of Labor, Processing times. The department notes it may still be finishing some requests filed before the month shown.",
        },
        "At the end of November the department still had 5,090 PERM wage requests from August, 14,365 from September, 13,123 from October and 11,199 from November waiting. A request filed in August that is being worked on at the end of November has waited three to four months.",
      ],
    },
    {
      id: "whole-timeline",
      heading: "Where PERM sits in the green card timeline",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Prevailing wage determination",
              text: "The employer asks the Department of Labor for the required wage.",
            },
            {
              title: "Recruitment",
              text: "The employer advertises the job to test the U.S. labor market. This step has its own waiting periods set by the labor certification rules.",
            },
            {
              title: "PERM application",
              text: "The employer files the labor certification application with the Department of Labor. This is the step the 300-day figure measures.",
            },
            {
              title: "I-140 petition",
              text: "With a certified PERM, the employer files Form I-140 with USCIS. From here the case has a USCIS receipt number. See [I-140 status](/blog/i-140-status-check).",
            },
            {
              title: "Green card application",
              text: "When your priority date is current in the Visa Bulletin, you file Form I-485 or go through a consulate. See [I-485 status](/blog/i-485-status-check).",
            },
          ],
        },
      ],
    },
    {
      id: "check",
      heading: "How to check your PERM status",
      blocks: [
        "PERM is the employer's application to the Department of Labor. You don't get a receipt number of your own, and USCIS Case Status Online doesn't cover it. Ask your employer's HR team or immigration attorney for:",
        [
          "The date the prevailing wage request was filed and when it was issued.",
          "The date the PERM application was filed. Compare it with the times above.",
          "Whether the case is in analyst review or has been selected for audit.",
        ],
        "Once the I-140 is filed, you can follow that part yourself. [Track your case](/#track) with the I-140 receipt number.",
      ],
    },
    {
      id: "while-waiting",
      heading: "What the wait means for your H-1B",
      blocks: [
        "A slow PERM matters most if you're near the six-year H-1B limit. USCIS says you may be eligible for H-1B extensions beyond the sixth year once at least 365 days have passed since a labor certification was filed for you. So the PERM filing date starts an important clock. See [H-1B extension and the 6-year limit](/blog/h1b-extension-6-year-limit).",
        {
          kind: "callout",
          tone: "tip",
          title: "Ask early",
          text: "The wage step and PERM together currently take around a year before the I-140 can even be filed. If you're on an H-1B, ask your employer to start well before your sixth year.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How long does PERM take in 2026?",
      a: `The Department of Labor reports an average of 300 calendar days in analyst review for cases decided in the 30 days before ${PERM_AS_OF}. Before that, the department was processing prevailing wage requests filed in August 2026.`,
    },
    {
      q: "Is PERM getting faster?",
      a: "On the department's own numbers, yes: the average was 360 days over the last 180 days, 315 over the last 90 and 300 over the last 30.",
    },
    {
      q: "How do I check my PERM case status?",
      a: "You can't check it yourself. PERM is filed by your employer with the Department of Labor, so ask your employer or its attorney. USCIS Case Status Online only covers USCIS forms.",
    },
    {
      q: "How long does a prevailing wage determination take?",
      a: `As of ${PERM_AS_OF}, the Department of Labor was processing PERM wage requests filed in August 2026, or July 2026 for non-OEWS wage sources.`,
    },
    {
      q: "What if my PERM is audited?",
      a: "The Department of Labor doesn't publish a time for audited cases. It says only that they are a very small share of its PERM workload.",
    },
    {
      q: "How often are PERM processing times updated?",
      a: "The Department of Labor updates them at the end of the first work week of each month, with data to the first of that month.",
    },
  ],
  sources: [STATUS_SRC.permTimes, STATUS_SRC.h1b],
  links: [
    { href: "/blog/h1b-prevailing-wage-levels-2027", label: "New H-1B and PERM wage levels from February 9, 2027" },
    { href: "/blog/i-140-status-check", label: "I-140 status: how to check it" },
    { href: "/blog/h1b-extension-6-year-limit", label: "H-1B extension and the 6-year limit" },
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/blog/december-2026-visa-bulletin", label: "December 2026 Visa Bulletin: every date and what moved" },
  ],
};
