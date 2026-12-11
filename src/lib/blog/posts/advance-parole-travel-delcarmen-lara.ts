/**
 * Facts read 2026-12-11:
 * - Matter of Delcarmen-Lara, 29 I&N Dec. 830 (BIA 2026), Interim Decision #4233, decided August 13, 2026 (EOIR PDF,
 *   read in full): headnote; overrules Matter of Arrabally and Yerrabelly, 25 I&N Dec. 771 (BIA 2012); plain meaning
 *   of "departure" in INA 212(a)(9)(B)(i)(II); notes that advance parole documents warned of inadmissibility;
 *   retroactivity analysis: "we will apply this new holding prospectively" and did not decide whether the
 *   respondent's January 2024 trip was a departure; scenarios like accidental departures left open; footnote on
 *   the Eleventh Circuit's Ortiz-Bouchet decision.
 * - USCIS Form I-131 page alert (page updated 12/01/2026): "As of Aug. 13, 2026, departing the United States after
 *   obtaining an Advance Parole Document is a departure" for INA 212(a)(9)(B)(i); immediate impact for certain
 *   holders of Form I-512L; may be inadmissible on return after more than 180 days of unlawful presence.
 * - INA 212(a)(9)(B)(i) as quoted in the decision: one year or more and seeking admission within 10 years of
 *   departure. The 180-day / 3-year prong is (i)(I) of the same section; USCIS's alert cites (B)(i) with the
 *   180-day figure.
 * No USCIS Policy Manual update implementing it was found on 2026-12-11. Nothing official found on how it applies to
 * TPS travel authorization (I-512T) or DACA, so the post doesn't claim either way.
 * Demand (Keyword Planner, US, monthly): "advance parole" 1K–10K; "matter of delcarmen lara" 100–1K, new.
 */
import cover from "@/assets/blog/advance-parole-travel-delcarmen-lara.jpg";
import type { BlogPost } from "../types";

const DECISION = "https://www.justice.gov/eoir/media/1457741/dl?inline";

