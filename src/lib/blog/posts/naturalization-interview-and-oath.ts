/**
 * Facts read 2026-12-01: USCIS "10 steps to naturalization" (updated 09/10/2025: interview, the three
 * decisions, the oath notice, what happens at the ceremony), "Naturalization ceremonies" (same-day
 * ceremonies, Form N-445, judicial and administrative ceremonies, returning the green card, missing
 * a ceremony, the certificate, passport, voter registration, Social Security) and "The
 * naturalization interview and test" (updated 10/31/2025: the tests, two attempts, retest in 60 to
 * 90 days). Processing times: saved USCIS data checked 2026-12-19 (12 to 20.5 months by field office).
 * Demand: "naturalization interview" and "oath ceremony" 1K–10K a month each.
 */
import cover from "@/assets/blog/naturalization-interview-and-oath.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const naturalizationInterviewAndOath: BlogPost = {
  slug: "naturalization-interview-and-oath",
  title: "Naturalization interview and oath ceremony: what happens, step by step",
  seoTitle: "Naturalization Interview and Oath Ceremony: What Happens",
  description:
    "What happens at the N-400 interview and the oath ceremony: what to bring, the three possible decisions, Form N-445, and what to do once you're a citizen.",
  topic: "Citizenship",
  published: "2026-12-01",
  author: "surya",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "Five adults of different ages stand in a bright hall, several with right hands raised, the woman in front holding a rolled certificate",
  },
  answer:
    "At the naturalization interview a USCIS officer asks about your N-400 and your background, and gives you the English and civics tests. USCIS then sends a decision: granted, continued or denied. If it's granted, you take the Oath of Allegiance at a ceremony, sometimes the same day. You aren't a U.S. citizen until you take the oath.",
  takeaways: [
    "Bring your appointment notice to the interview. USCIS schedules it once the earlier steps on your case are complete.",
    "Three possible decisions: **granted**, **continued** (more evidence or a retest) or **denied**.",
    "If you fail a test, you're retested on that part 60 to 90 days later.",
    "The oath notice is Form N-445. Fill in its questionnaire before you arrive and bring your green card to hand in.",
    "Check your Certificate of Naturalization for errors before you leave the ceremony.",
  ],
  sections: [
    {
      id: "interview",
      heading: "The interview",
      blocks: [
        "USCIS schedules the interview once the preliminary steps on your case, such as biometrics, are complete. You must report to the USCIS office at the date and time on your appointment notice, and bring the notice with you.",
        [
          "**Your application.** The officer asks questions about your Form N-400 and your background.",
          "**English.** Your speaking is judged during the interview itself. You also read aloud one of three sentences and write one of three sentences correctly.",
          "**Civics.** An oral test. Which version you take depends on when you filed. See [citizenship test questions](/blog/citizenship-test-questions) for both versions, the pass marks and the exceptions, and [practice the civics test](/citizenship-test) with every official question.",
        ],
        "Waiting for the interview notice is the longest part. USCIS's posted N-400 times ranged from 12 to 20.5 months depending on the field office when we checked on December 19, 2026. Find yours on the [N-400 processing time page](/processing-times/n-400).",
      ],
    },
    {
      id: "decision",
      heading: "The three possible decisions",
      blocks: [
        "USCIS mails you a notice of decision. If you filed online, you can also read it in your account.",
        {
          kind: "table",
          caption: "Decisions on Form N-400",
          head: ["Decision", "What USCIS says it means"],
          rows: [
            ["Granted", "The evidence in your record shows you're eligible for naturalization"],
            ["Continued", "You need to provide more evidence or documents, you didn't provide the correct documents, or you failed the English or civics test the first time"],
            ["Denied", "The evidence in your record shows you're not eligible"],
          ],
          note: "Source: USCIS, [10 steps to naturalization](https://www.uscis.gov/citizenship/learn-about-citizenship/10-steps-to-naturalization).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Continued isn't a denial",
          text: "If you failed a test, USCIS gives you a second attempt on the part you failed, English or civics, between 60 and 90 days after your first interview. If it asked for documents, send them by the date on the notice.",
        },
      ],
    },
    {
      id: "oath-notice",
      heading: "After approval: the oath notice",
      blocks: [
        "USCIS says you may be able to take part in a ceremony on the same day as your interview. If one isn't available, it mails you Form N-445, Notice of Naturalization Oath Ceremony, with the date, time and place. If you filed online, the notice is also in your account.",
        [
          "**Judicial ceremony:** a court administers the Oath of Allegiance.",
          "**Administrative ceremony:** USCIS administers it.",
        ],
        {
          kind: "callout",
          tone: "warning",
          title: "If you can't attend",
          text: "Return Form N-445 to your local USCIS office with a letter asking for a new date and explaining why you can't attend. USCIS warns that failing to appear more than once for your ceremony may lead to a denial of your application.",
        },
      ],
    },
    {
      id: "ceremony",
      heading: "What happens at the ceremony",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Check in",
              text: "A USCIS officer reviews your answers to the questionnaire on Form N-445. Complete it before you arrive.",
            },
            {
              title: "Hand in your green card",
              text: "You must return your Permanent Resident Card at check-in. USCIS waives this if you showed at the interview that the card was lost and you tried to recover it.",
            },
            {
              title: "Take the Oath of Allegiance",
              text: "This is the moment you become a citizen. USCIS says you are not a U.S. citizen until you take the oath at a naturalization ceremony.",
            },
            {
              title: "Receive your Certificate of Naturalization",
              text: "Review it carefully and tell USCIS about any errors before you leave. It's your official proof of citizenship.",
            },
          ],
        },
      ],
    },
    {
      id: "after",
      heading: "The first weeks as a citizen",
      blocks: [
        {
          kind: "table",
          caption: "What to do after the ceremony",
          head: ["Task", "What USCIS says"],
          rows: [
            ["Apply for a U.S. passport", "You get an application in the welcome packet at the ceremony. Allow enough time between the ceremony and any planned travel to receive it."],
            ["Register to vote", "You receive a voter registration application at the ceremony, after taking the oath."],
            ["Update Social Security", "Submit Form SS-5 by mail or in person. New citizens generally need to wait at least ten days after the ceremony."],
            ["Keep the certificate safe", "If you lose it, you request a replacement with Form N-565."],
          ],
          note: "Source: USCIS, [Naturalization ceremonies](https://www.uscis.gov/citizenship/learn-about-citizenship/naturalization-ceremonies).",
        },
        "You hand in your green card at the ceremony, so until your passport arrives the certificate is your proof of status. Don't book international travel on a tight schedule.",
      ],
    },
    {
      id: "track",
      heading: "Follow each step in your case status",
      blocks: [
        "Each of these steps shows up in your case status: the interview being scheduled, the decision, and the oath ceremony being scheduled. See [how to check your N-400 case status](/blog/n-400-case-status), or [track your case](/#track) in a free TrackMyUSCIS account to get each message explained in plain words.",
      ],
    },
  ],
  faq: [
    {
      q: "What happens at the naturalization interview?",
      a: "A USCIS officer asks questions about your Form N-400 and your background. Unless you qualify for an exemption, you also take the English test and the civics test.",
    },
    {
      q: "What should I bring to the naturalization interview?",
      a: "USCIS says to bring your appointment notice and report to the office at the date and time on it. Read the notice for anything else it asks for.",
    },
    {
      q: "How soon after the interview is the oath ceremony?",
      a: "USCIS says you may be able to take the oath the same day as your interview. If a same-day ceremony isn't available, it mails Form N-445 with the date, time and location.",
    },
    {
      q: "What does it mean if my N-400 is continued?",
      a: "USCIS needs more evidence or documents, or you failed the English or civics test the first time. A failed test is retaken between 60 and 90 days after the first interview.",
    },
    {
      q: "Am I a citizen once my N-400 is approved?",
      a: "No. USCIS says you are not a U.S. citizen until you take the Oath of Allegiance at a naturalization ceremony.",
    },
    {
      q: "What if I miss my oath ceremony?",
      a: "Return Form N-445 to your local USCIS office with a letter explaining why and asking for a new date. Failing to appear more than once may lead to a denial.",
    },
  ],
  sources: [STATUS_SRC.tenSteps, STATUS_SRC.ceremonies, STATUS_SRC.interviewAndTest, STATUS_SRC.n400, STATUS_SRC.times],
  links: [
    { href: "/blog/citizenship-test-questions", label: "Citizenship test questions: which test you take" },
    { href: "/blog/n-400-case-status", label: "N-400 case status: check your citizenship application" },
    { href: "/processing-times/n-400", label: "N-400 processing time by field office" },
    { href: "/forms/n-400", label: "Form N-400: apply for citizenship" },
  ],
};
