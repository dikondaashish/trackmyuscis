"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CHARGEABILITY, EB_PREFERENCES, lineName, priorityMonth } from "@/lib/eb-line";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { appBtnPrimary, appBtnSecondary, appField, appFieldLabel, appPanel, focusRing } from "@/lib/ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const THIS_YEAR = new Date().getUTCFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1999 }, (_, i) => THIS_YEAR - i);

function Select({
  id,
  name,
  label,
  value,
  busy,
  children,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  busy: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={appFieldLabel}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <select id={id} name={name} defaultValue={value} disabled={busy} className={`${appField} cursor-pointer appearance-none pr-9`}>
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
      </div>
    </div>
  );
}

/**
 * The three things that place an employment-based I-485 in USCIS's inventory: the preference,
 * the country of chargeability and the priority date (by month). Asks until answered, then shows
 * them with a Change link. Saved straight to Supabase; only the owner can change their own case.
 */
export function GreenCardLineQuestion({
  caseId,
  preference,
  country,
  priorityDate,
}: {
  caseId: string;
  preference: string | null;
  country: string | null;
  priorityDate: string | null;
}) {
  const router = useRouter();
  const ids = { title: useId(), pref: useId(), country: useId(), month: useId(), year: useId(), msg: useId() };
  const answered = Boolean(preference && country && priorityDate);
  const [editing, setEditing] = useState(!answered);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const pref = String(f.get("preference") ?? "");
    const where = String(f.get("country") ?? "");
    const month = Number(f.get("month"));
    const year = Number(f.get("year"));
    if (!EB_PREFERENCES.some((p) => p.value === pref) || !CHARGEABILITY.some((c) => c.value === where) || !month || !year) {
      return setError("Answer all three to continue.");
    }
    const date = `${year}-${String(month).padStart(2, "0")}-01`;
    if (date > new Date().toISOString().slice(0, 10)) return setError("The priority date can't be in the future.");
    setBusy(true);
    const { error } = await createClient().from("cases").update({ eb_preference: pref, chargeability: where, priority_date: date }).eq("id", caseId);
    setBusy(false);
    if (error) return setError("We couldn't save that. Please try again.");
    setEditing(false);
    setDone(true);
    router.refresh();
  }

  if (!editing && answered) {
    return (
      <section id="green-card-line" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id={ids.title} className="text-caption font-medium text-slate">
              Green card line
            </h3>
            <p className="mt-1 text-small font-medium text-midnight">{lineName(preference!, country!)}</p>
            <p className="mt-0.5 text-caption text-slate">Priority date {priorityMonth(priorityDate!)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setEditing(true);
            }}
            className={`-mr-1 min-h-8 shrink-0 cursor-pointer rounded px-1 text-small font-medium text-blue underline-offset-2 hover:underline ${focusRing}`}
          >
            Change
          </button>
        </div>
        {done && (
          <div className="mt-3">
            <FormMessage tone="success">Saved. Your place in the line now shows under Across the U.S.</FormMessage>
          </div>
        )}
      </section>
    );
  }

  return (
    <section id="green-card-line" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
      <h3 id={ids.title} className="text-small font-semibold text-midnight">
        Where is your case in the green card line?
      </h3>
      <p className="mt-1 max-w-prose text-small text-slate">
        USCIS counts every pending employment-based green card application by category, country and priority date. Tell us yours and we&apos;ll show how many
        are ahead of you. All three are on your Form I-140 approval notice. Your country is usually your country of birth.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-3 max-w-xl">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select id={ids.pref} name="preference" label="Category" value={preference ?? ""} busy={busy}>
            <option value="" disabled>
              Choose one
            </option>
            {EB_PREFERENCES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
          <Select id={ids.country} name="country" label="Country of chargeability" value={country ?? ""} busy={busy}>
            <option value="" disabled>
              Choose one
            </option>
            {CHARGEABILITY.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
          <Select id={ids.month} name="month" label="Priority date month" value={priorityDate ? String(Number(priorityDate.slice(5, 7))) : ""} busy={busy}>
            <option value="" disabled>
              Month
            </option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </Select>
          <Select id={ids.year} name="year" label="Priority date year" value={priorityDate?.slice(0, 4) ?? ""} busy={busy}>
            <option value="" disabled>
              Year
            </option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </div>
        {error && (
          <div className="mt-3">
            <FormMessage tone="error" id={ids.msg}>
              {error}
            </FormMessage>
          </div>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {answered && (
            <button type="button" onClick={() => setEditing(false)} disabled={busy} className={appBtnSecondary}>
              Cancel
            </button>
          )}
          <button type="submit" disabled={busy} className={appBtnPrimary}>
            {busy ? (
              <>
                <Spinner />
                Saving…
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
