"use client";

import { useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { daysBetween } from "@/lib/opt-dates";
import { longDate } from "@/lib/seo";
import { field, fieldLabel } from "@/lib/ui";

/** Pieces shared by the dashboard's date tools. Everything is worked out in the browser. */

const todayNow = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const noop = () => () => {};

/** Today's date (YYYY-MM-DD) in the browser; "" while prerendering. */
export const useToday = () => useSyncExternalStore(noop, todayNow, () => "");

export const days = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"}`;

export function DateField({
  id,
  label,
  optional,
  value,
  onChange,
  help,
}: {
  id: string;
  label: string;
  optional?: boolean;
  value: string;
  onChange: (v: string) => void;
  help?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label} {optional && <span className="font-normal text-slate">(optional)</span>}
      </label>
      <input
        id={id}
        type="date"
        min="1990-01-01"
        max="2100-12-31"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-help` : undefined}
        className={`${field} mt-2`}
      />
      {help && (
        <p id={`${id}-help`} className="mt-2 text-small text-slate">
          {help}
        </p>
      )}
    </div>
  );
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  help,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  help?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label} <span className="font-normal text-slate">(optional)</span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={5000}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-help` : undefined}
        className={`${field} mt-2 tabular-nums`}
      />
      {help && (
        <p id={`${id}-help`} className="mt-2 text-small text-slate">
          {help}
        </p>
      )}
    </div>
  );
}

/** A whole number from a typed field, or 0. */
export const whole = (s: string) => {
  const n = Math.floor(Number(s));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 5000) : 0;
};

/** A yes/no question as two radio buttons. */
export function YesNo({
  name,
  question,
  value,
  onChange,
}: {
  name: string;
  question: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={`${fieldLabel} float-left w-full`}>{question}</legend>
      <div className="clear-both flex gap-2 pt-2">
        {[
          { v: true, label: "Yes" },
          { v: false, label: "No" },
        ].map((o) => (
          <label
            key={o.label}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-body transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${
              value === o.v ? "border-blue bg-ice text-midnight" : "border-border bg-white text-slate hover:bg-cloud"
            }`}
          >
            <input type="radio" name={name} checked={value === o.v} onChange={() => onChange(o.v)} className="size-4 accent-blue" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Facts({ items }: { items: { term: string; value: string }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 @lg:grid-cols-2">
      {items.map((f) => (
        <div key={f.term} className="border-t border-border pt-3">
          <dt className="text-small text-slate">{f.term}</dt>
          <dd className="mt-0.5 text-body font-semibold text-midnight tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The headline answer: a label, a big date and how far away it is. `opens` marks a date from which
 * something can be done, so a past date reads "You can file now" rather than "… ago".
 */
export function BigDate({ label, date, today, opens = false }: { label: string; date: string; today: string; opens?: boolean }) {
  const left = today ? daysBetween(today, date) : null;
  if (opens && left !== null && left <= 0)
    return (
      <div>
        <p className="text-small text-slate">{label}</p>
        <p className="mt-1 text-h3 text-midnight tabular-nums">{longDate(date)}</p>
        <p className="mt-2">
          <StatusBadge tone="success">You can file now</StatusBadge>
        </p>
      </div>
    );
  return (
    <div>
      <p className="text-small text-slate">{label}</p>
      <p className="mt-1 text-h3 text-midnight tabular-nums">{longDate(date)}</p>
      {left !== null && (
        <p className="mt-2">
          {left > 0 ? (
            <StatusBadge tone={left <= 30 ? "warning" : "info"}>{days(left)} from today</StatusBadge>
          ) : left === 0 ? (
            <StatusBadge tone="warning">Today</StatusBadge>
          ) : (
            <StatusBadge tone="warning">{days(-left)} ago</StatusBadge>
          )}
        </p>
      )}
    </div>
  );
}

/** A short list of plain points under a small heading. */
export function Points({ title, items }: { title: string; items: React.ReactNode[] }) {
  return (
    <div>
      <p className="text-small font-semibold text-midnight">{title}</p>
      <ul className="mt-2 grid gap-2 text-small text-slate">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-slate" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { longDate };

/** A controlled dropdown with a visible label. */
export function Select<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
  help,
}: {
  id: string;
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  help?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          aria-describedby={help ? `${id}-help` : undefined}
          className={`${field} cursor-pointer appearance-none pr-11`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate" />
      </div>
      {help && (
        <p id={`${id}-help`} className="mt-2 text-small text-slate">
          {help}
        </p>
      )}
    </div>
  );
}

/** A choice between two or three options shown side by side (radio buttons). */
export function Segmented<T extends string>({
  name,
  legend,
  value,
  onChange,
  options,
}: {
  name: string;
  legend: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={`${fieldLabel} float-left w-full`}>{legend}</legend>
      <div className="clear-both flex flex-wrap gap-2 pt-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 text-body transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${
              value === o.value ? "border-blue bg-ice text-midnight" : "border-border bg-white text-slate hover:bg-cloud"
            }`}
          >
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="size-4 accent-blue" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A badge and one line: the verdict at the top of a result. */
export function Verdict({ tone, badge, text }: { tone: "success" | "warning" | "info"; badge: string; text: React.ReactNode }) {
  return (
    <div>
      <StatusBadge tone={tone}>{badge}</StatusBadge>
      <p className="mt-2 text-body text-midnight">{text}</p>
    </div>
  );
}
