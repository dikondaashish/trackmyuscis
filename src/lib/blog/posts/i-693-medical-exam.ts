/**
 * Facts read 2026-12-03 on uscis.gov:
 * - Form I-693 page (updated 07/24/2026): the I-693 (or a partial one) must go in with the I-485
 *   since December 2, 2024 or USCIS may reject the I-485; who files a partial I-693 (Parts 1-5, 7
 *   and 10); online I-485 filers open the envelope, upload the form and keep the original and the
 *   envelope until the decision; mail filers send it sealed; refiling an opened I-693 after a lockbox
 *   rejection; edition 01/20/25 (only edition accepted when the civil surgeon signs July 3, 2025 or
 *   later); civil surgeons set their own fees.
 * - Policy Manual Vol. 8, Part B, Chapter 4: an I-693 signed on or after November 1, 2023 is valid
 *   only for the application it was submitted with, for as long as that application is pending (June
 *   11, 2025 policy alert); signed before November 1, 2023, 2 years from the signature; the 60-day
 *   signature rule was removed on March 31, 2023; officers can still ask for a new exam.
 * - "Finding a Medical Doctor": the myUSCIS civil surgeon finder; USCIS doesn't regulate fees; many
 *   civil surgeons don't take insurance; bring the latest I-693, fill in Part 1, don't sign until told,
 *   bring vaccination records; don't open the sealed envelope (paper filing).
 * - "Vaccination Requirements" (designated civil surgeons): the listed vaccines plus others CDC
 *   requires from ACIP recommendations.
 * - Fee schedule G-1055 (edition 11/30/26): Form I-693 $0.
 * No exam price is quoted: USCIS gives none and fees vary by doctor.
 * Demand (Keyword Planner, US, monthly): i-693 medical exam and uscis medical exam 1K–10K each.
 */
import cover from "@/assets/blog/i-693-medical-exam.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  i693: { label: "USCIS: Form I-693, Report of Immigration Medical Examination and Vaccination Record", href: "https://www.uscis.gov/i-693" },
  policy: {
    label: "USCIS Policy Manual: Volume 8, Part B, Chapter 4, Review of Medical Examination Documentation",
    href: "https://www.uscis.gov/policy-manual/volume-8-part-b-chapter-4",
  },
  doctor: {
    label: "USCIS: Finding a medical doctor",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/finding-a-medical-doctor",
  },
  finder: { label: "myUSCIS: Find a civil surgeon", href: "https://my.uscis.gov/findadoctor" },
  vaccines: { label: "USCIS: Vaccination requirements", href: "https://www.uscis.gov/tools/designated-civil-surgeons/vaccination-requirements" },
};

