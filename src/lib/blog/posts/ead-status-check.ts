/**
 * Facts read 2026-12-01: USCIS Form I-765 page (alert about the December 1, 2026 filing-location change
 * with a grace period to January 4, 2027; edition 08/21/25 still in use after the November 16, 2026
 * court order; card "should be produced within 2 weeks" of approval, mailed by USPS Priority Mail,
 * allow 30 days from approval before asking; renewal recommended up to 180 days before expiry;
 * (c)(9) filed with the I-485 or with a copy of its receipt; the fee isn't on the page).
 * Automatic extensions: see opt-sources.ts (ended for renewals filed on or after October 30, 2025).
 * Processing times: saved USCIS data published November 20, 2026, checked November 24.
 * Demand: "ead status check" 1K–10K a month; the sister topic "EAD pending" is proven. This post is
 * the how-to-check page; ead-delays-2026 covers what to do when the case is late.
 */
import cover from "@/assets/blog/ead-status-check.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";
import { STATUS_SRC, checkSteps } from "./status-sources";

export const eadStatusCheck: BlogPost = {
  slug: "ead-status-check",
  title: "EAD status check: how to track your work permit (Form I-765) to your mailbox",
  seoTitle: "EAD Status Check: Track Your I-765 Work Permit (2026)",
  description:
    "Check your EAD status with your I-765 receipt number, see USCIS processing times for each work permit category, and track the card until it arrives.",
  topic: "Case status",
  published: "2026-12-01",
  author: "karthik",
  updated: "2026-12-18",
  cover: {
    src: cover,
    alt: "A woman at a desk checks a progress tracker on her phone beside an opened envelope and a plain ID card, with a laptop showing a delivery truck on a timeline",
  },
  answer:
    "To check your EAD status, enter the 13-character receipt number from your Form I-765 receipt notice in USCIS Case Status Online, or sign in to your USCIS online account. How long it takes depends on your category: USCIS's posted times ran from 1 month to 19 months when we checked on November 24, 2026. After approval, USCIS says the card should be produced within 2 weeks and mailed by USPS Priority Mail.",
  takeaways: [
    "Your receipt number is three letters and 10 numbers, printed on the I-797C notice for your I-765.",
    "Processing time depends on the category code on your notice, such as (c)(9), (c)(3) or (c)(26).",
    "After approval, the card should be produced within 2 weeks. Case Status Online shows the USPS tracking number.",
    "Allow 30 days from approval before asking USCIS about a card that hasn't arrived.",
    "Renewals filed on or after October 30, 2025 get no automatic extension, so file as early as you're allowed.",
  ],
  sections: [
    {
      id: "check-status",
      heading: "How to check your EAD status",
      blocks: [
        checkSteps("I-765"),
        "If you filed the I-765 together with a green card application, each form has its own receipt number. Check the work permit with the I-765 number, not the I-485 one.",
      ],
    },
    {
      id: "processing-time",
      heading: "EAD processing time by category",
      blocks: [
        "There isn't one EAD processing time. USCIS posts a separate number for each eligibility category. Your category is printed on your receipt notice.",
        {
          kind: "table",
          caption: "Form I-765 processing times for common categories",
          head: ["Category", "Who it's for", "80% of cases finished within"],
          rows: [
            ["(c)(9)", "Pending green card application (I-485)", "12.5 to 16 months"],
            ["(c)(3)", "F-1 students: OPT and STEM OPT", "6 months"],
            ["(c)(26), filed with the H-4 extension", "H-4 spouses of H-1B workers", "7 months"],
            ["(c)(26), filed alone", "H-4 spouses of H-1B workers", "18.5 months"],
            ["(a)(5)", "People granted asylum", "2 months"],
            ["(c)(8), first application", "Pending asylum application", "1 month"],
            ["(c)(8), renewal", "Pending asylum application", "19 months"],
            ["(c)(11)", "Parole", "16.5 months"],
            ["All other categories", "Everything not listed separately", "10.5 to 18.5 months"],
          ],
          note: "USCIS data published November 20, 2026, checked November 24. Where two numbers are shown, they are the two USCIS offices that handle the category (the National Benefits Center and Service Center Operations). See the current numbers on our [I-765 processing time page](/processing-times/i-765) or in USCIS's [tool](https://egov.uscis.gov/processing-times/).",
        },
        "Each number shows how long 80% of recently finished cases took. Once your case is older than the posted time for your category, you can ask USCIS about it. See [what to do when an EAD takes too long](/blog/ead-delays-2026).",
      ],
    },
    {
      id: "statuses",
      heading: "What your EAD status means",
      blocks: [
        "USCIS doesn't publish a glossary of status messages. This is our plain-language summary of the ones work permit applicants usually see. Every message is on our [status explained](/status-explained) page.",
        [
          "**Case Was Received:** USCIS accepted the I-765. The receipt notice is in the mail or in your online account.",
          "**Fingerprints Were Taken** or a biometrics notice: some categories need fingerprints and a photo. See [what happens after biometrics](/guides/what-happens-after-biometrics).",
          "**Request for Additional Evidence Was Sent:** USCIS needs something more before it can decide. Answer by the deadline on the notice. See [what an RFE is](/answers/what-is-a-request-for-evidence).",
          "**Case Was Approved:** the work permit is granted. The card isn't made yet.",
          "**New Card Is Being Produced:** the card is being printed.",
          "**Card Was Mailed To Me** or **Card Was Picked Up By The United States Postal Service:** it's on its way, and a tracking number appears in Case Status Online.",
        ],
      ],
    },
    {
      id: "after-approval",
      heading: "From approval to your mailbox",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Card production: within 2 weeks",
              text: "USCIS says that after it approves a Form I-765, the card should be produced within 2 weeks.",
            },
            {
              title: "Mailing: USPS Priority Mail",
              text: "The card goes to the address on your application. USCIS suggests using Case Status Online to find the USPS tracking number.",
            },
            {
              title: "No card after 30 days",
              text: "USCIS asks you to allow a total of 30 days from approval before you ask about it. After that, report it through the [e-Request tools](https://egov.uscis.gov/e-request/Intro.do).",
            },
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Moved since you filed?",
          text: "Update your address with both USCIS and USPS right away. USCIS warns that if you don't, your card could get lost and you may need to apply and pay again. See [how to change your address with USCIS](/answers/how-to-change-address-with-uscis).",
        },
        "The full path, with what each card message means, is in [New Card Is Being Produced: what happens next](/blog/new-card-is-being-produced).",
      ],
    },
    {
      id: "renewals",
      heading: "Renewing: file early",
      blocks: [
        [
          "**When to file.** USCIS generally recommends filing a renewal up to 180 days before your current card expires. Some categories have their own timing, so check the Form I-765 instructions for yours.",
          "**No automatic extension for new renewals.** If you file a renewal on or after October 30, 2025, your current card is no longer automatically extended while you wait. Renewals filed before that date keep the extension they had.",
          "**STEM OPT is different.** A STEM OPT extension filed on time still lets you keep working for up to 180 days while it's pending. See [the STEM OPT 180-day rule](/blog/stem-opt-extension-2026).",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "Filing by mail in December 2026",
          text: "On December 1, 2026, USCIS changed the filing location for paper I-765s. It accepts forms sent to a previous location if they're postmarked on or before January 4, 2027. Check the Direct Filing Addresses page linked from USCIS's [Form I-765 page](https://www.uscis.gov/i-765), or file online.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "How do I check my EAD status?",
      a: "Enter the 13-character receipt number from your Form I-765 receipt notice in USCIS Case Status Online, or sign in to your USCIS online account, which shows up to the last five actions on your case.",
    },
    {
      q: "How long does an EAD take in 2026?",
      a: "It depends on your category. In USCIS data checked November 24, 2026, posted times ran from 1 month for a first asylum-based application to 19 months for an asylum-based renewal, with 6 months for OPT and 12.5 to 16 months for green card applicants.",
    },
    {
      q: "My EAD was approved. When will the card arrive?",
      a: "USCIS says the card should be produced within 2 weeks of approval and is mailed by USPS Priority Mail. Allow 30 days from approval before you ask USCIS about a missing card.",
    },
    {
      q: "Where do I find the tracking number for my EAD card?",
      a: "USCIS says to use Case Status Online. Once the card is mailed, the status shows a USPS tracking number.",
    },
    {
      q: "Can I work while my EAD renewal is pending?",
      a: "Not on an automatic extension if you filed the renewal on or after October 30, 2025. You can work only while you hold valid work authorization, so file as early as your category allows.",
    },
    {
      q: "Do I check my EAD with my I-485 receipt number?",
      a: "No. The I-765 has its own receipt number, even when you filed it in the same package as the I-485.",
    },
  ],
  sources: [STATUS_SRC.i765, STATUS_SRC.caseStatus, STATUS_SRC.times, STATUS_SRC.eRequest, OPT_SRC.autoExtension, OPT_SRC.eadRule, STATUS_SRC.fees],
  links: [
    { href: "/blog/i-765-approved-i-485-still-pending", label: "I-765 approved but I-485 still pending" },
    { href: "/blog/opt-biometrics#milestones", label: "Count days since OPT biometrics" },
    { href: "/blog/uscis-new-filing-addresses-december-2026", label: "New USCIS mailing addresses from December 1, 2026" },
    { href: "/processing-times/i-765", label: "Form I-765 processing time by category" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
    { href: "/blog/ead-delays-2026", label: "EAD taking too long? What you can do" },
    { href: "/blog/new-card-is-being-produced", label: "New Card Is Being Produced: what happens next" },
  ],
};
