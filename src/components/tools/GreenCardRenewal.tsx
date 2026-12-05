"use client";

import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { addMonths, daysBetween, isDate } from "@/lib/opt-dates";
import { I90_RECEIPT_MONTHS, i751Window, i90From } from "@/lib/more-tools";
import { card } from "@/lib/ui";
import { DateField, Facts, Points, Segmented, days, longDate, useToday } from "./ToolBits";

/** When to file: Form I-751 for a 2-year card, Form I-90 for a 10-year card. */
export function GreenCardRenewal() {
  const id = useId();
  const today = useToday();
  const [kind, setKind] = useState<"ten" | "two">("ten");
  const [expires, setExpires] = useState("");
  const exp = isDate(expires) ? expires : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <Segmented
          name={`${id}-kind`}
          legend="Which green card do you have?"
          value={kind}
          onChange={setKind}
          options={[
            { value: "ten", label: "10-year card" },
            { value: "two", label: "2-year card (conditional)" },
          ]}
        />
        <DateField
          id={`${id}-exp`}
          label="Card expires on"
          value={expires}
          onChange={setExpires}
          help="The date under “Card expires” on the front."
        />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {exp ? (
          kind === "two" ? (
            <Window
              today={today}
              form="Form I-751"
              opens={i751Window(exp).opens}
              closes={i751Window(exp).closes}
              points={[
                "You can't renew a 2-year card. Form I-751 removes the conditions and gets you a 10-year card.",
                "Filed before the window opens, it may be rejected. If you miss the window, your status can end, and a late filing needs a written explanation of why.",
                "Asking for a waiver of the joint filing (after a divorce, for example)? That doesn't have to wait for the 90-day window.",
              ]}
            />
          ) : (
            <Window
              today={today}
              form="Form I-90"
              opens={i90From(exp)}
              closes={null}
              points={[
                `Your I-90 receipt notice, together with your card, proves your status for ${I90_RECEIPT_MONTHS} months from the card's expiry date while USCIS makes the new card.`,
                "An expired card doesn't end your permanent residence, but you need a valid one to work, travel and prove your status.",
                `Proof lasts until about ${longDate(addMonths(exp, I90_RECEIPT_MONTHS))} with the receipt.`,
              ]}
            />
          )
        ) : (
          <p className="text-body text-slate">Enter when your card expires to see when to file.</p>
        )}
      </div>
    </div>
  );
}

function Window({
  today,
  form,
  opens,
  closes,
  points,
}: {
  today: string;
  form: string;
  opens: string;
  closes: string | null;
  points: string[];
}) {
  const state = !today ? null : today < opens ? "before" : closes && today > closes ? "after" : "open";
  return (
    <>
      <div>
        <p className="text-small text-slate">File {form}</p>
        <p className="mt-1 text-h3 text-midnight tabular-nums">
          {closes ? `${longDate(opens)} to ${longDate(closes)}` : `From ${longDate(opens)}`}
        </p>
        {state && (
          <p className="mt-2">
            {state === "before" ? (
              <StatusBadge tone="info">Opens in {days(daysBetween(today, opens))}</StatusBadge>
            ) : state === "open" ? (
              <StatusBadge tone="success">{closes ? `Open now: ${days(daysBetween(today, closes))} left` : "You can file now"}</StatusBadge>
            ) : (
              <StatusBadge tone="warning">Closed {days(daysBetween(closes!, today))} ago</StatusBadge>
            )}
          </p>
        )}
      </div>
      {closes && (
        <Facts
          items={[
            { term: "Window opens", value: longDate(opens) },
            { term: "Last day to file", value: longDate(closes) },
          ]}
        />
      )}
      <Points title="Good to know" items={points} />
    </>
  );
}