export const advanceParoleTravelDelcarmenLara: BlogPost = {
  slug: "advance-parole-travel-delcarmen-lara",
  title: "Travelling on advance parole after Matter of Delcarmen-Lara: who now risks the 3- and 10-year bars",
  seoTitle: "Advance Parole Travel and Matter of Delcarmen-Lara",
  description:
    "Since August 13, 2026, leaving the U.S. on advance parole counts as a departure for the 3- and 10-year bars. Who is at risk, what USCIS says, and earlier trips.",
  topic: "Green card",
  published: "2026-12-11",
  author: "kiran",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A man sits at an airport gate holding a small travel document and looking out at a plane, with a suitcase beside him",
  },
  answer:
    "On August 13, 2026, the Board of Immigration Appeals decided in Matter of Delcarmen-Lara that leaving the U.S. on advance parole is a departure under the law's unlawful presence bars, overruling its 2012 decision in Matter of Arrabally and Yerrabelly. USCIS says that as of that date, someone with more than 180 days of unlawful presence who travels on advance parole may be inadmissible when they return. People who have never been unlawfully present in the U.S. aren't affected by this ground.",
  takeaways: [
    "**Advance parole no longer protects against the 3- and 10-year bars.** A trip abroad on it is now a departure.",
    "At risk: anyone who has built up **more than 180 days of unlawful presence**, for example after an overstay or entry without inspection.",
    "**Not affected by this ground:** people who were always in status, such as most H-1B, H-4 or F-1 holders who filed for a green card on time.",
    "The Board applies the new rule **prospectively**. It didn't decide whether earlier trips count.",
    "**Talk to a lawyer before travelling** if you've ever been out of status.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What the decision changed",
      blocks: [
        "The immigration law makes someone inadmissible if they were unlawfully present in the U.S. for more than 180 days and then leave (a 3-year bar), or for one year or more and then leave (a 10-year bar). Both are triggered by a departure from the United States.",
        "In 2012, in Matter of Arrabally and Yerrabelly, the Board held that a trip abroad on advance parole wasn't a departure for this purpose, because the person was expected to come back and continue their green card case. That's why people with past unlawful presence could travel on advance parole and still adjust status.",
        {
          kind: "table",
          caption: "Advance parole and the unlawful presence bars",
          head: ["", "Before August 13, 2026", "From August 13, 2026"],
          rows: [
            ["Leaving on advance parole", "Not a departure (Arrabally and Yerrabelly)", "A departure (Delcarmen-Lara)"],
            ["More than 180 days of unlawful presence, then a trip", "Bar not triggered by the trip", "May be inadmissible for 3 years on return"],
            ["One year or more of unlawful presence, then a trip", "Bar not triggered by the trip", "May be inadmissible for 10 years on return"],
            ["Never unlawfully present", "No bar", "No bar"],
          ],
          note: "Source: Matter of Delcarmen-Lara, 29 I&N Dec. 830 (BIA 2026), and USCIS's alert on the Form I-131 page.",
        },
        "The Board said the word departure has its plain meaning, to go away or leave, and that nothing in the law exempts advance parole trips. It also pointed out that advance parole documents have long warned that travel could make someone inadmissible.",
      ],
    },
    {
      id: "uscis",
      heading: "What USCIS says",
      blocks: [
        {
          kind: "callout",
          tone: "warning",
          title: "USCIS: immediate impact for advance parole holders",
          text: "USCIS's Form I-131 page says that as of August 13, 2026, departing the U.S. after getting an Advance Parole Document is a departure for the unlawful presence bars, that the decision has an immediate impact for certain people with valid Advance Parole Documents (Form I-512L) who are thinking about travelling, and that those with more than 180 days of unlawful presence may be inadmissible when they return.",
        },
        "USCIS hadn't issued a Policy Manual update on it when we checked on December 11, 2026.",
      ],
    },
    {
      id: "who",
      heading: "Who is at risk and who isn't",
      blocks: [
        [
          "**At risk:** people adjusting status who once overstayed a visa or were otherwise unlawfully present for more than 180 days, for example a spouse of a U.S. citizen who overstayed before marrying and filing an I-485.",
          "**Generally not affected by this ground:** people who have been in a lawful status or a period of authorized stay the whole time, such as an H-1B worker or F-1 student who filed for a green card while in status.",
          "**Not sure?** Unlawful presence has detailed rules, including periods that don't count. A lawyer can check your history before you book a ticket.",
        ],
        "The decision is about the unlawful presence bars only. Other travel rules for pending cases still apply; see [Form I-131 status](/blog/i-131-status-check).",
      ],
    },
    {
      id: "earlier-trips",
      heading: "What about trips taken before August 13, 2026?",
      blocks: [
        "The Board ran a retroactivity test because it was overruling its own long-standing precedent, and concluded that it will apply the new holding prospectively. In the case itself, it didn't decide whether the respondent's January 2024 advance parole trip was a departure.",
        "The decision doesn't spell out how every earlier trip will be treated, and USCIS's alert speaks of departures as of August 13, 2026. If you travelled on advance parole before that date and have a pending green card case, have a lawyer review it.",
      ],
    },
    {
      id: "before-travel",
      heading: "Before you travel on advance parole",
      blocks: [
        {
          kind: "steps",
          items: [
            { title: "List every period you were out of status", text: "Overstays, entries without inspection, and gaps between statuses. Dates matter: more than 180 days and one year are the two thresholds." },
            { title: "Get legal advice if any period is close", text: "Ask whether you have unlawful presence and whether a waiver could apply. Don't rely on the old advance parole rule." },
            { title: "Weigh what a bar would mean", text: "A trip that triggers a bar can make you ineligible for the green card you applied for, unless a waiver is available and granted." },
            { title: "Keep your case moving", text: "Watch your I-485 status and respond quickly to any request for evidence." },
          ],
        },
        "[Save your receipt numbers with us](/sign-up) and we check your I-485 and I-131 every day and explain each status in plain English. If you need help with your history, [find an immigration lawyer](/lawyers).",
      ],
    },
  ],
  faq: [
    {
      q: "What is Matter of Delcarmen-Lara?",
      a: "A Board of Immigration Appeals precedent decision of August 13, 2026, 29 I&N Dec. 830. It holds that leaving the U.S. on advance parole is a departure under the unlawful presence bars and overrules Matter of Arrabally and Yerrabelly (2012).",
    },
    {
      q: "Is it still safe to travel on advance parole?",
      a: "For people who have never been unlawfully present, this decision doesn't create a bar. For anyone with more than 180 days of unlawful presence, USCIS says they may be inadmissible on return. Get legal advice before travelling.",
    },
    {
      q: "Does Delcarmen-Lara apply to trips I took before August 13, 2026?",
      a: "The Board said it applies its new holding prospectively and didn't decide whether the 2024 trip in the case was a departure. It doesn't say how every earlier trip will be treated, so have a lawyer review yours.",
    },
    {
      q: "Does this affect H-1B or F-1 holders with a pending green card?",
      a: "Not if they have always been in lawful status. The bars only apply to people with more than 180 days of unlawful presence.",
    },
    {
      q: "Which bars does advance parole travel now trigger?",
      a: "The 3-year bar for more than 180 days of unlawful presence and the 10-year bar for one year or more, both in INA 212(a)(9)(B)(i), if the person later seeks admission within that period.",
    },
  ],
  sources: [
    { label: "Board of Immigration Appeals: Matter of Delcarmen-Lara, 29 I&N Dec. 830 (BIA 2026) (PDF)", href: DECISION },
    { label: "U.S. Department of Justice: EOIR precedent decisions, volume 29", href: "https://www.justice.gov/eoir/volume-29" },
    { label: "USCIS: Form I-131, Application for Travel Documents, Parole Documents, and Arrival/Departure Records", href: "https://www.uscis.gov/i-131" },
  ],
  links: [
    { href: "/blog/i-131-status-check", label: "I-131 status: how to check it" },
    { href: "/blog/i-485-status-check", label: "I-485 status: how to check it" },
    { href: "/blog/marriage-green-card", label: "Marriage green card" },
    { href: "/blog/uscis-new-filing-addresses-december-2026", label: "New USCIS mailing addresses and the I-131 edition" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
