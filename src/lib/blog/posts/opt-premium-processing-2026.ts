/**
 * Facts read 2026-12-24:
 * - USCIS fee schedule G-1055, edition 11/30/26 (PDF): I-907 for I-765 (OPT and STEM OPT) $1,780, paper or online;
 *   I-907 for I-539 to F, J or M $2,075; I-765 general filing $520 paper / $470 online.
 * - USCIS premium processing page (updated 11/10/2026): 30 business days for Form I-765; (c)(3)(A), (B) and (C);
 *   action = approval, denial, notice of intent to deny, RFE, or a fraud investigation; RFE/NOID stops and resets the
 *   clock; clock starts at a properly completed I-907 at the correct address; pending cases file I-907 online or with
 *   the Chicago lockbox; a single payment for both forms may be rejected; no fee waiver; expedite requests generally
 *   not available; card within two weeks of approval, allow 30 days; phone 866-315-5718 after filing.
 * - Form I-907 instructions, edition 04/01/24 (the current one): I-765 timeframe runs "after all prerequisites are met"
 *   (USCIS doesn't list them for OPT); fee refunded if late "but we will continue to process the case", except in
 *   a fraud investigation.
 * - Premium fee alert, January 9, 2026: $1,685 to $1,780 on March 1, 2026.
 * - Federal Register search: no final rule on the proposed OPT fees or the proposed premium changes.
 * The standard time comes from the newest snapshot (src/lib/processing-times.ts).
 * Not claimed: how long premium cases really take. USCIS doesn't publish it, and we have too few shared cases (13).
 * Demand (Search Console, Nov 24 to Dec 22): nearly every query is about the fee ("opt premium processing fee"),
 * so the title, answer and first section lead with it. The calculator stays for "30 business days" searches.
 */
