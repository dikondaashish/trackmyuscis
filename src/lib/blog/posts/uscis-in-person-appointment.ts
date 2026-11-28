/**
 * Facts read 2026-11-28: USCIS field offices page (updated 04/17/2026), Contact Center page (updated
 * 10/13/2026) and replace-your-green-card page (updated 09/12/2025). "InfoPass" isn't used on these
 * pages. The pages don't list what to bring, so that section is marked as our suggestion.
 * Demand: "uscis infopass appointment" 1K–10K a month and rising (Keyword Planner, US).
 */
import cover from "@/assets/blog/uscis-in-person-appointment.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const uscisInPersonAppointment: BlogPost = {
  slug: "uscis-in-person-appointment",
  title: "USCIS in-person appointment: how to get one now that InfoPass is gone",
  seoTitle: "USCIS Appointment (InfoPass): How to Get One in 2026",
  description:
    "USCIS field offices don't take walk-ins. Who can get an in-person appointment, how to request one online or by phone, and what replaced InfoPass.",
  topic: "Case status",
  published: "2026-11-28",
  author: "surya",
  updated: "2026-11-28",
  cover: {
    src: cover,
    alt: "A woman holding a folder and an appointment notice walks toward the entrance of a plain office building, with a calendar page and a clock shown beside her",
  },
  answer:
    "USCIS field offices do not allow walk-ins. You need an appointment, which you request online at my.uscis.gov or by calling the USCIS Contact Center at 800-375-5283. USCIS gives in-person appointments for specific needs, such as an emergency travel document or proof of your immigration status to work or travel. The old InfoPass self-scheduling system is no longer mentioned on USCIS's pages.",
  takeaways: [
    "No walk-ins: USCIS says you must have an appointment to visit a field office.",
    "Request one online at my.uscis.gov/en/appointment/v2 or by calling 800-375-5283.",
    "Reasons USCIS lists: emergency travel documents, proof of status to work or travel, and a green card granted by an immigration judge.",
    "For emergency advance parole, USCIS says to call the Contact Center to make the appointment.",
    "Most case questions don't need a visit. Check your status and the online tools first.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What replaced InfoPass",
      blocks: [
        "InfoPass was the system that let anyone book a field office visit online. USCIS's field office and contact pages no longer mention it. Today a visit works like this: you ask for an appointment, and USCIS decides whether your situation needs one.",
        {
          kind: "callout",
          tone: "warning",
          title: "Don't just show up",
          text: "USCIS states that field offices do not allow walk-ins and that you must have an appointment to visit an office.",
        },
      ],
    },
    {
      id: "who-qualifies",
      heading: "When USCIS gives an in-person appointment",
      blocks: [
        {
          kind: "table",
          caption: "Reasons USCIS lists for in-person help",
          head: ["Your situation", "How to ask"],
          rows: [
            ["You need an emergency travel document", "Online request or Contact Center"],
            ["You need proof of your immigration status to work or travel", "Online request or Contact Center"],
            ["An immigration judge granted you permanent residence", "Online request or Contact Center"],
            ["Emergency advance parole (you filed or are filing Form I-131)", "Call the Contact Center. USCIS says these applicants need to call."],
          ],
          note: "Source: USCIS, [Contact Center](https://www.uscis.gov/contactcenter) and [Field offices](https://www.uscis.gov/about-us/find-a-uscis-office/field-offices), read November 28, 2026.",
        },
        "Interviews, naturalization ceremonies and biometrics are different. USCIS schedules those itself and mails you a notice. You don't request them.",
        "Proof of status often means a temporary stamp in your passport, which USCIS calls an ADIT stamp. USCIS says it may issue one after you file to replace a green card, and directs you to the Contact Center to ask about it.",
      ],
    },
    {
      id: "how-to-request",
      heading: "How to request an appointment",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Check whether you need a visit",
              text: "Look at your case status first. Many questions are answered there or through an online inquiry. [Track your case](/#track) in a free TrackMyUSCIS account to see where it stands and what the status means.",
            },
            {
              title: "Use the online request form",
              text: "Go to [my.uscis.gov/en/appointment/v2](https://my.uscis.gov/en/appointment/v2), choose your reason and explain why you need to be seen.",
            },
            {
              title: "Or call the Contact Center",
              text: "Call 800-375-5283 (TTY 800-767-1833) Monday to Friday, 8 a.m. to 8 p.m. Eastern. Requests for in-person document services go to a USCIS officer (Tier 2), who may call or email you back. See [how to reach a live person at USCIS](/blog/uscis-phone-number-live-person).",
            },
            {
              title: "Wait for confirmation",
              text: "Go only when USCIS confirms a date, time and office. Check the address on your notice: USCIS says to use the notice to confirm which field office to visit.",
            },
          ],
        },
      ],
    },
    {
      id: "at-the-office",
      heading: "On the day",
      blocks: [
        "USCIS's rules for field offices:",
        [
          "**No weapons.** Federal law prohibits firearms, knives, pepper spray and ammunition at any USCIS facility.",
          "**No recording or photos** inside field offices, except where allowed at naturalization ceremonies.",
          "**Offices can close** for bad weather or unexpected events. Check USCIS's office closings page before you travel.",
          "**Lawyers attend in person.** Since May 18, 2026, USCIS requires legal representatives to be physically present at interviews.",
        ],
        "USCIS's pages don't give a general list of what to bring, so follow your appointment notice. As a sensible minimum, bring the notice or confirmation, your passport or other photo ID, your receipt notices, and the documents that show the urgent need, such as a travel booking or an employer's letter.",
      ],
    },
    {
      id: "reschedule",
      heading: "Rescheduling an appointment USCIS gave you",
      blocks: [
        [
          "**Interviews and oath ceremonies:** the Contact Center's first-level representatives handle rescheduling requests.",
          "**Biometrics:** reschedule through your USCIS online account. USCIS says you can't reschedule an appointment that has already been rescheduled two or more times, is within 12 hours of its scheduled time, or has already passed. See [the biometrics appointment](/answers/uscis-biometrics-appointment).",
        ],
      ],
    },
    {
      id: "if-refused",
      heading: "If you can't get an appointment",
      blocks: [
        [
          "**Urgent need for a decision:** see whether an [expedite request](/blog/uscis-expedite-request) fits.",
          "**Case past its posted time:** send a case inquiry. See [what to do about a delayed case](/answers/contact-uscis-about-delayed-case).",
          "**Missing notice or card:** see [how your card gets to you](/blog/new-card-is-being-produced).",
          "**Complicated or urgent situations:** a licensed immigration attorney can help. [Find an immigration lawyer](/lawyers).",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "Can I walk into a USCIS office without an appointment?",
      a: "No. USCIS says its field offices do not allow walk-ins and that you must have an appointment to visit.",
    },
    {
      q: "How do I make a USCIS appointment?",
      a: "Request one online at my.uscis.gov/en/appointment/v2 or call the USCIS Contact Center at 800-375-5283. USCIS decides whether your situation needs an in-person visit.",
    },
    {
      q: "Does InfoPass still exist?",
      a: "USCIS's field office and contact pages no longer mention InfoPass. Appointments are now requested through the online form or the Contact Center.",
    },
    {
      q: "What can I get an in-person USCIS appointment for?",
      a: "USCIS lists emergency travel documents, proof of your immigration status to work or travel, and cases where an immigration judge granted permanent residence.",
    },
    {
      q: "How do I get an emergency advance parole appointment?",
      a: "USCIS says applicants filing Form I-131 for emergency advance parole need to call the Contact Center to make an appointment.",
    },
    {
      q: "Can I reschedule my biometrics appointment?",
      a: "Yes, through your USCIS online account, unless it has already been rescheduled two or more times, is within 12 hours, or has passed.",
    },
  ],
  sources: [STATUS_SRC.fieldOffices, STATUS_SRC.contactCenter, STATUS_SRC.appointment, STATUS_SRC.replaceCard],
  links: [
    { href: "/blog/uscis-phone-number-live-person", label: "USCIS phone number: how to reach a live person" },
    { href: "/blog/uscis-expedite-request", label: "USCIS expedite requests: who qualifies and how to ask" },
    { href: "/answers/uscis-biometrics-appointment", label: "What happens at a biometrics appointment" },
    { href: "/answers/contact-uscis-about-delayed-case", label: "What to do about a delayed USCIS case" },
  ],
};