export const i693MedicalExam: BlogPost = {
  slug: "i-693-medical-exam",
  title: "I-693 medical exam: when to get it, how long it's valid and how to file it",
  seoTitle: "I-693 Medical Exam in 2026: Rules, Validity, Filing",
  description:
    "The I-693 immigration medical exam in 2026: it must go in with your I-485, it's valid only for that application, how to find a civil surgeon and what to bring.",
  topic: "Green card",
  published: "2026-12-03",
  author: "surya",
  updated: "2026-12-03",
  cover: {
    src: cover,
    alt: "A smiling doctor in a clinic hands a sealed envelope across the desk to a young man, with a vaccination record card on the desk",
  },
  answer:
    "If you're applying for a green card from inside the U.S., you need an immigration medical exam on Form I-693 from a USCIS-designated civil surgeon, and you must send it with your Form I-485. Otherwise USCIS may reject the application. An I-693 signed on or after November 1, 2023 is valid only for the application it's filed with, so if that I-485 is denied or withdrawn, you'll need a new exam.",
  takeaways: [
    "Since December 2, 2024 the I-693 can't be sent later: it goes in **with** the I-485.",
    "There's no 60-day deadline anymore. You can get the exam any time before you file.",
    "One exam, one application: a denied or withdrawn I-485 means a new exam for the next one.",
    "USCIS charges nothing for the form. The civil surgeon sets the exam price, and many don't take insurance.",
    "Filing on paper? Send the envelope sealed. Filing online? Open it, upload the form and keep the original.",
  ],
  sections: [
    {
      id: "who-needs-it",
      heading: "Who needs the I-693",
      blocks: [
        "Almost everyone who files Form I-485 to get a green card from inside the U.S. It shows you're not inadmissible on health grounds and that you have the required vaccinations. People getting a visa through a consulate abroad see a panel physician instead and don't use this form.",
        "Some applicants who already had their exam abroad send only a **partial I-693** (Parts 1 to 5, Part 7 and the Part 10 vaccination record):",
        [
          "Refugees who had their exam with a panel physician abroad.",
          "Derivative asylees who had their exam abroad and apply within 1 year of becoming eligible.",
          "K-1 fiancé(e)s, K-3 spouses and their children, and certain Afghan nationals who arrived during Operation Allies Welcome, if their vaccination record from the exam abroad wasn't properly completed. For K visa holders the exam abroad must be no more than 1 year before they file.",
        ],
        "If an exam abroad found a Class A condition, or there's reason to think you have one now, you may need a full new exam. The [Form I-693 page](https://www.uscis.gov/i-693) lists the details.",
      ],
    },
    {
      id: "validity",
      heading: "How long the medical exam is valid",
      blocks: [
        "This changed on June 11, 2025, and many older guides still give the old rule.",
        {
          kind: "table",
          caption: "Validity of Form I-693 (USCIS Policy Manual)",
          head: ["Civil surgeon signed it", "Valid for"],
          rows: [
            ["On or after November 1, 2023", "Only the application it's filed with, for as long as that application is pending"],
            ["Before November 1, 2023", "2 years from the civil surgeon's signature"],
          ],
          note: "Even a valid I-693 isn't final: if an officer has reason to think your health has changed, USCIS can ask for a new or updated exam.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Refiling after a denial? Get a new exam",
          text: "If the I-485 your I-693 went with is denied or withdrawn, the exam can't be reused. Plan for a new one before you file again.",
        },
        "The old rule that the application had to be filed within 60 days of the doctor's signature was removed on March 31, 2023. You can do the exam early, as long as it's in the envelope when you file.",
      ],
    },
    {
      id: "exam-day",
      heading: "Booking the exam and what to bring",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Find a civil surgeon",
              text: "Only a USCIS-designated civil surgeon can do the exam. Search by ZIP code with the [myUSCIS civil surgeon finder](https://my.uscis.gov/findadoctor), or call the USCIS Contact Center at 800-375-5283.",
            },
            {
              title: "Compare prices",
              text: "USCIS doesn't set or regulate the fee. Call two or three doctors: prices vary, many don't accept insurance, and insurance may not cover parts of the exam.",
            },
            {
              title: "Bring the form and your records",
              text: "Print the current edition of Form I-693 (01/20/25), fill in Part 1 and don't sign it until the doctor tells you to. Bring your medical records, including vaccination records.",
            },
            {
              title: "Vaccines",
              text: "The doctor checks the vaccines CDC requires for immigrants: measles, mumps, rubella, polio, tetanus and diphtheria, pertussis, Hib and hepatitis B, plus others CDC adds from national recommendations.",
            },
            {
              title: "Collect the sealed envelope",
              text: "The doctor puts the signed I-693 in a sealed envelope and gives it to you. Don't accept it unsealed. You file it, not the doctor.",
            },
          ],
        },
      ],
    },
    {
      id: "filing",
      heading: "How to file the I-693 with your I-485",
      blocks: [
        {
          kind: "table",
          caption: "Paper or online",
          head: ["You file the I-485", "What to do with the I-693"],
          rows: [
            ["By mail", "Put the sealed envelope, unopened, in the same package as the I-485. USCIS won't accept an envelope that's been opened or altered."],
            ["Online", "Open the envelope, upload the completed I-693 with the application, and keep the original form and envelope until USCIS decides your case. You may be asked to bring or send them."],
          ],
        },
        "If the lockbox rejects your package (for example for a missing fee or signature) and returns the envelope opened, you can refile with that opened original I-693, the documents the doctor included, and a copy of the rejection notice.",
        {
          kind: "callout",
          tone: "info",
          title: "Free to file",
          text: "The USCIS fee for Form I-693 is $0. The only cost is what the civil surgeon charges.",
        },
      ],
    },
    {
      id: "after",
      heading: "After you file",
      blocks: [
        "USCIS reviews the I-693 with the rest of your I-485. Your next step is usually a [biometrics appointment](/answers/uscis-biometrics-appointment). If something is missing, such as a vaccine or a test, USCIS can send a request for evidence. Answer it by the deadline on the notice.",
        "Family-based I-485s took from 9.5 to 38.5 months at field offices in USCIS's November 2026 numbers. [Save your I-485 receipt number](/sign-up) and we check it with USCIS about once a day, so you see an RFE or an interview notice as soon as the status changes.",
      ],
    },
  ],
  faq: [
    {
      q: "Can I file my I-485 now and send the medical exam later?",
      a: "No. Since December 2, 2024 the I-693 must be filed with the I-485, or USCIS may reject the application.",
    },
    {
      q: "How long is an I-693 medical exam valid in 2026?",
      a: "If the civil surgeon signed it on or after November 1, 2023, it's valid only for the application it was filed with, for as long as that application is pending. One signed earlier is valid for 2 years from the signature.",
    },
    {
      q: "How much does the immigration medical exam cost?",
      a: "USCIS charges $0 for Form I-693. The civil surgeon sets the price of the exam and vaccines, so call a few to compare. Many don't accept insurance.",
    },
    {
      q: "Do I need to file within 60 days of the exam?",
      a: "No. That rule was removed on March 31, 2023.",
    },
    {
      q: "Should I open the sealed envelope?",
      a: "Only if you file your I-485 online, because you have to upload the form. Keep the original and the envelope. If you file by mail, send it sealed.",
    },
  ],
  sources: [SRC.i693, SRC.policy, SRC.doctor, SRC.finder, SRC.vaccines, STATUS_SRC.i485, STATUS_SRC.fees],
  links: [
    { href: "/forms/i-485", label: "Form I-485: green card from inside the U.S." },
    { href: "/blog/i-485-status-check", label: "I-485 status check" },
    { href: "/blog/i-864-affidavit-of-support", label: "I-864 affidavit of support: 2026 income requirement" },
    { href: "/processing-times/i-485", label: "I-485 processing times" },
  ],
};
