"use client";

import { PLANS, planPrice, type PlanId } from "@/lib/billing/plans";
import { CHOICES, passPremiumDetail, passWelcomeDetail } from "./CaseAlerts";

const perCase = (PLANS.family.cents / PLANS.family.cases / 100).toFixed(2);

const OPTIONS: { id: PlanId; label: string; detail: string; tag?: string }[] = [
  { ...CHOICES[0], tag: "Recommended" },
  ...CHOICES.slice(1),
  { id: "family", label: PLANS.family.name, detail: `${planPrice("family")} once, covers ${PLANS.family.cases} cases`, tag: `$${perCase} each for 5` },
];

/**
 * The three plans as one choice: Case Pass first and recommended, then Monthly and the Family
 * Pass. Used wherever a plan is chosen in a pop-up (after adding a case, and from a locked part
 * of the case page). `name` must be different for each place it is used on one page.
 */
export function PlanOptions({
  name,
  value,
  onChange,
  disabled,
  welcome,
  premium = false,
}: {
  name: string;
  value: PlanId;
  onChange: (plan: PlanId) => void;
  disabled: boolean;
  /** A new account's welcome price on a Case Pass is on. */
  welcome: boolean;
  /** A work permit case on premium processing: the Case Pass shows its lower price. */
  premium?: boolean;
}) {
  return (
    <fieldset className="mt-2 flex flex-col gap-2">
      <legend className="sr-only">Choose a plan</legend>
      {OPTIONS.map((option) => (
        <label
          key={option.id}
          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${value === option.id ? "border-blue bg-ice" : "border-border bg-white hover:bg-cloud"}`}
        >
          <input
            type="radio"
            autoComplete="off"
            name={name}
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
            disabled={disabled}
            data-autofocus={option.id === value ? true : undefined}
            className="mt-1 accent-blue"
          />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center justify-between gap-x-2">
              <span className="text-small font-semibold text-midnight">{option.label}</span>
              {option.tag && (
                <span className={`rounded-full px-2 text-caption leading-5 font-medium ${option.id === "pass" ? "bg-blue text-white" : "bg-teal/10 text-teal"}`}>
                  {option.tag}
                </span>
              )}
            </span>
            <span className="block text-caption text-slate">{option.id !== "pass" ? option.detail : premium ? passPremiumDetail : welcome ? passWelcomeDetail : option.detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
