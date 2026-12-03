"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, RotateCcw, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { btnPrimary, btnSecondary, card, field, fieldLabel, focusRing } from "@/lib/ui";
import { draw, failAt, outcome, poolFor, rulesFor, type CivicsQuestion, type TestId } from "@/lib/civics";

/* Flash-card progress lives in this browser only (localStorage); nothing is sent anywhere. */
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
const read = (key: string) => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
const write = (key: string, value: string) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Storage can be blocked; progress then lasts until the page is closed.
  }
  listeners.forEach((fn) => fn());
};

type Mode = "test" | "cards";
type Result = { q: CivicsQuestion; right: boolean };

const TEST_LABEL: Record<TestId, string> = {
  "2025": "2025 test (128 questions)",
  "2008": "2008 test (100 questions)",
};

/** The question, its USCIS number, and (once shown) every answer USCIS accepts. */
function QuestionCard({ q, shown }: { q: CivicsQuestion; shown: boolean }) {
  return (
    <div>
      <p className="text-small text-slate tabular-nums">Question {q.n} on the USCIS list</p>
      <p className="mt-2 text-h3 text-midnight">{q.q}</p>
      {shown && (
        <div className="mt-5 rounded-lg bg-cloud p-4 sm:p-5">
          <p className="text-small font-semibold text-midnight">{q.a.length > 1 ? "USCIS accepts any of these" : "USCIS accepts"}</p>
          <ul className="mt-2 grid gap-1.5">
            {q.a.map((a) => (
              <li key={a} className="flex items-start gap-2 text-body text-midnight">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal" />
                {a}
              </li>
            ))}
          </ul>
          {q.varies && (
            <p className="mt-3 text-small text-slate">Answer with your own state or district. Look it up before your interview.</p>
          )}
          {q.now && (
            <p className="mt-3 text-small text-slate">
              This answer changes with elections and appointments. Give the name of whoever holds the job on the day of your interview.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Practice the civics test the way the interview runs it: the officer asks questions out loud from
 * USCIS's list and stops once you've passed or can no longer pass. Or go through every question as
 * flash cards. Visitors mark their own answers, as the test is spoken, not typed.
 */
export function CivicsPractice() {
  const testId = useId();
  const seniorId = useId();
  const [mode, setMode] = useState<Mode>("test");
  const [test, setTest] = useState<TestId>("2025");
  const [senior, setSenior] = useState(false);

  // Practice test
  const [deck, setDeck] = useState<CivicsQuestion[] | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [shown, setShown] = useState(false);

  // Flash cards: a queue of question numbers still to go through this round.
  const [queue, setQueue] = useState<number[] | null>(null);
  const storeKey = `tmu:civics:${test}${senior ? ":6520" : ""}`;
  const saved = useSyncExternalStore(subscribe, () => read(storeKey), () => "");
  const known = new Set(saved.split(",").filter(Boolean).map(Number));

  const rules = rulesFor(test, senior);
  const pool = poolFor(test, senior);
  const right = results.filter((r) => r.right).length;
  const wrong = results.length - right;
  const finished = deck ? outcome(right, wrong, rules) : null;
  const current = deck && !finished ? deck[results.length] : null;

  const knownCount = pool.filter((q) => known.has(q.n)).length;
  const card_ = queue && queue.length ? pool.find((q) => q.n === queue[0]) : null;

  function reset() {
    setDeck(null);
    setResults([]);
    setShown(false);
    setQueue(null);
  }

  function startTest() {
    setDeck(draw(pool, rules.asked));
    setResults([]);
    setShown(false);
  }

  function mark(isRight: boolean) {
    if (!current) return;
    setResults((r) => [...r, { q: current, right: isRight }]);
    setShown(false);
  }

  function startCards() {
    setQueue(draw(pool.filter((q) => !known.has(q.n)), pool.length).map((q) => q.n));
    setShown(false);
  }

  function markCard(knewIt: boolean) {
    if (!queue || !card_) return;
    if (knewIt) write(storeKey, [...new Set([...known, card_.n])].sort((a, b) => a - b).join(","));
    setQueue(knewIt ? queue.slice(1) : [...queue.slice(1), queue[0]]);
    setShown(false);
  }

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => {
        setMode(m);
        reset();
      }}
      className={`min-h-11 flex-1 cursor-pointer rounded-md px-4 text-small font-semibold transition-colors duration-200 ${
        mode === m ? "bg-white text-midnight shadow-[0_1px_2px_rgb(16_34_61/0.12)]" : "text-slate hover:text-midnight"
      } ${focusRing}`}
    >
      {label}
    </button>
  );

  return (
    <div className={`${card} reveal overflow-hidden shadow-[0_24px_60px_-36px_rgb(16_34_61/0.4)]`}>
      <div className="grid gap-4 border-b border-border bg-cloud p-5 sm:p-6">
        <div role="group" aria-label="How to practice" className="flex gap-1 rounded-lg bg-border/60 p-1">
          {tab("test", "Practice test")}
          {tab("cards", "Flash cards")}
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <div className="min-w-0">
            <label htmlFor={testId} className={fieldLabel}>
              Your test
            </label>
            <div className="relative mt-2">
              <select
                id={testId}
                value={test}
                onChange={(e) => {
                  setTest(e.target.value as TestId);
                  reset();
                }}
                aria-describedby={`${testId}-help`}
                className={`${field} cursor-pointer appearance-none pr-11`}
              >
                {(["2025", "2008"] as TestId[]).map((t) => (
                  <option key={t} value={t}>
                    {TEST_LABEL[t]}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate" />
            </div>
            <p id={`${testId}-help`} className="mt-2 text-small text-slate">
              Filed Form N-400 on or after October 20, 2025: the 2025 test. Before then: the 2008 test.
            </p>
          </div>
          <label htmlFor={seniorId} className="flex min-h-11 cursor-pointer items-center gap-3 text-small text-midnight md:mt-7">
            <input
              id={seniorId}
              type="checkbox"
              checked={senior}
              onChange={(e) => {
                setSenior(e.target.checked);
                reset();
              }}
              className="size-5 shrink-0 cursor-pointer accent-blue"
            />
            65 or older, 20+ years with a green card
          </label>
        </div>
      </div>

      <div className="p-5 sm:p-6" aria-live="polite">
        {mode === "test" && !deck && (
          <div>
            <p className="text-title text-midnight">
              {rules.asked} questions from {senior ? "the 20 marked for 65/20" : `all ${rules.pool}`}, asked like the interview
            </p>
            <p className="mt-2 max-w-2xl text-body text-slate">
              You pass with {rules.pass} right. The officer stops as soon as you&apos;ve passed or missed {failAt(rules)}. Say each answer
              out loud, then show USCIS&apos;s answers and mark yourself.
            </p>
            <button type="button" onClick={startTest} className={`mt-5 ${btnPrimary}`}>
              Start practice test
            </button>
          </div>
        )}

        {mode === "test" && current && (
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-small text-slate tabular-nums">
              <span>
                Question {results.length + 1} of up to {rules.asked}
              </span>
              <span>
                {right} right · {wrong} wrong
              </span>
            </div>
            <div aria-hidden className="mb-6 h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-teal transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${(right / rules.pass) * 100}%` }}
              />
            </div>
            <QuestionCard q={current} shown={shown} />
            <div className="mt-6 flex flex-wrap gap-3">
              {!shown ? (
                <button type="button" onClick={() => setShown(true)} className={btnPrimary}>
                  Show answer
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => mark(true)} className={btnPrimary}>
                    <Check aria-hidden className="size-4" />
                    I got it right
                  </button>
                  <button type="button" onClick={() => mark(false)} className={btnSecondary}>
                    <X aria-hidden className="size-4" />
                    I got it wrong
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {mode === "test" && finished && (
          <div>
            <StatusBadge tone={finished === "passed" ? "success" : "warning"}>{finished === "passed" ? "Passed" : "Not passed yet"}</StatusBadge>
            <p className="mt-3 text-h3 text-midnight tabular-nums">
              {right} right out of {results.length} asked
            </p>
            <p className="mt-2 max-w-2xl text-body text-slate">
              {finished === "passed"
                ? `That's a pass: the officer would have stopped after your ${right}th right answer.`
                : `The officer would have stopped after your ${wrong}th wrong answer. At the real interview you get a second try on the civics test 60 to 90 days later.`}
            </p>
            {wrong > 0 && (
              <div className="mt-6">
                <p className="text-body font-semibold text-midnight">To go over</p>
                <ul className="mt-3 grid gap-3">
                  {results
                    .filter((r) => !r.right)
                    .map(({ q }) => (
                      <li key={q.n} className="rounded-lg border border-border p-4">
                        <p className="text-body font-semibold text-midnight">
                          {q.n}. {q.q}
                        </p>
                        <p className="mt-1 text-small text-slate">{q.a.join(" · ")}</p>
                      </li>
                    ))}
                </ul>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={startTest} className={btnPrimary}>
                <RotateCcw aria-hidden className="size-4" />
                Try another test
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("cards");
                  reset();
                }}
                className={btnSecondary}
              >
                Study with flash cards
              </button>
            </div>
          </div>
        )}

        {mode === "cards" && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-small font-semibold text-midnight tabular-nums">
                You know {knownCount} of {pool.length}
              </p>
              <div className="flex items-center gap-4">
                <div aria-hidden className="h-1.5 w-24 overflow-hidden rounded-full bg-border sm:w-40">
                  <div
                    className="h-full rounded-full bg-teal transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${(knownCount / pool.length) * 100}%` }}
                  />
                </div>
                {knownCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      write(storeKey, "");
                      setQueue(null);
                    }}
                    className={`inline-flex min-h-11 cursor-pointer items-center rounded text-small font-medium text-slate transition-colors duration-200 hover:text-midnight ${focusRing}`}
                  >
                    Start over
                  </button>
                )}
              </div>
            </div>

            {!queue && (
              <div>
                <p className="text-title text-midnight">
                  {knownCount === pool.length ? `You know all ${pool.length} questions` : `${pool.length - knownCount} questions to go`}
                </p>
                <p className="mt-2 max-w-2xl text-body text-slate">
                  Cards come in a random order. Mark the ones you know and they drop out; the rest come back until you know them. Your
                  progress stays in this browser.
                </p>
                {knownCount < pool.length && (
                  <button type="button" onClick={startCards} className={`mt-5 ${btnPrimary}`}>
                    {knownCount > 0 ? "Keep going" : "Start flash cards"}
                  </button>
                )}
              </div>
            )}

            {queue && card_ && (
              <div>
                <QuestionCard q={card_} shown={shown} />
                <div className="mt-6 flex flex-wrap gap-3">
                  {!shown ? (
                    <button type="button" onClick={() => setShown(true)} className={btnPrimary}>
                      Show answer
                    </button>
                  ) : (
                    <>
                      <button type="button" onClick={() => markCard(true)} className={btnPrimary}>
                        <Check aria-hidden className="size-4" />I knew it
                      </button>
                      <button type="button" onClick={() => markCard(false)} className={btnSecondary}>
                        Still learning
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {queue && !card_ && (
              <div>
                <StatusBadge tone="success">Done</StatusBadge>
                <p className="mt-3 text-title text-midnight">You know all {pool.length} questions</p>
                <button type="button" onClick={() => setMode("test")} className={`mt-5 ${btnPrimary}`}>
                  Take a practice test
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
