"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Mail, ReceiptText, Search, X, type LucideIcon } from "lucide-react";
import { IconHeading } from "@/components/ui/IconHeading";
import { cardArrow, cardLift, field, fieldLabel, focusRing } from "@/lib/ui";

const TOPIC_ICONS: LucideIcon[] = [ReceiptText, Mail, Clock];

export type AnswerItem = { href: string; question: string; short: string; topic: string };

/**
 * Every question stays in the page (for search engines and screen readers); typing or picking
 * a topic only hides the ones that don't match. Nothing typed leaves the browser.
 */
export function AnswerFinder({ topics, answers }: { topics: string[]; answers: AnswerItem[] }) {
  const inputId = useId();
  const countId = useId();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = (a: AnswerItem) => {
    const text = `${a.question} ${a.short}`.toLowerCase();
    return (topic === "all" || a.topic === topic) && words.every((w) => text.includes(w));
  };
  const shown = answers.filter(visible).length;

  return (
    <>
      <div className="no-print max-w-xl">
        <label htmlFor={inputId} className={fieldLabel}>
          Find your question
        </label>
        <div className="relative mt-2">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. receipt number"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={countId}
            className={`${field} h-12 pr-14 pl-12 [&::-webkit-search-cancel-button]:hidden`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className={`absolute top-1/2 right-1.5 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate transition-colors duration-200 hover:bg-ice hover:text-midnight ${focusRing}`}
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <p id={countId} aria-live="polite" className="mt-2 text-small text-slate">
          {words.length === 0 && topic === "all"
            ? "Type a few words, or pick a topic."
            : shown === 0
              ? "No question matches. Try fewer words."
              : `Showing ${shown} of ${answers.length} answers.`}
        </p>
      </div>

      <div role="group" aria-label="Show answers by topic" className="no-print mt-5 flex flex-wrap gap-2">
        {["all", ...topics].map((t) => {
          const on = topic === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setTopic(t)}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-small font-semibold transition-[background-color,border-color,color,scale] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 ${focusRing} ${
                on ? "border-midnight bg-midnight text-white" : "border-border bg-white text-midnight hover:border-blue"
              }`}
            >
              {t === "all" ? "All" : t}
              <span className={`tabular-nums ${on ? "text-ice/80" : "text-slate"}`}>
                {t === "all" ? answers.length : answers.filter((a) => a.topic === t).length}
              </span>
            </button>
          );
        })}
      </div>

      {topics.map((t, i) => {
        const list = answers.filter((a) => a.topic === t);
        return (
          <section key={t} hidden={!list.some(visible)} className="mt-12">
            <IconHeading icon={TOPIC_ICONS[i % TOPIC_ICONS.length]}>{t}</IconHeading>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {list.map((a) => (
                <li key={a.href} hidden={!visible(a)}>
                  <Link href={a.href} className={`flex h-full flex-col p-5 sm:p-6 ${cardLift}`}>
                    <span className="flex items-start justify-between gap-4">
                      <span className="text-title text-midnight transition-colors duration-200 group-hover:text-blue">{a.question}</span>
                      <span aria-hidden className={cardArrow}>
                        <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                      </span>
                    </span>
                    <span className="mt-2 line-clamp-3 text-body text-slate">{a.short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
