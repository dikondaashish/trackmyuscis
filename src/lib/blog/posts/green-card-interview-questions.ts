/**
 * Facts read 2026-12-04 on uscis.gov:
 * - Policy Manual Vol. 7, Part A, Chapter 5 (Interview Guidelines): every adjustment applicant is
 *   interviewed unless USCIS waives it case by case; categories that may be waived (clearly ineligible,
 *   unmarried children under 21 of U.S. citizens, parents of U.S. citizens, unmarried children under 14
 *   of LPRs, each with conditions); the I-130 petitioner generally attends family-based interviews and
 *   derivatives must appear; the officer checks you understood each question, lets you correct or update
 *   answers and you re-sign; reasons a case goes to a field office for interview; interpreter rules.
 * - Policy Manual Vol. 6, Part B, Chapter 5: USCIS may interview petitioner and beneficiary together or
 *   separately at any stage; the list of spousal petitions that require an interview.
 * - Policy Manual Vol. 6, Part B, Chapter 6: a marriage must be legally valid and bona fide (good faith,
 *   intent to build a life together at the start); joint tax returns, mortgages, leases and joint utility
 *   bills as examples of evidence of a marital partnership.
 * - "Adjustment of Status" page: interview notice with date, time and place; bring originals of everything
 *   filed with the I-485, including passports, travel documents and I-94s, expired or not.
 * - Policy Manual Vol. 8, Part G, Ch. 4: statements at the interview are part of the public charge review.
 * Sample questions are our summary of what the form and these chapters say officers check, not a USCIS list.
 * Demand (Keyword Planner, US, monthly): green card interview questions and marriage green card interview
 * questions 1K–10K each; i-485 interview 100–1K.
 */
import cover from "@/assets/blog/green-card-interview-questions.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  interview: {
    label: "USCIS Policy Manual: Volume 7, Part A, Chapter 5, Interview Guidelines",
    href: "https://www.uscis.gov/policy-manual/volume-7-part-a-chapter-5",
  },
  familyInterview: {
    label: "USCIS Policy Manual: Volume 6, Part B, Chapter 5, Adjudication of Family-Based Petitions",
    href: "https://www.uscis.gov/policy-manual/volume-6-part-b-chapter-5",
  },
  spouses: { label: "USCIS Policy Manual: Volume 6, Part B, Chapter 6, Spouses", href: "https://www.uscis.gov/policy-manual/volume-6-part-b-chapter-6" },
};

