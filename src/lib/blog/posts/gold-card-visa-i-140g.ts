/**
 * Facts read 2026-12-11:
 * - Executive Order 14351, "The Gold Card", signed September 19, 2025, 90 FR 46031 (September 24, 2025), govinfo
 *   PDF read in full: Commerce-run program; unrestricted gift under 15 U.S.C. 1522 of $1 million (individual) or
 *   $2 million (corporation on behalf of an individual); gift treated as evidence for EB-1A (1153(b)(1)(A)),
 *   exceptional ability (1153(b)(2)(A)) and a national interest waiver (1153(b)(2)(B)); subject to visa number
 *   limits; corporate transfer; administrative, maintenance and transfer fees; consider expanding to EB-5.
 * - USCIS Form I-140G instructions, edition 09/11/26 (PDF read with pdftotext): self or corporate petitioner; two
 *   classifications, EB-1 extraordinary ability and EB-2 exceptional ability with a national interest waiver, and
 *   the State Department may assign either at visa processing; visa bulletin wait may differ; immigrant visa at a
 *   U.S. embassy or consulate abroad; $15,000 per person, not refundable, in addition to the gift; $1 million per
 *   accompanying spouse or child; gift wired to Commerce after the visa interview and before visa issuance; proof
 *   of lawful source of funds; corporate org chart and 3 years of records; biometrics/interview possible;
 *   commemorative plaque isn't proof of status; corporate card can transfer to new beneficiaries after
 *   relinquishment.
 * - USCIS Form I-140G page (updated 10/09/2026): online-only filing in a USCIS online account, only after
 *   registering on trumpcard.gov and receiving confirmation; $15,000 per person.
 * - trumpcard.gov (no date shown): "weeks" once the fee and application are received; some countries may wait a
 *   year or more; corporate 1% annual maintenance and 5% transfer fee; Platinum Card "coming soon" at $5 million,
 *   not yet released.
 * Not on any official page we read: a USCIS processing time for I-140G, how many have been approved, any lawsuit.
 * The Fee Schedule G-1055 (11/30/26) didn't list I-140G.
 * Demand (Keyword Planner, US, monthly): "gold card visa" 1K–10K.
 */
import cover from "@/assets/blog/gold-card-visa-i-140g.jpg";
import type { BlogPost } from "../types";