import cover from "@/assets/blog/opt-premium-processing-2026.jpg";
import { formatTime, getPtForm, PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";

const C3 = getPtForm("i-765")?.categories.find((c) => c.code === "147-C3")?.offices[0];
if (!C3) throw new Error("No processing time for I-765 (c)(3)");
const TIME = formatTime(C3);
const CHECKED = longDate(PT_CHECKED);

const INSTRUCTIONS = {
  label: "USCIS: Instructions for Form I-907, edition 04/01/24 (PDF)",
  href: "https://www.uscis.gov/sites/default/files/document/forms/i-907instr.pdf",
};
const FEE_SCHEDULE = { label: "USCIS: Fee schedule, Form G-1055 (edition 11/30/26)", href: "https://www.uscis.gov/g-1055" };

export const optPremiumProcessing2026: BlogPost = {
  slug: "opt-premium-processing-2026",
  title: "OPT premium processing: the $1,780 fee and how long it takes",
  seoTitle: "OPT Premium Processing Fee 2026: $1,780 + Time Calculator",
  description:
    "OPT premium processing costs $1,780 on top of the $470 or $520 filing fee. See your total, how the 30 business days are counted and if it's worth it.",
  topic: "Students & OPT",
  published: "2026-11-20",
  author: "kiran",
  updated: "2026-12-24",
  cover: {
    src: cover,
    alt: "An application envelope speeds along a blue express lane past slower envelopes, beside a stopwatch, while a student checks his phone",
  },
  answer:
    "Premium processing for OPT and STEM OPT costs $1,780, on top of the filing fee. That's $2,250 in total if you file online, or $2,300 on paper. USCIS then has 30 business days, about six weeks, to act on your case.",
  takeaways: [
    "The fee is **$1,780** for OPT and STEM OPT, online or on paper. It was $1,685 before March 1, 2026.",
    "USCIS acts within **30 business days** or refunds the premium fee. Weekends and federal holidays don't count.",
    "You can add it after you apply, while your case is pending.",
    "Acting isn't always approving. A request for evidence also counts, and the clock starts over when USCIS gets your reply.",
    "Paying doesn't improve your chances of approval.",
  ],
  sections: [
    {
      id: "fee",
      heading: "How much is OPT premium processing?",
      blocks: [
        {
          kind: "table",
          compact: true,
          caption: "What you pay in total",
          head: ["Fee", "Online", "On paper"],
          rows: [
            ["Form I-765", "$470", "$520"],
            ["Premium (Form I-907)", "$1,780", "$1,780"],
            ["Total", "$2,250", "$2,300"],
          ],
          note: "The same for OPT and STEM OPT. Source: [USCIS fee schedule](https://www.uscis.gov/g-1055), edition 11/30/26.",
        },
        [
          "**Pay the two fees separately.** USCIS may reject both forms if you send one payment.",
          "**Already applied?** You only pay the $1,780 now.",
          "**There's no fee waiver** for premium processing.",
        ],
        "You may have read about a $70,000 OPT fee. It's a proposal, it isn't in effect, and schools would pay it. See [the proposed OPT fee](/blog/proposed-opt-fee-2026).",
      ],
    },
    {
      id: "counting",
      heading: "How long does it take?",
      blocks: [
        "USCIS has 30 business days to act. That's about six weeks, or a little longer with holidays. Use the [calculator](#calculator) to find your date.",
        {
          kind: "steps",
          items: [
            {
              title: "The clock starts",
              text: "It starts once USCIS has your completed Form I-907 at the right address and everything else it needs for your case. If you add premium later, count from then, not from the day you filed your I-765.",
            },
            {
              title: "USCIS acts",
              text: "It approves or denies your case, asks for more evidence, or sends a notice that it plans to deny. If it opens a fraud investigation, it can keep the fee and take longer.",
            },
            {
              title: "If USCIS asks for something",
              text: "The clock stops. A new 30 business days start when USCIS gets your reply.",
            },
            {
              title: "Your card arrives",
              text: "After approval, your card is usually made within two weeks and then mailed. Premium processing doesn't cover this part. USCIS asks you to allow 30 days from approval before contacting it.",
            },
          ],
        },
        "Late? USCIS refunds the $1,780 and keeps working on your case.",
        "DHS has proposed pausing the clock for biometrics and interviews too. That isn't final. See [the proposed premium processing changes](/blog/premium-processing-proposed-rule).",
      ],
    },
    {
      id: "how",
      heading: "How to add it, before or after you apply",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Applying now",
              text: "File Form I-907 together with your Form I-765, online or by mail.",
            },
            {
              title: "Already applied",
              text: "File Form I-907 in your USCIS online account, or mail it to the Chicago lockbox. Use your I-765 receipt number. USCIS rejects the request if it can't match the two.",
            },
            {
              title: "Need to ask about it?",
              text: "After you file Form I-907, call 866-315-5718 with your receipt number. If you filed online, you can also send a secure message in your USCIS account.",
            },
          ],
        },
      ],
    },
    {
      id: "worth-it",
      heading: "Is premium processing worth it for OPT?",
      blocks: [
        {
          kind: "table",
          compact: true,
          caption: "Regular or premium",
          head: ["", "Regular", "Premium"],
          rows: [
            ["Time", TIME, "30 business days"],
            ["Extra cost", "$0", "$1,780"],
            ["Approval chances", "Same", "Same"],
          ],
          note: `Regular: 80% of cases finish within this time, from [USCIS processing times](/processing-times/i-765) checked ${CHECKED}. Premium: the time USCIS has to act.`,
        },
        "It can be worth it if waiting would cost you more than the fee:",
        [
          "You have a job offer and could miss the start date.",
          "You're using up your unemployment days while you wait.",
          "Your STEM OPT case is close to [180 days pending](/blog/stem-opt-pending-180-days).",
        ],
        "You may not need it if you filed early and your start date is still months away.",
      ],
    },
    {
      id: "who-can",
      heading: "Who can use it",
      blocks: [
        "Every kind of F-1 OPT:",
        [
          "**(c)(3)(A):** OPT before you finish your program",
          "**(c)(3)(B):** OPT after you finish your program",
          "**(c)(3)(C):** the 24-month STEM OPT extension",
        ],
        "Other student work permits, such as severe economic hardship, aren't on USCIS's list.",
      ],
    },
  ],
  faq: [
    {
      q: "How much is premium processing for OPT in 2026?",
      a: "$1,780, on top of the Form I-765 fee. The total is $2,250 online or $2,300 on paper. The premium fee was $1,685 before March 1, 2026.",
    },
    {
      q: "How much is premium processing for STEM OPT?",
      a: "The same as for OPT: $1,780, plus $470 online or $520 on paper for Form I-765.",
    },
    {
      q: "Is OPT premium processing 30 days or 30 business days?",
      a: "30 business days. Weekends and federal holidays don't count, so it's about six weeks.",
    },
    {
      q: "Can I pay for premium processing after applying for OPT?",
      a: "Yes, while your case is pending. File Form I-907 online or by mail to the Chicago lockbox, with your I-765 receipt number. You pay only the $1,780.",
    },
    {
      q: "Can I expedite OPT without paying?",
      a: "Usually not. USCIS says expedite requests generally aren't available for cases that can use premium processing.",
    },
    {
      q: "What happens if USCIS misses the 30 business days?",
      a: "It refunds the $1,780 and keeps working on your case. The exception is a fraud investigation, when USCIS may keep the fee.",
    },
  ],
  sources: [OPT_SRC.premium, INSTRUCTIONS, FEE_SCHEDULE, OPT_SRC.premiumFeeAlert, OPT_SRC.times, OPT_SRC.i765],
  fill: "i-765",
  links: [
    { href: "/answers/what-is-uscis-premium-processing", label: "What is USCIS premium processing?" },
    { href: "/blog/opt-processing-time-2026", label: "OPT processing time in 2026" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026" },
    { href: "/blog/premium-processing-proposed-rule", label: "DHS's proposed premium processing changes" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
  ],
};
