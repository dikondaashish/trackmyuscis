/**
 * Facts read 2026-11-28: USCIS Form I-751 page (updated 06/16/2026) and conditional permanent residence
 * page (updated 04/24/2025). Neither page states how long the receipt notice extends the card, the fee
 * or biometrics/interview details, so the post doesn't state them. Processing time: saved USCIS data
 * checked 2026-11-24 (35 months, all field offices). Demand: "i 751 status" 100–1K a month; Search
 * Console shows "i751 tracker" at position 15 and "i 751 processing time" at 38.
 */
import cover from "@/assets/blog/i-751-status-check.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const i751StatusCheck: BlogPost = {
  slug: "i-751-status-check",
  title: "I-751 status: how to check it and what to do during the long wait",
  seoTitle: "I-751 Status Check and Processing Time (2026)",
  description:
    "Check your I-751 status with your receipt number, see USCIS's current processing time for removing conditions, and learn what to do while you wait.",
  topic: "Green card",
  published: "2026-11-28",
  author: "surya",
  updated: "2026-11-28",
  cover: {
    src: cover,
    alt: "A married couple sit together on a sofa looking at a case timeline on a laptop, with a two-year card and a folder of shared papers on the table",
  },
  answer:
    "To check your I-751 status, enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to your USCIS online account. USCIS's posted processing time for Form I-751 was 35 months for 80% of cases when we checked on November 24, 2026, so a status that doesn't change for many months is normal. Keep your receipt notice with your expired card while you wait.",
  takeaways: [
    "Your receipt number is three letters and 10 numbers, printed on your I-797C receipt notice.",
    "USCIS's posted time for the I-751 was **35 months** (80% of cases, all field offices) on November 24, 2026.",
    "Joint petitions must be filed in the 90 days right before the 2-year card expires. Earlier filings may be rejected.",
    "You can't renew a conditional green card. The I-751 is the only way to keep your status.",
    "If conditions aren't removed, USCIS says you lose permanent resident status and become removable.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your I-751 status",
      blocks: [checkSteps("I-751")],
    },
    {
      id: "processing-time",
      heading: "How long the I-751 takes",
      blocks: [
        {
          kind: "table",
          caption: "Form I-751 processing time",
          head: ["Form", "Office", "80% of cases finished within"],
          rows: [["I-751, removal of conditions (spouses)", "All field offices", "35 months"]],
          note: "USCIS data published November 20, 2026, checked November 24. See the current number on our [I-751 processing time page](/processing-times/i-751) or in USCIS's [tool](https://egov.uscis.gov/processing-times/).",
        },
        "The number shows how long 80% of recently finished cases took. Some finish sooner and one in five takes longer. Once your case is older than the posted time, you can ask USCIS about it. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
      ],
    },
    {
      id: "statuses",
      heading: "What your I-751 status means",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary of the ones I-751 filers usually see. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the petition. Your receipt notice is in the mail or in your online account.",
          "**Fingerprints Were Taken** or a biometrics notice: USCIS has, or is collecting, your fingerprints and photo. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
          "**Request for Additional Evidence Was Sent:** USCIS needs more proof, usually that the marriage is real. Answer by the deadline. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Interview Was Scheduled:** you (and usually your spouse) are called to a field office.",
          "**Case Was Approved** then **New Card Is Being Produced:** your 10-year card is on its way. See [how the card gets to you](/blog/new-card-is-being-produced).",
        ],
      ],
    },
    {
      id: "while-waiting",
      heading: "What to do while you wait",
      blocks: [
        [
          "**Carry your receipt notice with your expired card.** Read the notice carefully: it's your proof that you filed, and it states what it does for your status while the case is pending.",
          "**Keep collecting evidence of your marriage.** Joint leases, bank statements, tax returns, insurance and photos from the waiting period are useful if USCIS asks for more.",
          "**Update your address if you move.** USPS doesn't forward USCIS mail. See [how to change your address](/answers/how-to-change-address-with-uscis).",
          "**If you need proof of status to work or travel,** USCIS lists that as a reason for an in-person appointment. See [how USCIS appointments work](/blog/uscis-in-person-appointment).",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "If your marriage ended",
          text: "USCIS lets you ask to waive the joint filing requirement, for example after a divorce or annulment of a marriage entered in good faith, a spouse's death, abuse or extreme hardship. A waiver request can be filed at any time before your conditional status expires. This is a good moment to talk to a licensed immigration attorney. [Find an immigration lawyer](/lawyers).",
        },
      ],
    },
    {
      id: "filing-rules",
      heading: "The filing rules that cause most problems",
      blocks: [
        {
          kind: "table",
          caption: "Form I-751 timing",
          head: ["Rule", "What USCIS says"],
          rows: [
            ["When to file jointly", "During the 90-day period immediately before your conditional residence expires"],
            ["Filing too early", "The petition may be rejected"],
            ["Filing late", "Include an explanation of why you're filing late"],
            ["Renewing the 2-year card", "Not possible. You can't renew a conditional green card."],
            ["How to file", "Online or by mail"],
          ],
          note: "Source: USCIS, [Form I-751](https://www.uscis.gov/i-751) and [conditional permanent residence](https://www.uscis.gov/green-card/after-we-grant-your-green-card/conditional-permanent-residence). The fee is on the [fee schedule](https://www.uscis.gov/g-1055).",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my I-751 status?",
      a: "Enter the 13-character receipt number from your I-797C receipt notice in USCIS Case Status Online, or sign in to your USCIS online account, which shows up to the last five actions on your case.",
    },
    {
      q: "How long does the I-751 take in 2026?",
      a: "USCIS's posted processing time was 35 months for 80% of cases at all field offices, in data published November 20, 2026 and checked November 24.",
    },
    {
      q: "My I-751 status hasn't changed in months. Is something wrong?",
      a: "Usually not. With a posted time of 35 months, long quiet periods are normal. If your case is older than the posted processing time, you can send USCIS a case inquiry.",
    },
    {
      q: "When do I file Form I-751?",
      a: "If you file jointly with your spouse, during the 90 days immediately before your conditional residence expires. USCIS may reject a petition filed before that window opens.",
    },
    {
      q: "Can I renew my 2-year green card instead?",
      a: "No. USCIS says you cannot renew a conditional green card. You remove the conditions with Form I-751.",
    },
    {
      q: "What happens if the conditions aren't removed?",
      a: "USCIS says you will lose your permanent resident status and become removable from the United States.",
    },
  ],
  sources: [STATUS_SRC.i751, STATUS_SRC.conditional, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/forms/i-751", label: "Form I-751: remove conditions on residence" },
    { href: "/processing-times/i-751", label: "Form I-751 processing time" },
    { href: "/answers/what-is-a-request-for-evidence", label: "What is a Request for Evidence?" },
    { href: "/blog/new-card-is-being-produced", label: "New Card Is Being Produced: what happens next" },
  ],
};
