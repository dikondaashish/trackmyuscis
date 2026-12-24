/**
 * Facts checked 2026-11-23 against uscis.gov: the March 1, 2026 premium fee alert, concurrent filing
 * page. Read again 2026-12-24: Form I-140 page (updated 07/24/2026), I-140 filing and processing
 * procedures (updated 02/18/2026), premium processing page (updated 11/10/2026) and Case Status Online.
 * That tool's alert says paper-filed I-130 and I-751 cases can get a new number starting with IOE, so
 * IOE is not described here as "filed online" only.
 *
 * Processing times, case inquiry dates and the note about working on available visas first come from the
 * newest USCIS snapshot (src/lib/processing-times.ts), and the I-485 chart from USCIS_CHART, so the
 * monthly refreshes keep this page current. Reread the sentences if a category or that note goes away.
 */
import cover from "@/assets/blog/i-140-status-check.jpg";
import { FEE_SCHEDULE_EDITION } from "@/lib/form-facts";
import { formatTime, getPtForm, PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { monthName, shortDate, USCIS_CHART } from "@/lib/visa-bulletin";
import type { BlogPost } from "../types";

/** USCIS's I-140 categories by the names people use, most-filed first. */
const CATEGORIES: [code: string, name: string][] = [
  ["136A-E21", "EB-2 (not NIW)"],
  ["136A-NIW", "EB-2 NIW"],
  ["136A-E31", "EB-3 skilled or professional"],
  ["136A-EW3", "EB-3 other worker"],
  ["136A-E11", "EB-1A"],
  ["136A-E12", "EB-1B"],
  ["136A-E13", "EB-1C"],
  ["136A-NUR", "Schedule A nurse"],
];

const officeFor = (code: string) => {
  const office = getPtForm("i-140")?.categories.find((c) => c.code === code)?.offices[0];
  if (!office) throw new Error(`No I-140 processing time for ${code}`);
  return office;
};
const timeFor = (code: string) => formatTime(officeFor(code));
const EB2 = timeFor("136A-E21");
const NIW = timeFor("136A-NIW");
const EB3 = timeFor("136A-E31");
const EB1A = timeFor("136A-E11");
const CHECKED = longDate(PT_CHECKED);

export const i140Status: BlogPost = {
  slug: "i-140-status-check",
  title: "I-140 status check: track your petition and see how long it takes",
  seoTitle: "I-140 Status Check: Track Your Case and Wait Time",
  description: "Track your I-140 by receipt number. See what each USCIS status means, how long your category is taking now and when you can ask about a delay.",
  topic: "Employment-based",
  published: "2026-11-17",
  author: "charlie",
  updated: "2026-12-24",
  cover: { src: cover, alt: "An engineer checks a three-step case tracker on her laptop, two steps done, with an approval envelope beside the keyboard" },
  answer: `Enter the 13-character receipt number from your I-140 notice below to follow your petition. USCIS's posted time is ${EB2} for EB-2, ${NIW} for a national interest waiver and ${EB3} for EB-3 without premium processing. If your employer filed, ask them or their lawyer for the number.`,
  takeaways: [
    `Without premium processing, USCIS finishes 80% of EB-2 I-140s within **${EB2}**, national interest waivers within **${NIW}** and EB-1A within **${EB1A}** (checked ${CHECKED}).`,
    "USCIS works first on I-140s in categories where a visa is available, so a petition in a backlogged category can wait longer.",
    "Premium processing costs $2,965. It promises action in 15 business days, or 45 for EB-1C managers and EB-2 NIW.",
    "An approved I-140 isn't a green card. It holds your priority date while you wait for a visa number.",
    "After 180 days of approval, the I-140 generally stays valid even if your employer withdraws it.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your I-140 status",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Find your receipt number",
              text: "It's on the I-797C receipt notice USCIS sends after accepting the petition: three letters and 10 digits, such as SRC2690012345. Leave out dashes, but keep any asterisks.",
            },
            {
              title: "Save it here",
              text: "Enter the number at the top of this page and save the case in a free account. We check it with USCIS about once a day, show the status in plain English and keep its history.",
            },
            {
              title: "Or look it up at USCIS",
              text: "[USCIS Case Status Online](https://egov.uscis.gov/) shows the last action on the case. A USCIS online account can also show notices. Employers' lawyers usually see the case in their own account.",
            },
            {
              title: "Compare it with your category's time",
              text: "[Enter your received date](/processing-times/i-140#check) to see whether your petition is past the date when USCIS takes questions about it.",
            },
          ],
        },
        {
          kind: "table",
          compact: true,
          caption: "What the letters in an I-140 receipt number mean",
          head: ["Prefix", "Office"],
          rows: [
            ["LIN", "Nebraska Service Center"],
            ["SRC", "Texas Service Center"],
            ["IOE", "USCIS's electronic system"],
          ],
          note: "More on [what a receipt number is](/answers/what-is-a-uscis-receipt-number).",
        },
      ],
    },
    {
      id: "how-long",
      heading: "How long is an I-140 taking right now?",
      blocks: [
        "It depends on your category. These are USCIS's posted times for petitions without premium processing:",
        {
          kind: "table",
          compact: true,
          caption: "I-140 processing times by category",
          head: ["Category", "80% within", "Inquiry date"],
          rows: CATEGORIES.map(([code, name]) => {
            const office = officeFor(code);
            return [name, formatTime(office), office.inquiry ? shortDate(office.inquiry) : "Not posted"];
          }),
          note: `NIW is a national interest waiver. You can ask USCIS about a petition received before the inquiry date. Source: [USCIS processing times](https://egov.uscis.gov/processing-times/), checked ${CHECKED}. See [how I-140 times have changed](/processing-times/i-140).`,
        },
        {
          kind: "callout",
          tone: "info",
          title: "Why two I-140s can move at different speeds",
          text: "USCIS says it works first on I-140s in categories where the Visa Bulletin shows a visa is available. If your priority date is far from current, yours may wait while others move. Premium processing isn't affected.",
        },
        "Not sure if your date is close? [Check your priority date](/visa-bulletin#check).",
      ],
    },
    {
      id: "statuses",
      heading: "What the common status updates mean",
      blocks: [
        "USCIS doesn't publish an official glossary of these messages. This is our plain-English summary; see [every status explained](/status-explained) for more.",
        [
          "**Case Was Received:** USCIS accepted the petition and the fee. Your receipt notice is on its way.",
          "**Case Is Being Actively Reviewed:** an officer is working on it, or it's in the queue for review. It doesn't mean a decision is close.",
          "**Request for Additional Evidence Was Sent:** USCIS needs more documents before it can decide. Answer by the deadline on the notice. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Case Was Approved:** the petition is approved. An approval notice (Form I-797) is mailed to the petitioner or their attorney.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "No update for months?",
          text: "That's normal for I-140s. Status pages often stay the same until a decision or an RFE. If your case is past the time USCIS shows for your category, you can [contact USCIS about a delayed case](/answers/contact-uscis-about-delayed-case).",
        },
      ],
    },
    {
      id: "receipt-help",
      heading: "Why is my I-140 receipt number not recognized?",
      blocks: [
        "Compare the three letters and ten digits with your receipt notice. Remove spaces and dashes. If you filed more than one form, check that the notice says I-140. An A-Number, labor certification number or online access code won’t work here.",
        "Try the same number at [USCIS Case Status Online](https://egov.uscis.gov/). If neither lookup recognizes it, confirm the receipt with the petitioner. For a recognized receipt that has stayed the same for months, [check the inquiry date](/processing-times/i-140#check) for your petition category.",
      ],
    },
    {
      id: "fees",
      heading: "I-140 fees in 2026",
      blocks: [
        {
          kind: "table",
          caption: `Form I-140 fees (USCIS fee schedule, edition ${FEE_SCHEDULE_EDITION})`,
          head: ["Fee", "Amount"],
          rows: [
            ["Filing fee, paper", "$715"],
            ["Filing fee, online", "$665"],
            ["Asylum Program Fee, most employers", "$600"],
            ["Asylum Program Fee, small employer (25 or fewer full-time employees) or self-petitioner", "$300"],
            ["Asylum Program Fee, nonprofit", "$0"],
            ["Premium processing (Form I-907), optional", "$2,965"],
          ],
          note: "Fees are paid in addition to each other and aren't refundable. Check the current [USCIS fee schedule](https://www.uscis.gov/g-1055) before you pay.",
        },
      ],
    },
    {
      id: "premium",
      heading: "Is premium processing worth it?",
      blocks: [
        "Premium processing doesn't make approval more likely. It buys speed: USCIS must take action (approve, deny, or send an RFE) within a set number of business days, or refund the fee.",
        [
          "**15 business days:** EB-1A extraordinary ability, EB-1B outstanding researchers and EB-2 without a national interest waiver. EB-3 skilled workers, professionals and other workers too, when USCIS has made premium processing available for them.",
          "**45 business days:** EB-1C multinational executives and managers, and EB-2 national interest waiver (NIW).",
        ],
        "It's most useful when a quick approval changes something: an H-1B worker nearing six years who needs an approved I-140 to extend, someone changing jobs, or someone whose priority date is about to become current.",
        {
          kind: "callout",
          tone: "warning",
          title: "The fee went up on March 1, 2026",
          text: "Premium processing for Form I-140 rose from $2,805 to $2,965. USCIS rejects an I-907 sent with the old amount.",
        },
        "If you file Form I-907 together with Form I-140, both must go by mail. If your pending I-140 has an IOE receipt number, you can request premium processing later from your online account. More on [how premium processing works](/answers/what-is-uscis-premium-processing).",
        "DHS has proposed 30 business days instead of 15 for EB-1A and EB-1B. It isn't in effect. See [what the proposal would change](/blog/premium-processing-proposed-rule).",
      ],
    },
    {
      id: "after-approval",
      heading: "What an approved I-140 does, and doesn't do",
      blocks: [
        "An approved I-140 confirms that the job and the worker qualify for the category. It is **not** a green card and doesn't give you status on its own. To become a permanent resident you still need a visa number to be available and an approved I-485, or an immigrant visa from a U.S. consulate.",
        [
          "**It keeps your priority date.** Your place in the Visa Bulletin line stays with you, even for a later petition, unless the approval is revoked for fraud, misrepresentation or a material error.",
          "**The 180-day rule.** Once an I-140 has been approved for 180 days or more, or your I-485 has been pending 180 days or more, USCIS generally won't revoke it just because the employer withdraws it or goes out of business.",
          "**Changing jobs.** If your I-485 has been pending 180 days or more, you may be able to move to a same or similar job under the portability rules (INA 204(j)) without a new I-140.",
        ],
      ],
    },
    {
      id: "file-485",
      heading: "When you can file your I-485",
      blocks: [
        "You can file Form I-485 at the same time as the I-140, or while it's pending, when a visa number is immediately available for your category and country. In practice that means your priority date is earlier than the date in the Visa Bulletin chart USCIS accepts that month.",
        `For ${monthName(USCIS_CHART.month)}, USCIS accepts the ${USCIS_CHART.employment === "filing" ? "Dates for Filing" : "Final Action Dates"} chart for employment-based cases. [Check your priority date](/visa-bulletin#check) against it.`,
        {
          kind: "callout",
          tone: "tip",
          title: "Filing online?",
          text: "An I-485 can't be filed online or attached to an online I-140. If you want to file both together, file both on paper.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my I-140 status?",
      a: "Enter the 13-character receipt number from your I-797C notice at the top of this page and save it in a free account. You can also enter it in USCIS Case Status Online.",
    },
    {
      q: "How long is an I-140 taking right now?",
      a: `Without premium processing, USCIS finishes 80% of EB-2 petitions within ${EB2}, EB-3 skilled worker and professional petitions within ${EB3}, EB-2 national interest waivers within ${NIW} and EB-1A petitions within ${EB1A} (checked ${CHECKED}).`,
    },
    {
      q: "How will I know if my I-140 is approved?",
      a: "The status changes to Case Was Approved, and USCIS mails an approval notice (Form I-797) to the petitioner or their lawyer. If your employer filed the petition, ask them for a copy.",
    },
    {
      q: "Can I check my I-140 without a receipt number?",
      a: "No. USCIS's status tool needs the receipt number. If your employer filed the petition, ask them or their lawyer for it. If you filed for yourself, it's on your I-797C receipt notice.",
    },
    {
      q: "How much is premium processing for an I-140 in 2026?",
      a: "$2,965, since March 1, 2026. USCIS must act within 15 business days, or 45 business days for EB-1C and EB-2 national interest waiver petitions.",
    },
    {
      q: "How much does Form I-140 cost?",
      a: "$715 on paper or $665 online, plus an Asylum Program Fee of $600, $300 for small employers and self-petitioners, or $0 for nonprofits.",
    },
    {
      q: "Is an approved I-140 a green card?",
      a: "No. It holds your priority date. You still need a visa number to be available and an approved I-485 or an immigrant visa.",
    },
    {
      q: "What happens if my employer withdraws an approved I-140?",
      a: "If it had been approved for at least 180 days, or your I-485 had been pending at least 180 days, USCIS generally keeps it valid and you keep your priority date.",
    },
  ],
  sources: [
    { label: "USCIS: Case processing times", href: "https://egov.uscis.gov/processing-times/" },
    { label: "USCIS: Form I-140", href: "https://www.uscis.gov/i-140" },
    { label: "USCIS: Fee schedule (Form G-1055)", href: "https://www.uscis.gov/g-1055" },
    { label: "USCIS: How do I request premium processing?", href: "https://www.uscis.gov/forms/all-forms/how-do-i-request-premium-processing" },
    { label: "USCIS: Premium processing fee increase", href: "https://www.uscis.gov/newsroom/alerts/uscis-to-increase-premium-processing-fees" },
    {
      label: "USCIS: I-140 filing and processing procedures",
      href: "https://www.uscis.gov/forms/all-forms/petition-filing-and-processing-procedures-for-form-i-140-immigrant-petition-for-alien-workers",
    },
    {
      label: "USCIS: Concurrent filing of Form I-485",
      href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/concurrent-filing-of-form-i-485",
    },
    { label: "USCIS: Checking your case status online", href: "https://www.uscis.gov/tools/checking-your-case-status-online" },
  ],
  links: [
    { href: "/forms/i-140", label: "Form I-140: petition for a worker" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/answers/what-is-uscis-premium-processing", label: "What is USCIS premium processing?" },
    { href: "/processing-times/i-140", label: "I-140 processing times by category" },
  ],
};
