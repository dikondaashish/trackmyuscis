/**
 * Facts read 2026-12-01:
 * - CBP I-94 website home page (read in Chrome; it blocks automated reads): who needs an I-94, the
 *   provisional I-94 for land borders and selected ferries, "Get Most Recent I-94/I-95" (records back
 *   to 1983 for most classes; "your lawful record of admission"), travel history for the past 10
 *   years (not an official record), the compliance tool (certain Visa Waiver Program admissions only).
 * - CBP "Arrival/Departure Forms: I-94 and I-94W": no paper form by default, electronic I-94 at land
 *   borders, CBP Link app, printing your own, departures by land, the 11-character number format since
 *   May 2019, the Admit Until Date.
 * - USCIS immediate relatives page: a copy of the I-94 is part of a green card application.
 * How to correct an I-94 error wasn't on these pages, so the post points to the site's Help section
 * instead of describing a process.
 * Demand: "i94" 100K–1M a month; "i94 travel history" 10K–100K.
 */
import cover from "@/assets/blog/how-to-get-your-i-94.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const howToGetYourI94: BlogPost = {
  slug: "how-to-get-your-i-94",
  title: "How to get your I-94: download your record, read it and check your travel history",
  seoTitle: "How to Get Your I-94 Online and Read It (2026)",
  description:
    "Get your most recent I-94 from CBP's official website or app, read the Admit Until Date, check your travel history, and learn why USCIS forms ask for it.",
  topic: "Case status",
  published: "2026-12-01",
  author: "surya",
  updated: "2026-12-01",
  cover: {
    src: cover,
    alt: "A traveler in an airport waiting area reads a printed one-page record, with a laptop on her knees, a suitcase beside her and a plane outside",
  },
  answer:
    "Your I-94 is the arrival and departure record U.S. Customs and Border Protection (CBP) creates when you're admitted or paroled into the United States. You can get your most recent one on CBP's I-94 website or the CBP Link app, using the “Get Most Recent I-94” option, and print it yourself. The date that matters most is the Admit Until Date: it says how long you may stay, and it isn't always the same as your visa's expiry date.",
  takeaways: [
    "CBP no longer hands out a paper I-94 by default. The record is electronic.",
    "Get it on CBP's I-94 website or in the CBP Link app with “Get Most Recent I-94”.",
    "The printout is your lawful record of admission. It's what you give anyone who asks for your admission information.",
    "The travel history tool covers the past 10 years, but CBP says it isn't an official record for legal purposes.",
    "USCIS asks for a copy of your I-94 with a green card application, so download it after every entry.",
  ],
  sections: [
    {
      id: "what-it-is",
      heading: "What the I-94 is",
      blocks: [
        "CBP's website describes the I-94 as your admission record and proof of legal visitor status. CBP now gathers arrival and departure information automatically from electronic travel records, so most travelers never fill in a paper form.",
        {
          kind: "table",
          caption: "Who gets an I-94",
          head: ["Traveler", "I-94?"],
          rows: [
            ["Visitors, students, workers and other nonimmigrants", "Yes, issued during admission at the port of entry"],
            ["U.S. citizens", "No"],
            ["Returning permanent residents", "No"],
            ["People arriving with immigrant visas", "No"],
            ["Most Canadian citizens visiting or in transit", "No"],
          ],
          note: "Source: CBP, [I-94 website](https://i94.cbp.dhs.gov/home).",
        },
      ],
    },
    {
      id: "get-it",
      heading: "How to get your most recent I-94",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Go to CBP's I-94 website or open the CBP Link app",
              text: "Use the official site at i94.cbp.dhs.gov. Other sites that offer to “retrieve” your I-94 aren't CBP.",
            },
            {
              title: "Choose “Get Most Recent I-94”",
              text: "Enter your details as they appear on the passport you used to enter. CBP says most admissions can be looked up back to 1983.",
            },
            {
              title: "Check every line",
              text: "Look at your name, date of birth, passport number, class of admission and Admit Until Date while the trip is fresh.",
            },
            {
              title: "Print or save it",
              text: "CBP says you can print your own I-94 from the site, and that this is the form you provide when someone asks for your admission information.",
            },
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Download it after every entry",
          text: "Each time you enter the U.S. you get a new record. Save the new one within a few days of arriving, so you find any mistake early.",
        },
      ],
    },
    {
      id: "read-it",
      heading: "How to read it",
      blocks: [
        [
          "**Admit Until Date.** How long you're allowed to stay on this entry. CBP says an I-94 is valid until the Admit Until Date shown on the paper form or the website.",
          "**Class of admission.** The status you were admitted in, such as a visitor, student or worker category.",
          "**I-94 number.** Eleven characters. Since May 2019 new numbers are 9 digits, then a letter, then a digit. Older all-number I-94s stay valid until their Admit Until Date.",
          "**Most recent date of entry.** The arrival this record belongs to.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "Your visa and your I-94 are different things",
          text: "The visa in your passport is for travelling to the U.S. and asking to be admitted. The I-94 says how long you may stay once admitted. Plan around the Admit Until Date.",
        },
        "If something on your record looks wrong, don't wait until you file a form that depends on it. CBP's I-94 website has a Help section for record problems.",
      ],
    },
    {
      id: "travel-history",
      heading: "Travel history and how long you can stay",
      blocks: [
        {
          kind: "table",
          caption: "The tools on CBP's I-94 website",
          head: ["Tool", "What it shows", "Limits CBP states"],
          rows: [
            ["Get Most Recent I-94", "Your current admission record", "Most classes back to 1983"],
            ["View Travel History", "Your U.S. arrivals and departures for the past 10 years", "A tool to assist you, not an official record for legal purposes. Some travel may not be shown."],
            ["View Compliance", "How much longer you may remain", "Only for certain Visa Waiver Program admissions. Not an official record."],
            ["Apply for I-94", "A provisional I-94 before arriving by land or selected ferries", "Saves time at the port of entry"],
          ],
          note: "Source: CBP, I-94 website.",
        },
        "Travel history is useful when a form asks for your past trips, such as the time outside the U.S. on a citizenship application. Check it against your passport stamps, because CBP says it may be incomplete.",
      ],
    },
    {
      id: "land-border",
      heading: "Arriving or leaving by land",
      blocks: [
        [
          "**Arriving.** CBP now issues I-94s electronically at land borders and no longer gives a paper stub. It encourages travelers to apply in advance on the I-94 website or the CBP Link app.",
          "**Leaving by air or sea.** CBP records your departure from the carrier's passenger information.",
          "**Leaving by land.** CBP warns that if you received an electronic I-94 and depart by land, your departure may not be recorded accurately. Keep your own proof that you left.",
          "**If you were given a paper I-94,** hand it in when you leave: to the airline, to Canadian border officers or to CBP.",
        ],
      ],
    },
    {
      id: "uscis",
      heading: "Why USCIS asks for your I-94",
      blocks: [
        "Many USCIS forms want proof of how you entered. For a green card application filed inside the U.S., USCIS lists a copy of your Form I-94, or of the CBP admission or parole stamp in your travel document, among the documents to send. It adds that if CBP gave you an electronic I-94, you may print a paper version from the CBP website.",
        [
          "**Green card (I-485):** shows you were inspected and admitted or paroled. See [I-485 status](/blog/i-485-status-check).",
          "**H-1B and other work statuses:** your authorized stay runs to the date on your I-94, which matters after a job loss. See [the H-1B 60-day grace period](/blog/h1b-layoff-60-day-grace-period).",
          "**Extensions approved by USCIS:** the approval notice (Form I-797) can come with a new I-94 at the bottom. See [what Form I-797 is](/answers/what-is-form-i-797).",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "How do I get my I-94 online?",
      a: "Go to CBP's I-94 website at i94.cbp.dhs.gov or use the CBP Link app, choose “Get Most Recent I-94”, enter your passport details and print or save the record.",
    },
    {
      q: "Do I still get a paper I-94 at the airport?",
      a: "Not by default. CBP creates the record electronically. You can print your own from the I-94 website, or ask for a paper form during inspection, which CBP handles in a secondary setting.",
    },
    {
      q: "What is the Admit Until Date on my I-94?",
      a: "It's the date your authorized stay on that entry ends. CBP says an I-94 is valid until the Admit Until Date shown on the form or on the I-94 website.",
    },
    {
      q: "Can I see my U.S. travel history?",
      a: "Yes. CBP's I-94 website shows arrivals and departures for the past 10 years. CBP says it's a tool to assist you and not an official record for legal purposes.",
    },
    {
      q: "What does an I-94 number look like?",
      a: "It has 11 characters. Since May 2019, new numbers are 9 digits, a letter in the 10th position and a digit in the 11th.",
    },
    {
      q: "Is my I-94 the same as my visa?",
      a: "No. The visa lets you travel to the U.S. and ask to be admitted. The I-94 is the record of your admission and shows how long you may stay.",
    },
  ],
  sources: [STATUS_SRC.i94Site, STATUS_SRC.cbpI94, STATUS_SRC.immediateRelatives],
  links: [
    { href: "/blog/i-485-status-check", label: "I-485 status: check your green card application" },
    { href: "/answers/what-is-form-i-797", label: "What is Form I-797?" },
    { href: "/blog/h1b-layoff-60-day-grace-period", label: "Laid off on H-1B: the 60-day grace period" },
    { href: "/blog/travel-on-opt-2026", label: "Travel on OPT in 2026" },
  ],
};
