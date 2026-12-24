/**
 * Facts read 2026-11-28: USCIS Form I-130 page (updated 11/10/2026). The page gives no fee (it points
 * to the fee schedule) and doesn't mention premium processing. Processing times: saved USCIS data
 * checked 2026-11-24. USCIS's own notes say preference-category times reflect visa limits and that it
 * prioritizes petitions with a visa available. Demand: "i 130 case status" 100–1K a month, "i130
 * processing time" 10K–100K; Search Console shows "how long is the processing time for i 130" at 21.
 * New IOE receipt numbers: alert on USCIS Case Status Online, read 2026-12-24.
 */
import cover from "@/assets/blog/i-130-case-status.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const i130CaseStatus: BlogPost = {
  slug: "i-130-case-status",
  title: "I-130 case status: how to check your family petition and what comes after approval",
  seoTitle: "I-130 Case Status Check and What Happens Next",
  description:
    "Check your I-130 status with your receipt number, see what the status messages mean, how long family petitions take and where the case goes after approval.",
  topic: "Green card",
  published: "2026-11-28",
  author: "kiran",
  updated: "2026-12-24",
  cover: {
    src: cover,
    alt: "A man on a video call with his mother and sister on a tablet, beside a laptop showing a case timeline and a framed family photo on the desk",
  },
  answer:
    "To check your I-130 status, enter the 13-character receipt number from your receipt notice in USCIS Case Status Online, or sign in to your USCIS online account. An approved I-130 confirms the family relationship but doesn't give your relative any status by itself. After approval, USCIS generally sends the case to the National Visa Center if your relative is abroad, or keeps it for the green card application if your relative is in the United States.",
  takeaways: [
    "The petitioner (the U.S. citizen or green card holder) gets the receipt number. Share it with your relative.",
    "Approval proves the relationship. It doesn't give your relative status or a visa.",
    "Relative abroad: the case generally goes to the National Visa Center. Relative in the U.S.: USCIS generally keeps it for the I-485.",
    "For immediate relatives of U.S. citizens, a visa is always available.",
    "For other categories, the wait depends on the Visa Bulletin, and USCIS works first on petitions with a visa available.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your I-130 status",
      blocks: [
        checkSteps("I-130", "the petitioner"),
        {
          kind: "callout",
          tone: "info",
          title: "If your number doesn't start with IOE",
          text: "USCIS may have given your I-130 a new receipt number that starts with IOE, and it won't send a new receipt notice. See [how to find the new number](/answers/did-my-uscis-receipt-number-change).",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "For the relative being sponsored",
          text: "Ask the petitioner for the receipt number and a copy of the receipt notice. USCIS says to give your relative a copy of the notice so they can include it if they file Form I-485.",
        },
      ],
    },
    {
      id: "statuses",
      heading: "What the common I-130 statuses mean",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the petition and sent a receipt notice.",
          "**Case Is Being Actively Reviewed:** the petition is with an officer or waiting its turn. It doesn't mean a decision is close. See [what this status means](/guides/case-is-being-actively-reviewed).",
          "**Request for Additional Evidence Was Sent:** USCIS needs more proof, often of the relationship. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Case Was Transferred:** another office is now handling it. You don't need to do anything unless a notice says so.",
          "**Case Was Approved:** USCIS agrees the relationship qualifies. The next step depends on where your relative is.",
        ],
      ],
    },
    {
      id: "how-long",
      heading: "How long the I-130 takes",
      blocks: [
        "It depends on who is filing and for whom. USCIS's posted times, from data published December 15, 2026:",
        {
          kind: "table",
          caption: "Form I-130 processing time at field offices, 80% of cases finished within",
          head: ["Petition", "Months"],
          rows: [
            ["U.S. citizen filing for a spouse, parent or child under 21", "27.5"],
            ["Permanent resident filing for a spouse or child under 21", "39.5"],
            ["Permanent resident filing for an unmarried son or daughter 21 or older", "61.5"],
            ["U.S. citizen filing for an unmarried son or daughter 21 or older", "77"],
            ["U.S. citizen filing for a married son or daughter", "138.5"],
            ["U.S. citizen filing for a brother or sister", "181"],
          ],
          note: "Checked December 19, 2026. See every office on our [I-130 processing time page](/processing-times/i-130).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Why some numbers are so long",
          text: "USCIS notes that times for preference categories reflect the legal limits on immigrant visas, where the wait is typically much longer than the time it takes to decide the form. It also says it works first on petitions that have a visa available under the Visa Bulletin.",
        },
      ],
    },
    {
      id: "after-approval",
      heading: "What happens after approval",
      blocks: [
        "USCIS is direct about this: filing or approval of the petition does not give your relative any immigration status or benefit. It opens the next step.",
        {
          kind: "table",
          caption: "Where an approved I-130 goes",
          head: ["Where your relative is", "What USCIS generally does", "Next step"],
          rows: [
            ["Outside the United States", "Sends the petition to the State Department's National Visa Center", "Consular processing for an immigrant visa"],
            ["In the United States and eligible to adjust", "Keeps the petition for adjustment of status", "Form I-485, when a visa is available"],
          ],
          note: "Source: USCIS, [Form I-130](https://www.uscis.gov/i-130).",
        },
        [
          "**Immediate relatives** (a U.S. citizen's spouse, unmarried child under 21, or parent if the citizen is 21 or older) always have a visa available, so the I-130 and [Form I-485](/forms/i-485) can be filed together when the relative is in the U.S.",
          "**Everyone else** waits for their priority date to become current. See the [latest Visa Bulletin](/blog/december-2026-visa-bulletin).",
        ],
      ],
    },
    {
      id: "filing-notes",
      heading: "Filing notes that affect your status",
      blocks: [
        [
          "**One petition per relative.** File a separate I-130 for each eligible relative.",
          "**Spouses need Form I-130A.** USCIS requires it with a petition for a spouse. A missing I-130A is a common reason for a request for evidence.",
          "**Online or by mail.** You can file online even if your relative is in the United States.",
          "**The fee** is on USCIS's [fee schedule](https://www.uscis.gov/g-1055). Check it on the day you file.",
          "**Moved?** Update your address so notices reach you. See [how to change your address](/answers/how-to-change-address-with-uscis).",
        ],
        "If your case is older than the posted time for your category, you can ask USCIS about it. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my I-130 case status?",
      a: "Enter the 13-character receipt number from the I-797C receipt notice in USCIS Case Status Online, or sign in to the petitioner's USCIS online account, which shows up to the last five actions.",
    },
    {
      q: "Can the relative being sponsored check the I-130 status?",
      a: "Yes, with the receipt number. Case Status Online only needs the number, so the petitioner can share it along with a copy of the receipt notice.",
    },
    {
      q: "How long does an I-130 take for a spouse of a U.S. citizen?",
      a: "USCIS's posted time at field offices was 27.5 months for 80% of cases for a U.S. citizen filing for a spouse, parent or child under 21, in data published December 15, 2026.",
    },
    {
      q: "What happens after my I-130 is approved?",
      a: "If your relative is abroad, USCIS generally sends the petition to the National Visa Center for consular processing. If your relative is in the U.S. and eligible, USCIS generally keeps it for adjustment of status with Form I-485.",
    },
    {
      q: "Does an approved I-130 give my relative a green card?",
      a: "No. USCIS says filing or approval of the petition doesn't give your relative any immigration status or benefit. They still need an immigrant visa or an approved I-485.",
    },
  ],
  sources: [STATUS_SRC.i130, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.fees],
  links: [
    { href: "/blog/i-130-approved-i-485-still-pending", label: "I-130 approved but I-485 still pending" },
    { href: "/forms/i-130", label: "Form I-130: petition for a relative" },
    { href: "/processing-times/i-130", label: "Form I-130 processing time" },
    { href: "/forms/i-485", label: "Form I-485: apply for a green card from inside the U.S." },
    { href: "/guides/case-is-being-actively-reviewed", label: "What “Case Is Being Actively Reviewed” means" },
  ],
};
