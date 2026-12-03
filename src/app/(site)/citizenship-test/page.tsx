import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Info } from "lucide-react";
import { CivicsPractice } from "@/components/CivicsPractice";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { Questions } from "@/components/ui/Questions";
import { SectionTabs } from "@/components/ui/SectionTabs";
import { SourceNote } from "@/components/ui/SourceNote";
import { Stats, ToolHero, type Stat } from "@/components/ui/ToolHero";
import { breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { card, container, focusRing, panel, section } from "@/lib/ui";
import {
  byTopic,
  CIVICS_CHECKED,
  READING_WORDS,
  rulesFor,
  sectionName,
  WRITING_WORDS,
  type CivicsQuestion,
  type TestId,
  type WordGroup,
} from "@/lib/civics";

const path = "/citizenship-test";
const heading = "jump-target scroll-mt-36 text-h2 text-midnight";
const checked = longDate(CIVICS_CHECKED);
const now = rulesFor("2025");
const old = rulesFor("2008");
const senior = rulesFor("2025", true);

const description =
  "Practice the U.S. citizenship test with USCIS's official civics questions: a practice test that runs like the interview, flash cards, and all 128 questions and answers.";

export const metadata: Metadata = pageMetadata({
  title: "Citizenship Test Practice: All 128 Civics Questions (2025)",
  description,
  path,
});

const SOURCES = [
  { label: "USCIS: Study for the test", href: "https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test" },
  {
    label: "USCIS: 128 Civics Questions and Answers (2025 version)",
    href: "https://www.uscis.gov/sites/default/files/document/questions-and-answers/2025-Civics-Test-128-Questions-and-Answers.pdf",
  },
  {
    label: "USCIS: Civics Questions and Answers (2008 version)",
    href: "https://www.uscis.gov/sites/default/files/document/questions-and-answers/OoC_100_Questions_2008_Civics_Test_V1.pdf",
  },
  { label: "USCIS: Check for test updates", href: "https://www.uscis.gov/citizenship/find-study-materials-and-resources/check-for-test-updates" },
  { label: "USCIS: Exceptions and accommodations", href: "https://www.uscis.gov/citizenship/exceptions-and-accommodations" },
];

const questions = [
  {
    q: "Which citizenship test will I take, 2008 or 2025?",
    a: "It depends on when you filed Form N-400, not on your interview date. Filed on or after October 20, 2025: the 2025 test. Filed before October 20, 2025: the 2008 test. The filing date is on your N-400 receipt notice.",
  },
  {
    q: "How many questions do I need to get right?",
    a: `On the 2025 test the officer asks up to ${now.asked} questions from a list of ${now.pool}, and you need ${now.pass} right. On the 2008 test it is up to ${old.asked} from ${old.pool}, and you need ${old.pass}. The officer stops as soon as you have passed or can no longer pass.`,
  },
  {
    q: "Is the citizenship test multiple choice?",
    a: "No. The civics test is oral: the officer reads each question and you answer out loud. That's why this practice test shows USCIS's answers after you've said yours, and you mark yourself.",
  },
  {
    q: "What is the 65/20 rule?",
    a: `If you are 65 or older and have been a permanent resident for 20 years or more, you study only the ${senior.pool} questions marked on the official list. The officer asks ${senior.asked} of them and you need ${senior.pass} right. You can take the civics test in the language of your choice.`,
  },
  {
    q: "What happens if I don't pass?",
    a: "You get two attempts. If you fail the English or civics test at your first interview, USCIS retests you on the part you failed 60 to 90 days later.",
  },
  {
    q: "Do some answers change?",
    a: `Yes. A few questions ask who holds an office now, such as the President, the Speaker of the House or your state's governor. Give the name of whoever holds the job on the day of your interview. The answers here were checked against USCIS's test-updates page on ${checked}.`,
  },
  {
    q: "What is on the English test?",
    a: "You read aloud one of three sentences correctly, write one of three sentences correctly, and the officer judges your speaking during the interview. The sentences use the words on USCIS's reading and writing lists below. People 50 or older with 20 years as a permanent resident, or 55 or older with 15 years, don't take the English test.",
  },
];

const tabs = [
  { id: "practice", label: "Practice" },
  { id: "questions", label: `All ${now.pool} questions` },
  { id: "english", label: "English test" },
  { id: "how", label: "How it works" },
  { id: "faq", label: "Questions" },
];

/** One question with every answer USCIS accepts. */
function QuestionRow({ q }: { q: CivicsQuestion }) {
  return (
    <li className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 px-4 py-4 sm:px-5">
      <span className="text-body font-semibold text-slate tabular-nums">{q.n}.</span>
      <div className="min-w-0">
        <p className="text-body font-semibold text-midnight">
          {q.q}
          {q.star && <span className="ml-2 inline-block rounded-full bg-ice px-2 py-0.5 align-middle text-caption font-semibold text-blue">65/20</span>}
        </p>
        <ul className="mt-1.5 grid gap-1">
          {q.a.map((a) => (
            <li key={a} className="flex items-start gap-2 text-body text-slate">
              <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-border" />
              {a}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** Every question of one test, under USCIS's own headings. */
function QuestionList({ test }: { test: TestId }) {
  const groups = byTopic(test);
  return (
    <div className="grid gap-8">
      {groups.map((g, i) => {
        const showSection = i === 0 || groups[i - 1].section !== g.section;
        return (
          <div key={`${g.section}-${g.topic}`}>
            {showSection && <h3 className="mb-4 text-h3 text-midnight">{sectionName(g.section)}</h3>}
            <h4 className="mb-3 text-title text-midnight">{g.topic}</h4>
            <ol className={`${card} divide-y divide-border`}>
              {g.questions.map((q) => (
                <QuestionRow key={q.n} q={q} />
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

function Words({ title, groups }: { title: string; groups: WordGroup[] }) {
  return (
    <div className={panel}>
      <h3 className="text-title text-midnight">{title}</h3>
      <dl className="mt-4 grid gap-4">
        {groups.map((g) => (
          <div key={g.group}>
            <dt className="text-small font-semibold text-midnight">{g.group}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {g.words.map((w) => (
                <span key={w} className="rounded-md bg-cloud px-2 py-1 text-small text-midnight">
                  {w}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function CitizenshipTestPage() {
  const stats: Stat[] = [
    { label: "Questions on the 2025 list", value: String(now.pool), note: `Officer asks up to ${now.asked}`, href: "#questions" },
    { label: "Right answers to pass", value: String(now.pass), note: `2008 test: ${old.pass} of ${old.asked}` },
    { label: "65/20 questions", value: String(senior.pool), note: `${senior.asked} asked, ${senior.pass} to pass`, href: "#how" },
    { label: "Answers checked", value: longDate(CIVICS_CHECKED).replace(/, \d{4}$/, ""), note: "Against uscis.gov" },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: "Citizenship test practice", description, path, speakable: ["#short-answer"], dateModified: CIVICS_CHECKED }),
          faqSchema(questions),
          breadcrumbSchema([{ name: "Citizenship test practice", path }]),
        ]}
      />
      <ToolHero
        title="Citizenship test practice"
        description="Practice the civics test with USCIS's official questions and answers. Take a practice test that runs like the interview, or study every question as flash cards."
        meta={<p>Official 2025 and 2008 question lists · Answers checked against USCIS on {checked}</p>}
        aside={
          <div id="short-answer" className={`${card} p-5 sm:p-6`}>
            <p className="text-small text-slate">Which test you take depends on when you filed Form N-400</p>
            <dl className="mt-4 grid gap-4">
              <div>
                <dt className="text-small text-slate">On or after October 20, 2025</dt>
                <dd className="mt-1 text-title text-midnight">2025 test</dd>
                <dd className="text-small text-slate">
                  Up to {now.asked} of {now.pool} questions, {now.pass} right to pass
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="text-small text-slate">Before October 20, 2025</dt>
                <dd className="mt-1 text-title text-midnight">2008 test</dd>
                <dd className="text-small text-slate">
                  Up to {old.asked} of {old.pool} questions, {old.pass} right to pass
                </dd>
              </div>
            </dl>
          </div>
        }
      >
        <Stats items={stats} />
      </ToolHero>
      <SectionTabs label="Citizenship test sections" items={tabs} />

      <section className={section}>
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12`}>
          <div className="min-w-0">
            <h2 id="practice" className={heading}>Practice the civics test</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              Choose your test, then take a practice test or work through the flash cards. Nothing you mark leaves your browser.
            </p>
            <div className="mt-6">
              <CivicsPractice />
            </div>

            <h2 id="questions" className={`mt-14 ${heading}`}>All {now.pool} civics questions and answers</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              The 2025 test&apos;s official list, word for word, with every answer USCIS accepts. Questions marked 65/20 are the ones to
              study if you are 65 or older with 20 years as a permanent resident.
            </p>
            <div className="mt-8">
              <QuestionList test="2025" />
            </div>

            <details className={`group mt-8 ${card}`}>
              <summary
                className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-title text-midnight sm:px-5 [&::-webkit-details-marker]:hidden ${focusRing}`}
              >
                Filed before October 20, 2025? The {old.pool} questions on the 2008 test
                <ChevronDown aria-hidden className="size-5 shrink-0 text-slate transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="border-t border-border p-4 sm:p-5">
                <QuestionList test="2008" />
              </div>
            </details>

            <h2 id="english" className={`mt-14 ${heading}`}>The English test</h2>
            <p className="mt-3 max-w-2xl text-body text-slate">
              You read one of three sentences aloud correctly and write one of three correctly. The sentences use these words from
              USCIS&apos;s official lists. The officer judges your speaking during the interview itself.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Words title="Reading words" groups={READING_WORDS} />
              <Words title="Writing words" groups={WRITING_WORDS} />
            </div>

            <h2 id="how" className={`mt-14 ${heading}`}>How the test works</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                {
                  title: "It's spoken, not written",
                  body: `The officer reads questions from the official list and you answer out loud. On the 2025 test they stop at ${now.pass} right or ${now.asked - now.pass + 1} wrong.`,
                },
                {
                  title: "Any listed answer counts",
                  body: "Where USCIS lists several answers, one is enough unless the question asks for more, such as two or three. Other correct answers may be accepted, but USCIS asks you to use its list.",
                },
                {
                  title: "65 or older with 20 years",
                  body: `Study only the ${senior.pool} questions marked 65/20. The officer asks ${senior.asked}, you need ${senior.pass} right, and you can answer in your own language.`,
                },
                {
                  title: "50/20 and 55/15",
                  body: "50 or older with 20 years as a permanent resident, or 55 or older with 15 years: no English test, and you take the civics test in your own language with an interpreter you bring.",
                },
                {
                  title: "A disability that keeps you from learning",
                  body: "A doctor or clinical psychologist can fill in Form N-648 to ask USCIS to excuse you from the English test, the civics test or both.",
                },
                {
                  title: "A second try",
                  body: "If you don't pass the English or civics test, you're retested on that part 60 to 90 days after your first interview.",
                },
              ].map((t) => (
                <li key={t.title} className={panel}>
                  <h3 className="text-title text-midnight">{t.title}</h3>
                  <p className="mt-2 text-body text-slate">{t.body}</p>
                </li>
              ))}
            </ul>
            <Link href="/blog/citizenship-test-questions" className="link-draw mt-6 inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-blue">
              Read the full guide to the citizenship test
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link href="/citizenship-date-calculator" className="link-draw mt-1 flex w-fit min-h-11 items-center gap-1.5 rounded font-semibold text-blue">
              Find the first day you can file Form N-400
              <ArrowRight aria-hidden className="size-4" />
            </Link>

            <h2 id="faq" className={`mt-14 ${heading}`}>Common questions</h2>
            <Questions className="mt-6" items={questions} />

            <SourceNote className="mt-14" sources={SOURCES} />
            <p className="mt-4 flex items-start gap-2 text-small text-slate">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              General information, not legal advice. USCIS&apos;s question lists and test-updates page are the official sources.
            </p>
          </div>

          <aside className="lg:pt-1">
            <div className="lg:sticky lg:top-36">
              <TrackCard
                title="Waiting on your N-400?"
                text="Save your N-400 receipt number and we check its status with USCIS about once a day."
              />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