export const goldCardVisaI140g: BlogPost = {
  slug: "gold-card-visa-i-140g",
  title: "The Gold Card visa and Form I-140G: cost, eligibility and how it works",
  seoTitle: "Gold Card Visa: Cost, Form I-140G and How It Works",
  description:
    "The U.S. Gold Card: a $1 million gift ($2 million from a company) plus a $15,000 fee per person for an EB-1 or EB-2 green card. Who qualifies and the steps.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "surya",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A businesswoman reviews paperwork on a laptop at a desk, with a plain gold card resting on a folder beside a pen and a city skyline outside",
  },
  answer:
    "The Gold Card is a green card route created by Executive Order 14351 in September 2025. You, or a company on your behalf, make an unrestricted gift to the Department of Commerce of $1 million ($2 million from a company), plus $1 million for each spouse or child, and pay a $15,000 non-refundable fee per person. USCIS treats the gift as evidence for an EB-1 or EB-2 national interest waiver green card, filed online on Form I-140G, followed by an immigrant visa at a U.S. consulate abroad.",
  takeaways: [
    "**Gift:** $1 million from an individual, or $2 million from a company for one person, plus **$1 million per spouse or child**.",
    "**Fee:** $15,000 per person, **not refundable**, paid before the petition. The gift is wired later, after the visa interview.",
    "It leads to a **green card in EB-1 or EB-2**, so the usual visa limits and Visa Bulletin waits still apply.",
    "Form I-140G is **online only**, and only after registering on trumpcard.gov and getting confirmation.",
    "The **Platinum Card** ($5 million) hasn't been launched.",
  ],
  sections: [
    {
      id: "what-it-is",
      heading: "What the Gold Card is",
      blocks: [
        "Executive Order 14351, signed on September 19, 2025, told the Department of Commerce, with State and Homeland Security, to set up a Gold Card program. It doesn't create a new visa category. Instead, it tells the agencies to treat the gift as evidence for categories that already exist: EB-1 extraordinary ability, EB-2 exceptional ability, and the EB-2 national interest waiver.",
        "USCIS published Form I-140G, Immigrant Petition for the Gold Card Program, with an edition date of 09/11/26.",
      ],
    },
    {
      id: "cost",
      heading: "How much it costs",
      blocks: [
        {
          kind: "table",
          caption: "Gold Card amounts",
          head: ["", "Individual (self-petitioner)", "Company (corporate petitioner)"],
          rows: [
            ["Gift for the main applicant", "$1 million", "$2 million"],
            ["Gift for each spouse or child", "$1 million", "$1 million"],
            ["Fee per person", "$15,000, not refundable", "$15,000, not refundable"],
            ["Ongoing fees", "None stated", "1% a year maintenance and 5% on transfer (per trumpcard.gov)"],
          ],
          note: "Sources: Executive Order 14351, the Form I-140G instructions (09/11/26) and trumpcard.gov. A family of four applying on its own would give $4 million and pay $60,000 in fees. State Department visa fees may be extra.",
        },
        "The instructions say the $15,000 fee won't be refunded whatever happens to the petition. The gift must come from money you can show was obtained lawfully, and you must document each source of funds.",
      ],
    },
    {
      id: "steps",
      heading: "How it works, step by step",
      blocks: [
        {
          kind: "steps",
          items: [
            { title: "Register on trumpcard.gov", text: "USCIS says you can file Form I-140G only after registering there and receiving confirmation that your submission was accepted." },
            { title: "Pay the $15,000 per person", text: "Paid as the instructions direct, before the petition is decided." },
            { title: "File Form I-140G online", text: "Only through a USCIS online account, never by mail. Include proof of funds and their lawful source; companies add an organizational chart and three years of records such as annual reports or audited financial statements." },
            { title: "Vetting and biometrics", text: "USCIS runs background checks and may ask for fingerprints, photos or an interview." },
            { title: "Immigrant visa interview abroad", text: "Once the petition is approved and a visa number is available, you and your family complete immigrant visa processing at a U.S. embassy or consulate." },
            { title: "Wire the gift", text: "After the interview, if everything else is approved, you get wire instructions and send the full gift to the Department of Commerce before the visa is issued, then upload proof to your USCIS account." },
            { title: "Enter as a permanent resident", text: "You're admitted at a U.S. port of entry as a green card holder. The optional commemorative plaque isn't proof of status; the green card is." },
          ],
        },
      ],
    },
    {
      id: "eligibility",
      heading: "Who qualifies and how long it takes",
      blocks: [
        [
          "**You still need to be admissible.** Criminal, security and other inadmissibility grounds apply. trumpcard.gov says national security and significant criminal risks are a basis for revocation.",
          "**EB-1 or EB-2 is assigned at the visa stage.** The instructions say the State Department may assign either one, and the waits differ by category and country. Check the [Visa Bulletin](/visa-bulletin).",
          "**Speed.** trumpcard.gov says the process should take weeks once the fee and application are received, but also that some countries may wait a year or more. USCIS hasn't published a processing time for I-140G.",
          "**Already in the U.S.?** The executive order mentions adjustment of status, but the I-140G instructions describe visa processing at a consulate abroad. Ask a lawyer how it applies to you.",
        ],
      ],
    },
    {
      id: "corporate",
      heading: "Company-sponsored Gold Cards",
      blocks: [
        "A company can give $2 million for an employee. If that person later gives up the Gold Card and their green card, the company can transfer it to a new employee, who goes through the full process and vetting again. If the new person brings more family members than were paid for before, the company adds $1 million for each extra person.",
      ],
    },
    {
      id: "compare",
      heading: "Gold Card or a regular EB-1A or EB-2 case?",
      blocks: [
        "The Gold Card is an unrestricted gift, not an investment: the money goes to the Department of Commerce. Without a Gold Card, EB-1A and the EB-2 national interest waiver need proof of your achievements instead. See [the EB-1A criteria](/blog/eb1a-criteria).",
        "Once you file, [save your receipt number with us](/sign-up) and we check the case every day and explain each status in plain English.",
      ],
    },
  ],
  faq: [
    {
      q: "How much does the Gold Card cost?",
      a: "A $1 million gift from an individual or $2 million from a company, plus $1 million for each spouse or child, and a $15,000 non-refundable fee per person.",
    },
    {
      q: "Is the Gold Card a green card?",
      a: "It leads to one. The gift is treated as evidence for an EB-1 or EB-2 national interest waiver immigrant visa, and you're admitted as a lawful permanent resident.",
    },
    {
      q: "Can I file Form I-140G by mail?",
      a: "No. USCIS says Form I-140G can only be filed through a USCIS online account, after registering on trumpcard.gov and getting confirmation.",
    },
    {
      q: "Is the $15,000 Gold Card fee refundable?",
      a: "No. The I-140G instructions say it won't be refunded regardless of the decision or how long it takes.",
    },
    {
      q: "Is the Platinum Card available?",
      a: "No. trumpcard.gov lists it as coming soon, with a $5 million contribution, and takes waitlist sign-ups only.",
    },
  ],
  sources: [
    {
      label: "Federal Register: Executive Order 14351, The Gold Card (90 FR 46031, September 24, 2025)",
      href: "https://www.federalregister.gov/documents/2025/09/24/2025-18602/the-gold-card",
    },
    { label: "USCIS: Form I-140G, Immigrant Petition for the Gold Card Program", href: "https://www.uscis.gov/i-140g" },
    { label: "USCIS: Form I-140G instructions, edition 09/11/26 (PDF)", href: "https://www.uscis.gov/sites/default/files/document/forms/i-140ginstr.pdf" },
    { label: "U.S. Department of Commerce: trumpcard.gov", href: "https://trumpcard.gov/" },
  ],
  links: [
    { href: "/blog/eb1a-criteria", label: "EB-1A criteria" },
    { href: "/blog/i-140-status-check", label: "I-140 status: how to check it" },
    { href: "/visa-bulletin", label: "Visa Bulletin" },
    { href: "/blog/nvc-case-status", label: "NVC case status" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