export const greenCardInterviewQuestions: BlogPost = {
  slug: "green-card-interview-questions",
  title: "Green card interview questions: what USCIS asks and how to prepare",
  seoTitle: "Green Card Interview Questions (I-485) in 2026",
  description:
    "What happens at a green card (I-485) interview, the questions officers ask, what to bring, how marriage interviews work and what each status means afterwards.",
  topic: "Green card",
  published: "2026-12-04",
  author: "surya",
  updated: "2026-12-04",
  cover: {
    src: cover,
    alt: "A couple holding a thick folder and framed photos sits across a desk from a smiling officer who is reading a case file",
  },
  answer:
    "At a green card interview, a USCIS officer puts you under oath and goes through your Form I-485 with you: who you are, where you've lived and worked, how you entered the U.S. and the yes-or-no eligibility questions. In a marriage case the officer also checks that the marriage is real. Bring the interview notice, your ID and the originals of everything you filed, and answer honestly. You can correct an answer that was wrong or has changed.",
  takeaways: [
    "Most of the questions come from your own I-485. Reread it, and anything filed for you, before the day.",
    "In family cases the person who filed the I-130 usually has to come too.",
    "Bring originals of everything you sent, plus passports and I-94s, even expired ones.",
    "USCIS can interview spouses together or separately.",
    "If something on your form changed or was wrong, say so. The officer lets you update it and you re-sign.",
    "Missing the interview without rescheduling can lead to a denial.",
  ],
  sections: [
    {
      id: "who",
      heading: "Who gets an interview",
      blocks: [
        "USCIS's rule is that every green card (adjustment of status) applicant is interviewed unless the interview is waived. Waivers are decided case by case. The Policy Manual says officers may waive it for, among others:",
        [
          "Unmarried children under 21 of U.S. citizens.",
          "Parents of U.S. citizens.",
          "Unmarried children under 14 of green card holders.",
        ],
        "Each comes with conditions, and an officer can still call anyone in. Some cases are sent to a field office for an interview because USCIS needs to confirm identity or status, the way you entered is unclear, fingerprints were rejected twice, or you answered \"Yes\" to an eligibility question and an RFE couldn't settle it.",
        "Your case status tells you when it's coming: [Case Is Ready To Be Scheduled For An Interview](/status-explained/case-is-ready-to-be-scheduled-for-an-interview), then [Interview Was Scheduled](/status-explained/interview-was-scheduled). The notice comes by mail with the date, time and office.",
      ],
    },
    {
      id: "questions",
      heading: "The questions officers ask",
      blocks: [
        "The officer's job is to confirm that you understood each question on your application and that the answers are still true. Expect questions in these areas. The examples are our summary of what the form asks, not an official USCIS list.",
        {
          kind: "table",
          caption: "Common green card interview questions, by topic",
          head: ["Topic", "Examples"],
          rows: [
            ["Identity", "Your full name and any other names you've used. Your date and place of birth."],
            ["Addresses and work", "Where you live now and who lives with you. Where you've lived and worked in recent years."],
            ["Immigration history", "When and how you last entered the U.S. Your status then and since. Any time out of status or work without permission."],
            ["Family", "Your marital history, your spouse and children, and where they live."],
            ["Eligibility questions", "The yes-or-no questions on arrests, convictions, immigration violations, security and similar. The officer may read some aloud."],
            ["Finances", "For applications filed on or after September 18, 2026: your household's income, assets, debts and any means-tested benefits. See [the 2026 public charge rule](/blog/public-charge-rule-2026)."],
            ["Your basis to immigrate", "Family cases: your relationship to the petitioner. Employment cases: the job and the employer that sponsored you."],
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Don't memorize answers",
          text: "Read your filed forms again so dates and addresses are fresh, then answer in your own words. If you don't know or don't remember, say that. A guess that contradicts your file causes more trouble than \"I don't remember.\"",
        },
      ],
    },
    {
      id: "marriage",
      heading: "Marriage green card interviews",
      blocks: [
        "In a marriage case the officer decides two things: that the marriage is legally valid, and that it's **bona fide**, meaning you married in good faith, intending to build a life together, and not to get around immigration law.",
        "Questions are about your real life together. For example:",
        [
          "How and when you met, and how the relationship developed.",
          "The wedding: when, where and who was there.",
          "Where you live, who else lives there and how you share the home.",
          "How you handle money: accounts, bills, rent or mortgage, taxes.",
          "Your daily routines and plans for the future.",
        ],
        "USCIS can interview the two of you together or separately, at any stage. A further interview is required in some situations, for example when the evidence doesn't show the marriage is genuine, the answers don't match the record, either spouse had an earlier spousal petition, or the petitioning green card holder got their own status through marriage less than five years earlier.",
        "Bring updated proof of your shared life. The Policy Manual gives joint tax returns, leases or mortgages and joint utility bills as examples. Photos over time, joint bank statements, insurance naming each other and children's birth certificates are what couples usually add. For the whole process, see our [marriage green card guide](/blog/marriage-green-card).",
      ],
    },
    {
      id: "bring",
      heading: "What to bring",
      blocks: [
        {
          kind: "steps",
          items: [
            { title: "The interview notice", text: "Your Form I-797C appointment notice. It may list extra documents for your case: bring those too." },
            { title: "Photo ID and passports", text: "A valid government ID, and every passport and travel document you have, including expired ones." },
            { title: "Your I-94 records", text: "All of them, expired or not. If you don't have a copy, see [how to get your I-94](/blog/how-to-get-your-i-94)." },
            { title: "Originals of what you filed", text: "Birth and marriage certificates, divorce decrees, the I-864 and its tax documents, employment letters and anything else you sent as a copy." },
            { title: "Updates since you filed", text: "Recent pay stubs and tax returns, a new job letter, new evidence of your marriage, and any court records if anything has happened." },
            { title: "An interpreter, if you need one", text: "They must bring their own government ID and take an oath. USCIS generally prefers someone with no stake in your case, though an officer may allow a friend or relative." },
          ],
        },
        "The petitioner (in family cases) and any family members applying with you should come too, with their own ID.",
      ],
    },
    {
      id: "after",
      heading: "After the interview",
      blocks: [
        "You'll usually leave with one of three outcomes:",
        {
          kind: "table",
          caption: "What usually happens next",
          head: ["What you hear or see", "What it means"],
          rows: [
            ["Approved at or soon after the interview", "The status changes to [Case Was Approved](/answers/uscis-case-approved-what-next), then [New Card Is Being Produced](/blog/new-card-is-being-produced)."],
            ["Interview Was Completed And My Case Must Be Reviewed", "No decision yet: the officer still has to finish reviewing the file or wait for a document, and the decision comes by mail. It isn't a bad sign by itself. See [what this status means](/status-explained/interview-was-completed-and-my-case-must-be-reviewed)."],
            ["Request for evidence", "The officer gives or mails a list of what's missing, with a deadline. See [what an RFE is](/answers/what-is-a-request-for-evidence)."],
          ],
        },
        "The wait after \"must be reviewed\" varies a lot, which is when people check their status over and over. [Save your receipt number with us](/sign-up) and we check it with USCIS about once a day and show you, in plain English, what each new status means and how long cases like yours usually take.",
      ],
    },
  ],
  faq: [
    {
      q: "How long does a green card interview take?",
      a: "USCIS doesn't publish a typical length. Many are short, but marriage cases and cases with complications take longer, and a second interview is possible.",
    },
    {
      q: "Can my spouse and I be interviewed separately?",
      a: "Yes. USCIS may interview the petitioner and the beneficiary together or separately at any stage of a family case.",
    },
    {
      q: "Can I bring a lawyer?",
      a: "Yes. A lawyer or accredited representative can attend if they file Form G-28, which they can also hand in at the interview.",
    },
    {
      q: "What if I can't make the interview date?",
      a: "Follow the rescheduling instructions on your notice or contact USCIS before the date. Missing it without rescheduling can lead to your application being treated as abandoned and denied.",
    },
    {
      q: "Do I get a decision the same day?",
      a: "Sometimes. Often the status becomes \"Interview Was Completed And My Case Must Be Reviewed\" and the decision comes later by mail.",
    },
  ],
  sources: [SRC.interview, SRC.familyInterview, SRC.spouses, STATUS_SRC.adjustment, STATUS_SRC.i485],
  links: [
    { href: "/forms/i-485", label: "Form I-485: green card from inside the U.S." },
    { href: "/blog/marriage-green-card", label: "Marriage green card: steps, documents and timeline" },
    { href: "/blog/i-485-status-check", label: "I-485 status check" },
    { href: "/processing-times/i-485", label: "I-485 processing times" },
  ],
};
