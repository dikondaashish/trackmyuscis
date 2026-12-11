/**
 * Facts read 2026-12-01: USCIS H-1B specialty occupations page, "Period of Stay" (up to 3 years, then
 * up to 3 more, 6 in total; 18-month validity for owners with a controlling interest; extensions
 * beyond the sixth year with an approved EB-1/EB-2/EB-3 petition and no visa available, in up to
 * 3-year steps, or after 365 days from a labor certification or immigrant petition filing, in up to
 * 1-year steps; the 1-year rule to apply for a green card once a visa is available).
 * 8 CFR 274a.12(b)(20), read in the most recent CFR edition on govinfo.gov: up to 240 days of work
 * with the same employer after status expires while a timely extension is pending, ending on denial.
 * USCIS premium processing page (15 business days; H-1B listed).
 * Processing times: saved USCIS data published November 20, 2026, checked November 24 (H-1B extension
 * of stay 11.5 months at Service Center Operations).
 * Demand: "h1b extension" 1K–10K a month.
 */
import cover from "@/assets/blog/h1b-extension-6-year-limit.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const h1bExtension: BlogPost = {
  slug: "h1b-extension-6-year-limit",
  title: "H-1B extension: the 6-year limit, going past it, and working while you wait",
  seoTitle: "H-1B Extension: 6-Year Limit and the 240-Day Rule",
  description:
    "How H-1B extensions work: the 6-year limit, extensions beyond it with a green card case, the 240-day rule while it's pending, and current processing times.",
  topic: "Employment-based",
  published: "2026-12-01",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A man at an office desk looks at a monitor showing a timeline of four filled blocks and three empty ones, with a desk calendar and a folder beside him",
  },
  answer:
    "An H-1B is generally granted for up to 3 years and can be extended for up to 3 more, 6 years in total. You can go past 6 years if you have an approved EB-1, EB-2 or EB-3 petition and no visa is available yet, or if at least 365 days have passed since your labor certification or immigrant petition was filed. If your employer files the extension on time, the regulations let you keep working for the same employer for up to 240 days after your status expires.",
  takeaways: [
    "The normal limit is **6 years**: up to 3 years, then an extension of up to 3 more.",
    "Past year 6 with an approved I-140 and no visa available: extensions of up to 3 years at a time.",
    "Past year 6 when 365 days have passed since PERM or the I-140 was filed: extensions of up to 1 year at a time.",
    "With a timely filed extension, you can keep working for the same employer for up to 240 days after your status expires.",
    "USCIS's posted time for H-1B extensions was **11.5 months** on November 24, 2026, which is longer than 240 days.",
  ],
  sections: [
    {
      id: "six-years",
      heading: "The 6-year limit",
      blocks: [
        "USCIS says an H-1B worker may generally be admitted for up to 3 years, and that this can generally be extended for up to 3 more, for a total of 6 years.",
        {
          kind: "table",
          caption: "H-1B period of stay",
          head: ["Stage", "How long"],
          rows: [
            ["First petition", "Up to 3 years"],
            ["First extension", "Up to 3 more years, 6 in total"],
            ["If you own more than 50% of the employer or control its votes", "The first petition and first extension are each limited to 18 months"],
            ["Beyond year 6", "Only with a green card case in progress (next section)"],
          ],
          note: "Source: USCIS, [H-1B specialty occupations](https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations).",
        },
        "Your employer files each extension on Form I-129. You can't file it yourself. Ask for the receipt number so you can follow it: see [how to check your H-1B case status](/blog/h1b-case-status).",
      ],
    },
    {
      id: "beyond-six",
      heading: "Two ways past the sixth year",
      blocks: [
        "Both depend on an employment-based green card case, so the earlier that case starts, the more room you have.",
        {
          kind: "table",
          caption: "H-1B extensions beyond the sixth year",
          head: ["", "Approved petition, no visa yet", "Case filed 365 days ago"],
          rows: [
            ["What you need", "An approved EB-1, EB-2 or EB-3 immigrant petition, and you'd qualify for the green card but for the per-country or worldwide visa limits", "At least 365 days since a labor certification was filed for you, or since an immigrant petition was filed for you"],
            ["Length of each extension", "Up to 3 years", "Up to 1 year"],
            ["What the employer shows", "That a visa isn't available on the date the H-1B petition is filed", "The filing date of the labor certification or petition"],
            ["When it stops", "When USCIS revokes the petition, or decides your green card or immigrant visa application", "When the labor certification, petition or green card application is denied, revoked, approved or closed"],
          ],
          note: "Source: USCIS, [H-1B specialty occupations](https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations), citing 8 CFR 214.2(h)(13)(iii)(D) and (E).",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one-year rule once a visa is available",
          text: "USCIS says you lose the 365-day extension if you don't file for adjustment of status or apply for an immigrant visa within 1 year of a visa becoming available to you. If your date stops being current during that year, a new 1-year period starts when it becomes current again. Watch your category in the [Visa Bulletin](/blog/december-2026-visa-bulletin).",
        },
        "The first route needs an approved I-140. See [what an approved I-140 does](/blog/i-140-status-check).",
      ],
    },
    {
      id: "240-days",
      heading: "Working while the extension is pending: the 240-day rule",
      blocks: [
        "The regulation at 8 CFR 274a.12(b)(20) covers workers whose status has expired but whose extension was filed on time. It says they're authorized to continue employment with the same employer for up to 240 days, starting the day their authorized stay expired.",
        [
          "**Same employer only.** The 240 days apply to continuing with the employer you already work for. A move to a new employer runs on [portability](/blog/h1b-transfer) instead.",
          "**Filed on time.** The extension has to be filed before your current status expires.",
          "**It ends on a denial.** If USCIS denies the extension before the 240 days are up, the work authorization ends when you're notified.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "240 days is about 8 months. The posted time is 11.5.",
          text: "USCIS's posted processing time for H-1B extension-of-stay petitions was 11.5 months for 80% of cases when we checked on November 24, 2026. That is longer than 240 days, so a case filed close to your expiry date can outlast the rule. Filing early and premium processing are the two ways employers avoid that gap.",
        },
      ],
    },
    {
      id: "processing-time",
      heading: "How long an extension takes",
      blocks: [
        {
          kind: "table",
          caption: "H-1B extension processing time (Form I-129)",
          head: ["Route", "Time"],
          rows: [
            ["Regular processing, extension of stay in the U.S.", "11.5 months (80% of cases)"],
            ["Premium processing", "Action within 15 business days"],
          ],
          note: "USCIS data published November 20, 2026, checked November 24, at Service Center Operations. See our [I-129 processing time page](/processing-times/i-129).",
        },
        "The employer requests premium processing with Form I-907. If USCIS misses the deadline, it refunds the premium fee. The fees are on USCIS's [fee schedule](https://www.uscis.gov/g-1055). A covered employer (50 or more U.S. employees, more than half of them in H-1B or L-1 status) pays the $4,000 9-11 Biometric Fee, listed on the fee schedule as the Public Law 114-113 fee. Since September 9, 2026, that includes every extension with the same employer; only an amended petition that doesn't extend the worker's stay skips it. More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
      ],
    },
    {
      id: "family",
      heading: "Your spouse and children",
      blocks: [
        "H-4 family members extend their own status separately, and it follows yours. If your spouse has a work permit, its timing depends on the H-4 extension too. See [H-4 EAD in 2026](/blog/h4-ead-2026) for processing times and what changed with automatic extensions.",
      ],
    },
    {
      id: "checklist",
      heading: "A simple plan",
      blocks: [
        "**If the extension needs a new LCA,** one filed on or after February 9, 2027 uses DOL's higher prevailing wage levels. Approved LCAs aren't reopened. See [the new H-1B wage levels](/blog/h1b-prevailing-wage-levels-2027).",
        {
          kind: "steps",
          items: [
            {
              title: "Find your expiry date",
              text: "It's on your I-94 record and your latest I-797 approval notice. See [what Form I-797 is](/answers/what-is-form-i-797).",
            },
            {
              title: "Count your H-1B time",
              text: "Add up the time you've held H-1B status. If you're approaching 6 years, check where your green card case stands.",
            },
            {
              title: "Ask your employer to file early",
              text: "With regular processing at 11.5 months, an extension filed late is the one that runs past 240 days.",
            },
            {
              title: "Decide on premium processing",
              text: "It's the employer's request to make, but you can ask. It turns months into 15 business days.",
            },
            {
              title: "Track the receipt",
              text: "[Track the case](/#track) with the receipt number so a request for evidence doesn't sit unanswered.",
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: "How long can I stay on an H-1B?",
      a: "Generally 6 years: an initial period of up to 3 years and an extension of up to 3 more. Extensions beyond 6 years are possible for workers with a green card case in progress.",
    },
    {
      q: "Can I extend my H-1B beyond 6 years?",
      a: "Yes, in two cases: you have an approved EB-1, EB-2 or EB-3 petition and no visa is available, or at least 365 days have passed since your labor certification or immigrant petition was filed.",
    },
    {
      q: "Can I work while my H-1B extension is pending?",
      a: "Yes. If the extension was filed on time, 8 CFR 274a.12(b)(20) lets you continue working for the same employer for up to 240 days after your status expires, unless the extension is denied sooner.",
    },
    {
      q: "How long does an H-1B extension take in 2026?",
      a: "USCIS's posted time was 11.5 months for 80% of cases in data checked November 24, 2026. With premium processing, USCIS takes action within 15 business days.",
    },
    {
      q: "What if my extension is still pending after 240 days?",
      a: "The 240-day work authorization runs out. Employers avoid this by filing early or upgrading to premium processing. Talk to your employer's attorney well before day 240.",
    },
    {
      q: "Does an approved I-140 extend my H-1B automatically?",
      a: "No. It makes you eligible. Your employer still has to file an H-1B extension petition and show that a visa isn't available to you on the filing date.",
    },
  ],
  sources: [STATUS_SRC.biometricFeeRule, STATUS_SRC.h1b, STATUS_SRC.extensionWorkRule, STATUS_SRC.i129, STATUS_SRC.premium, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/h1b-prevailing-wage-levels-2027", label: "New H-1B and PERM wage levels from February 9, 2027" },
    { href: "/h1b-6-year-limit-calculator", label: "H-1B 6-year limit calculator" },
    { href: "/blog/h1b-case-status", label: "H-1B case status: how to check it" },
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/blog/i-140-status-check", label: "I-140 status: what an approved petition does" },
    { href: "/processing-times/i-129", label: "Form I-129 processing time" },
  ],
};
