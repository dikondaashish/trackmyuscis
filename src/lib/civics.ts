/**
 * The U.S. citizenship (naturalization) civics test: USCIS's official questions and answers, and the
 * rules for how many are asked and how many must be right. Built by scripts/civics-questions.py from
 * USCIS's own lists; answers that change with elections come from USCIS's test-updates page.
 */
import DATA from "./civics-data.json" with { type: "json" };

export type TestId = "2025" | "2008";

export type CivicsQuestion = {
  /** USCIS's own number for the question. */
  n: number;
  q: string;
  /** Every answer USCIS accepts, as printed. */
  a: string[];
  /** Marked with an asterisk: the 65/20 list. */
  star: boolean;
  section: string;
  topic: string;
  /** "Answers will vary": the right answer depends on where the applicant lives. */
  varies: boolean;
  /** Changes with elections or appointments; taken from USCIS's test-updates page. */
  now: boolean;
};

export type WordGroup = { group: string; words: string[] };

/** When the lists and the test-updates page were last read from uscis.gov. */
export const CIVICS_CHECKED: string = DATA.checked;

/** The day the 2025 test started: it applies to Form N-400 filed on or after this date. */
export const CUTOVER = "2025-10-20";

export const QUESTIONS = DATA.tests as Record<TestId, CivicsQuestion[]>;
export const READING_WORDS = DATA.reading as WordGroup[];
export const WRITING_WORDS = DATA.writing as WordGroup[];

/**
 * How each test is given. The officer stops once you've passed or can no longer pass.
 * 65/20: 65 or older with 20 years as a permanent resident, so only the 20 starred questions.
 */
export type TestRules = { pool: number; asked: number; pass: number };

export function rulesFor(test: TestId, senior = false): TestRules {
  if (senior) return { pool: 20, asked: 10, pass: 6 };
  return test === "2025" ? { pool: 128, asked: 20, pass: 12 } : { pool: 100, asked: 10, pass: 6 };
}

/** Wrong answers that end the test: one more than you can afford. */
export const failAt = (r: TestRules) => r.asked - r.pass + 1;

/** "passed" once enough are right, "failed" once too many are wrong, else still going. */
export function outcome(right: number, wrong: number, r: TestRules): "passed" | "failed" | null {
  if (right >= r.pass) return "passed";
  if (wrong >= failAt(r)) return "failed";
  return null;
}

/** The questions to study: every one, or only the starred ones for 65/20. */
export const poolFor = (test: TestId, senior = false) => QUESTIONS[test].filter((q) => !senior || q.star);

/** Topics in USCIS's order, each with its questions. */
export function byTopic(test: TestId) {
  const groups: { section: string; topic: string; questions: CivicsQuestion[] }[] = [];
  for (const q of QUESTIONS[test]) {
    const last = groups.at(-1);
    if (last && last.topic === q.topic && last.section === q.section) last.questions.push(q);
    else groups.push({ section: q.section, topic: q.topic, questions: [q] });
  }
  return groups;
}

/** Section names as plain words ("Symbols And Holidays" → "Symbols and holidays"). */
export const sectionName = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** A random draw of `count` questions, using `random` (so tests can fix it). */
export function draw<T>(items: T[], count: number, random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
