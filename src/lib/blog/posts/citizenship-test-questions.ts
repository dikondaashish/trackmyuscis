/**
 * Facts read 2026-12-01:
 * - USCIS "Study for the test" and "The naturalization interview and test" (updated 10/31/2025): the
 *   2008 test for N-400s filed before October 20, 2025 (up to 10 of 100 questions, 6 to pass) and the
 *   2025 test for N-400s filed on or after that date (20 of 128 questions, 12 to pass, fail at 9
 *   wrong); reading and writing 1 of 3 sentences; two attempts, retest 60 to 90 days later; 65/20.
 * - USCIS "128 Civics Questions and Answers (2025 version)", form M-1778 (09/25): the sample
 *   questions and answers below are copied from it word for word.
 * - USCIS "Exceptions and accommodations": 50/20, 55/15, 65/20, Form N-648.
 * Sample questions were chosen from ones whose answers don't change with elections.
 * Demand: "citizenship test questions" and "civics test" 10K–100K a month each.
 */
import cover from "@/assets/blog/citizenship-test-questions.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const citizenshipTestQuestions: BlogPost = {
  slug: "citizenship-test-questions",
  title: "Citizenship test questions: which test you take and how to pass it",
  seoTitle: "Citizenship Test Questions: 2025 Civics Test Guide",
  description:
    "The U.S. citizenship test has two versions. See which one you take, how many questions you must get right, sample official questions and how to study.",
  topic: "Citizenship",
  published: "2026-12-01",
  author: "surya",
  updated: "2026-12-02",
  cover: {
    src: cover,
    alt: "An older woman in a headscarf and her adult son smile over flash cards, a study booklet and a notebook at a kitchen table with a teapot",
  },
  answer:
    "Which citizenship test you take depends on when you filed Form N-400. If you filed on or after October 20, 2025, you take the 2025 civics test: the officer asks 20 questions from an official list of 128, and you need 12 correct. If you filed before that date, you take the 2008 test: up to 10 questions from a list of 100, and you need 6 correct. Both are oral, and both come with an English reading, writing and speaking test.",
  takeaways: [
    "Filed on or after October 20, 2025: **2025 test**, 20 questions from 128, pass with 12.",
    "Filed before October 20, 2025: **2008 test**, up to 10 questions from 100, pass with 6.",
    "The officer stops as soon as you've passed or can no longer pass.",
    "English test: read 1 of 3 sentences aloud and write 1 of 3 sentences correctly.",
    "You get two attempts. A retest on the part you failed comes 60 to 90 days after the first interview.",
  ],
  sections: [
    {
      id: "which-test",
      heading: "Which test will you take?",
      blocks: [
        "USCIS decides by the date you filed your citizenship application, not the date of your interview.",
        {
          kind: "table",
          caption: "The two naturalization civics tests",
          head: ["", "2008 test", "2025 test"],
          rows: [
            ["Who takes it", "Filed Form N-400 before October 20, 2025", "Filed Form N-400 on or after October 20, 2025"],
            ["Official question list", "100 questions", "128 questions"],
            ["Questions asked", "Up to 10", "20"],
            ["Correct answers to pass", "6", "12"],
            ["You fail if you miss", "5", "9"],
            ["Format", "Oral", "Oral"],
          ],
          note: "Source: USCIS, [The naturalization interview and test](https://www.uscis.gov/citizenship/learn-about-citizenship/the-naturalization-interview-and-test).",
        },
        "USCIS says officers stop asking once you've answered enough questions correctly to pass, or enough incorrectly to fail. On the 2025 test that means the test ends at 12 right or 9 wrong.",
        "Not sure when you filed? The date is on your N-400 receipt notice. See [how to check your N-400 case status](/blog/n-400-case-status).",
      ],
    },
    {
      id: "topics",
      heading: "What the 128 questions cover",
      blocks: [
        "The official list for the 2025 test is grouped by subject. You don't need to study anything outside it.",
        [
          "**American government:** principles of American government, the system of government, and rights and responsibilities.",
          "**American history:** the colonial period and independence, the 1800s, and recent American history and other important historical information.",
          "**Symbols and holidays:** symbols such as the flag and the national anthem, and national holidays.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "Some answers change",
          text: "A few questions ask who holds an office now, such as the Speaker of the House, your state's governor or your U.S. senators. You must give the name of the person serving on the day of your interview. USCIS keeps the current answers on its [Civics test updates](https://www.uscis.gov/citizenship/testupdates) page.",
        },
      ],
    },
    {
      id: "sample-questions",
      heading: "Sample questions from the official 2025 list",
      blocks: [
        "These ten questions and answers are taken word for word from USCIS's list of 128. Where the list gives more than one answer, any one of them is accepted unless the question asks for more.",
        {
          kind: "table",
          caption: "Ten questions from the 2025 civics test",
          head: ["No.", "Question", "Answers USCIS lists"],
          rows: [
            ["2", "What is the supreme law of the land?", "(U.S.) Constitution"],
            ["7", "How many amendments does the U.S. Constitution have?", "Twenty-seven (27)"],
            ["9", "What founding document said the American colonies were free from Britain?", "Declaration of Independence"],
            ["13", "What is the rule of law?", "Everyone must follow the law. / Leaders must obey the law. / Government must obey the law. / No one is above the law."],
            ["22", "How long is a term for a U.S. senator?", "Six (6) years"],
            ["47", "What does the President’s Cabinet do?", "Advises the President (of the United States)"],
            ["66", "What do we show loyalty to when we say the Pledge of Allegiance?", "The United States / The flag"],
            ["96", "What U.S. war ended slavery?", "The Civil War"],
            ["121", "Why does the flag have 13 stripes?", "(Because there were) 13 original colonies / (Because the stripes) represent the original colonies"],
            ["122", "Why does the flag have 50 stars?", "(Because there is) one star for each state / (Because) each star represents a state"],
          ],
          note: "Source: USCIS, [128 Civics Questions and Answers (2025 version)](https://www.uscis.gov/sites/default/files/document/questions-and-answers/2025-Civics-Test-128-Questions-and-Answers.pdf). USCIS says other answers may be correct, but encourages you to use the ones on its list.",
        },
      ],
    },
    {
      id: "english-test",
      heading: "The English test",
      blocks: [
        "Unless you qualify for an exemption, you also show that you can read, write and speak basic English.",
        {
          kind: "table",
          caption: "The three parts of the English test",
          head: ["Part", "What you do"],
          rows: [
            ["Speaking", "The officer judges your speaking and understanding during the interview about your N-400"],
            ["Reading", "Read aloud 1 out of 3 sentences correctly"],
            ["Writing", "Write 1 out of 3 sentences correctly"],
          ],
          note: "USCIS publishes official reading and writing vocabulary lists. The sentences focus on civics and history topics.",
        },
      ],
    },
    {
      id: "exceptions",
      heading: "Exceptions for age and disability",
      blocks: [
        {
          kind: "table",
          caption: "Who gets an easier or different test",
          head: ["Rule", "Who qualifies", "What changes"],
          rows: [
            ["50/20", "Age 50 or older when filing, with 20 years as a permanent resident", "No English test. Civics test in your own language, with an interpreter you bring."],
            ["55/15", "Age 55 or older when filing, with 15 years as a permanent resident", "No English test. Civics test in your own language, with an interpreter you bring."],
            ["65/20", "Age 65 or older, with 20 or more years as a permanent resident", "10 questions from a set of 20 marked with an asterisk on the official list, in the language of your choice. You pass with 6."],
            ["Medical disability", "A physical or developmental disability or mental impairment that keeps you from meeting the requirements", "Possible exception to English and civics, requested with Form N-648 completed by a licensed doctor or clinical psychologist."],
          ],
          note: "Source: USCIS, [Exceptions and accommodations](https://www.uscis.gov/citizenship/exceptions-and-accommodations) and the 2025 question list.",
        },
        "Your interpreter must be fluent in both English and your language. If you need a disability accommodation for the interview, USCIS encourages you to ask as soon as you get your appointment notice.",
      ],
    },
    {
      id: "if-you-fail",
      heading: "If you don't pass",
      blocks: [
        "You get two attempts. USCIS says that if you fail any part at your first interview, you're retested only on the part you failed, English or civics, between 60 and 90 days after that interview.",
        "While you wait for the second appointment your case isn't denied. See [N-400 case status](/blog/n-400-case-status) for what each step means.",
      ],
    },
    {
      id: "how-to-study",
      heading: "How to study",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Confirm your test version",
              text: "Check the filing date on your N-400 receipt notice against October 20, 2025.",
            },
            {
              title: "Download the official list",
              text: "USCIS offers the 128 questions and answers, a study guide called One Nation, One People, and the reading and writing vocabulary lists for free on its [Study for the test](https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test) page.",
            },
            {
              title: "Practice out loud",
              text: "The civics test is oral. Have someone read you 20 questions at random and answer without looking, the way the officer will ask, or use our [citizenship test practice](/citizenship-test), which draws the questions and stops the way the interview does.",
            },
            {
              title: "Check the changing answers the week of your interview",
              text: "Look up the current officeholders on USCIS's Civics test updates page, and your own state's governor, senators and representative.",
            },
            {
              title: "Practice one written sentence a day",
              text: "Use the official writing vocabulary list. You need one of three sentences right.",
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: "How many questions are on the citizenship test?",
      a: "On the 2025 civics test, the officer asks 20 questions from an official list of 128. On the 2008 test, the officer asks up to 10 questions from a list of 100.",
    },
    {
      q: "How many questions do I need to get right?",
      a: "12 out of 20 on the 2025 test, or 6 out of 10 on the 2008 test.",
    },
    {
      q: "Which citizenship test will I take, 2008 or 2025?",
      a: "It depends on when you filed Form N-400. Filed before October 20, 2025: the 2008 test. Filed on or after October 20, 2025: the 2025 test.",
    },
    {
      q: "Is the citizenship test multiple choice?",
      a: "No. USCIS describes the civics test as an oral test. The officer asks each question and you answer out loud.",
    },
    {
      q: "What happens if I fail the citizenship test?",
      a: "You get a second attempt. USCIS retests you on the part you failed, English or civics, between 60 and 90 days after your first interview.",
    },
    {
      q: "Can I take the citizenship test in my own language?",
      a: "Only if you qualify for an exception: age 50 with 20 years as a permanent resident, age 55 with 15 years, or age 65 with 20 years. You still take the civics test.",
    },
  ],
  sources: [STATUS_SRC.interviewAndTest, STATUS_SRC.studyForTest, STATUS_SRC.civics128, STATUS_SRC.testExceptions, STATUS_SRC.testUpdates, STATUS_SRC.n400],
  links: [
    { href: "/blog/n-400-case-status", label: "N-400 case status: check your citizenship application" },
    { href: "/forms/n-400", label: "Form N-400: apply for citizenship" },
    { href: "/processing-times/n-400", label: "N-400 processing time by field office" },
    { href: "/guides/what-happens-after-biometrics", label: "What happens after biometrics" },
  ],
};
