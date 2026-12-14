"use client";

import { ChevronDown } from "lucide-react";
import { appField, appFieldLabel, focusRing } from "@/lib/ui";

/**
 * Controlled form controls for the form fill, in the app's compact sizes. Every field has a
 * visible label, an optional hint and an error under it tied with aria-describedby.
 */

/** Sets one answer by its path: "name.family", "otherNames.0.given", "citizenship.1". */
export type SetAnswer = (path: string, value: unknown) => void;

type Base = { id: string; label: string; hint?: React.ReactNode; error?: string };

function Described({ id, hint, error }: { id: string; hint?: React.ReactNode; error?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-caption text-slate">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-caption font-medium text-red">
          {error}
        </p>
      )}
    </>
  );
}

const describedBy = (id: string, hint?: React.ReactNode, error?: string) =>
  [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

export function TextQ({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  maxLength,
  inputMode,
  autoComplete,
  placeholder,
  prefix,
  type = "text",
  className = "",
  upper = false,
}: Base & {
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder?: string;
  /** Printed before the box on the form, such as "A-" or "N". */
  prefix?: string;
  type?: "text" | "date" | "email" | "tel";
  className?: string;
  upper?: boolean;
}) {
  const input = (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(upper ? e.target.value.toUpperCase() : e.target.value)}
      maxLength={maxLength}
      inputMode={inputMode}
      autoComplete={autoComplete ?? "off"}
      placeholder={placeholder}
      spellCheck={false}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hint, error)}
      className={`${appField} ${prefix ? "rounded-l-none" : ""} ${error ? "border-red" : ""} tabular-nums`}
    />
  );
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={appFieldLabel}>
        {label}
      </label>
      <div className="mt-1.5">
        {prefix ? (
          <div className="flex">
            <span className="flex h-10 items-center rounded-l-lg border border-r-0 border-border bg-cloud px-3 text-small font-medium text-slate sm:h-9">
              {prefix}
            </span>
            {input}
          </div>
        ) : (
          input
        )}
      </div>
      <Described id={id} hint={hint} error={error} />
    </div>
  );
}

export function TextAreaQ({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  placeholder,
  rows = 4,
}: Base & { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={appFieldLabel}>
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${appField} mt-1.5 h-auto py-2 leading-6 sm:h-auto ${error ? "border-red" : ""}`}
      />
      <Described id={id} hint={hint} error={error} />
    </div>
  );
}

export function SelectQ({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  options,
  className = "",
}: Base & { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={appFieldLabel}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={`${appField} cursor-pointer appearance-none pr-9 ${error ? "border-red" : ""}`}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
      </div>
      <Described id={id} hint={hint} error={error} />
    </div>
  );
}

/** One choice from a short list, as rows you can tap anywhere on. */
export function ChoiceQ<T extends string>({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  options,
  inline = false,
}: Base & {
  value: T | "";
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
  /** Short answers (Yes / No) side by side. */
  inline?: boolean;
}) {
  return (
    <fieldset aria-describedby={describedBy(id, hint, error)} className="min-w-0">
      <legend className={appFieldLabel}>{label}</legend>
      <div className={`mt-1.5 ${inline ? "flex flex-wrap gap-2" : "flex flex-col gap-2"}`}>
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={`flex min-h-10 cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${
                checked ? "border-blue bg-ice" : "border-border bg-white hover:bg-cloud"
              } ${inline ? "min-w-24" : ""}`}
            >
              <input
                type="radio"
                name={id}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer accent-blue"
              />
              <span className="min-w-0">
                <span className="block text-small font-medium text-midnight">{o.label}</span>
                {o.hint && <span className="mt-0.5 block text-caption text-slate">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <Described id={id} hint={hint} error={error} />
    </fieldset>
  );
}

/** A quiet text button inside a screen ("Add another name"). */
export function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded text-small font-medium text-blue underline-offset-2 hover:underline ${focusRing}`}
    >
      {children}
    </button>
  );
}
