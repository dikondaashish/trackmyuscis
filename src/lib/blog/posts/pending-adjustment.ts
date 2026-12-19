import family from "@/assets/blog/i-130-case-status.jpg";
import work from "@/assets/blog/ead-status-check.jpg";
import type { BlogPost } from "../types";

const sources = [
  { label: "USCIS case status", href: "https://egov.uscis.gov/" },
  { label: "USCIS adjustment of status", href: "https://www.uscis.gov/i-485" },
  { label: "USCIS processing times and case inquiries", href: "https://egov.uscis.gov/processing-times/" },
];
const links = [
  { href: "/blog/i-485-status-check", label: "Read your I-485 status" },
  { href: "/processing-times/i-485", label: "Find your I-485 inquiry date" },
  { href: "/answers/contact-uscis-about-delayed-case", label: "Contact USCIS about a delayed case" },
];
const article = {
  author: "team", published: "2026-12-18", updated: "2026-12-18", topic: "Green card",
} as const;

export const petitionApproved: BlogPost = {
  ...article,
  slug: "i-130-approved-i-485-still-pending",
  title: "I-130 approved but I-485 still pending — what should I check?",
  seoTitle: "I-130 Approved but I-485 Still Pending? Next Steps",
  description: "Match the approval notice to the right receipt, check your pending I-485 and find your case inquiry date. See what changes if you’re using a consulate.",
  cover: { src: family, ogSlug: "i-130-case-status", alt: "A family on a video call next to a laptop showing a case timeline" },
  answer: "An I-130 approval confirms that USCIS accepted the family petition. Your green card application gets its own decision. If you filed Form I-485, use its separate receipt number to check for a notice, an interview or a decision.",
  takeaways: [
    "Look for the form number on the approval notice before checking the receipt.",
    "Use the original I-485 receipt date to check processing times. The I-130 approval date measures a different event.",
    "If you are going through a consulate, follow the instructions on the approval notice and check where the petition was sent.",
  ],
  sections: [
    { id: "two-receipts", heading: "Which case was approved?", blocks: [
      "Suppose a couple filed both forms in May. In October the petitioner gets an approval notice, but the applicant’s account still shows fingerprints were taken. Start with the form number at the top of each notice.",
      { kind: "table", caption: "Example of two cases filed together", head: ["Notice", "What it tells you", "Where to look next"], rows: [
        ["I-130 approved in October", "USCIS approved the family petition.", "Keep that notice. Check the separate I-485 receipt."],
        ["I-485 received in May", "The applicant filed for adjustment. The last update may be months old.", "Check for mail and online notices under this receipt."],
        ["I-765 approved, if filed", "This update concerns work authorization.", "Follow card production separately from the green card case."],
      ], note: "These dates illustrate how to read notices. They are not processing-time estimates." },
      "If all you have is the petition receipt, check with the applicant or their representative for a separate I-485 receipt. A pending I-485 cannot be inferred from an I-130 approval alone.",
    ] },
    { id: "pending", heading: "How long after I-130 approval will the I-485 take?", blocks: [
      "There is no fixed countdown from one approval to the other. USCIS publishes times for the application itself. Subtracting the months you already waited from an office statistic can give a misleading answer.",
      { kind: "steps", items: [
        { title: "Check the latest I-485 notice", text: "Use the applicant’s receipt at [USCIS Case Status Online](https://egov.uscis.gov/). Review mailed notices and the documents in your online account, if available. Follow any response or appointment instructions on the notice." },
        { title: "Check whether a visa number matters for your category", text: "If you are in a family preference category, check the [Visa Bulletin](/visa-bulletin#check) for your category and country. A filing date and a final action date answer different questions." },
        { title: "Check the inquiry date", text: "Choose the right category and office in [I-485 processing times](/processing-times/i-485#check). Enter the received date on the I-485 notice. Verify the result with USCIS before sending an inquiry." },
      ] },
      "If your interview has already happened, check for written follow-up under the I-485 receipt. An officer’s comments at the interview cannot tell you when a decision notice will arrive.",
    ] },
    { id: "consular", heading: "What if you applied through a consulate?", blocks: [
      "An immigrant visa application abroad follows a different path. Look for the destination on the I-130 approval notice. If USCIS sent the petition to the State Department, follow the [National Visa Center steps](/blog/nvc-case-status). The NVC case number is different from the USCIS receipt.",
      "If the notice describes a different process than you expected, ask USCIS or a qualified immigration professional to review it before filing another application.",
    ] },
  ],
  faq: [
    { q: "Does approval of my I-130 give me a green card?", a: "No. Approval of the petition alone does not grant immigration status. Look for a separate adjustment decision or follow the immigrant visa process." },
    { q: "Is it normal for the two status pages to show different dates?", a: "Yes. Each form has its own receipt and history. A new update on the petition may leave the application history unchanged." },
    { q: "Can I use the petition receipt to track my work permit?", a: "Use the receipt for Form I-765. A work permit application has its own status and card updates." },
  ],
  sources: [...sources, { label: "USCIS family petitions", href: "https://www.uscis.gov/i-130" },
    { label: "USCIS concurrent filing", href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/concurrent-filing" }],
  links: [...links, { href: "/blog/i-765-approved-i-485-still-pending", label: "Work permit approved while waiting for a green card" }],
};

export const workPermitApproved: BlogPost = {
  ...article,
  slug: "i-765-approved-i-485-still-pending",
  title: "I-765 approved but I-485 still pending — what happens next?",
  seoTitle: "I-765 Approved, I-485 Still Pending | EAD and Next Steps",
  description: "Find your EAD delivery updates, check your separate I-485 receipt and learn which notices to watch for while you wait for a green card decision.",
  cover: { src: work, ogSlug: "ead-status-check", alt: "A work permit applicant checking a delivery update beside an envelope" },
  answer: "If you applied for a work permit while waiting for adjustment of status, an I-765 approval is a decision about work authorization. Your I-485 can stay pending. Check the I-765 for EAD delivery and the I-485 for your green card decision.",
  takeaways: [
    "The form number tells you which card a production or mailing update refers to.",
    "The EAD approval date cannot predict a green card interview or decision date.",
    "Have the I-485 received date ready when checking whether you can ask about a delay.",
  ],
  sections: [
    { id: "which-card", heading: "Which card is being produced?", blocks: [
      "A status update may just say “New Card Is Being Produced.” Open the case that generated the message. Compare the receipt with the ones on your notices before assuming which document is on its way.",
      { kind: "table", caption: "Match the message to its receipt", head: ["Receipt", "Update", "What to follow"], rows: [
        ["I-765", "Case approved", "Review the work authorization notice. Check this receipt for production and mailing."],
        ["I-765", "Card was mailed", "Look for a tracking number. Check the delivery address."],
        ["I-485", "Case is being actively reviewed", "Watch this separate case for a request, interview or decision."],
        ["I-485", "Case approved", "Read the adjustment approval notice and check this receipt for green card delivery."],
      ] },
      "For example, if your I-765 changes to “Card Was Mailed” on Friday but your I-485 still shows a biometrics update from April, follow the work permit tracking number. Keep checking the April case separately.",
      "For a missing envelope, use the [card delivery guide](/blog/new-card-is-being-produced). If you filed for student OPT, see the [OPT timeline](/blog/opt-processing-time-2026) instead.",
    ] },
    { id: "next", heading: "What to check while your green card is pending", blocks: [
      "Start with the [I-485 receipt](/blog/i-485-status-check). Read any request for evidence carefully, including the response deadline. Check appointment notices even if you have already given biometrics for a different application.",
      "Find your category on the [I-485 processing page](/processing-times/i-485#check). Use the received date from that application, even if the work permit arrived much later. Check the official USCIS inquiry tool before contacting the agency.",
      "If a relative filed for you, you may also see a separate [I-130 approval](/blog/i-130-approved-i-485-still-pending). Each form can move on a different day.",
    ] },
    { id: "documents", heading: "What can the approval message tell me about work and travel?", blocks: [
      "Check the document’s category and validity dates. A status screen alone cannot tell you which evidence your employer can accept. Consult [USCIS Form I-9 guidance](https://www.uscis.gov/i-9-central/form-i-9-acceptable-documents) before relying on a notice.",
      { kind: "callout", tone: "warning", title: "Check travel documents separately", text: "Do not assume an I-765 approval authorizes travel. Check your documents and get individual advice before leaving the United States while adjustment is pending." },
    ] },
  ],
  faq: [
    { q: "How many days after EAD approval will my green card arrive?", a: "There is no reliable interval. Use your I-485 receipt to check its status and processing time independently." },
    { q: "Do I have to file another I-485 when my work permit arrives?", a: "Receiving a work permit does not by itself require another adjustment application. Check your existing I-485 status and any written instructions from USCIS." },
    { q: "Can I track both receipts?", a: "Yes. Check each receipt separately and save both in your account. Each status history belongs to one application." },
  ],
  sources: [...sources, { label: "USCIS Employment Authorization Document", href: "https://www.uscis.gov/green-card/employment-authorization-document" },
    { label: "USCIS travel documents", href: "https://www.uscis.gov/i-131" }],
  links: [...links, { href: "/blog/ead-status-check", label: "Track an EAD through delivery" }],
};
