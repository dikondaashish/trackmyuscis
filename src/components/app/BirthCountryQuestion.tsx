"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BIRTH_COUNTRIES, birthCountryName } from "@/lib/family-preference";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { appBtnPrimary, appBtnSecondary, appField, appFieldLabel, appPanel, focusRing } from "@/lib/ui";

/**
 * Where the relative on a family preference I-130 was born, which decides which visa line they
 * wait in. Asks until answered, then shows it with a Change link. Saved to cases.chargeability
 * (the owner can change only their own case).
 */
export function BirthCountryQuestion({ caseId, saved }: { caseId: string; saved: string | null }) {
  const router = useRouter();
  const ids = { title: useId(), select: useId(), msg: useId() };
  const current = birthCountryName(saved);
  const [editing, setEditing] = useState(!current);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const value = String(new FormData(e.currentTarget).get("country") ?? "");
    if (!birthCountryName(value)) return setError("Choose one to continue.");
    setBusy(true);
    const { error } = await createClient().from("cases").update({ chargeability: value }).eq("id", caseId);
    setBusy(false);
    if (error) return setError("We couldn't save that. Please try again.");
    setEditing(false);
    setDone(true);
    router.refresh();
  }

  if (!editing && current) {
    return (
      <section id="birth-country" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id={ids.title} className="text-caption font-medium text-slate">
              Relative born in
            </h3>
            <p className="mt-1 text-small font-medium text-midnight">{current}</p>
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
            <FormMessage tone="success">Saved. The visa line for your relative now shows under Across the U.S.</FormMessage>
          </div>
        )}
      </section>
    );
  }

  return (
    <section id="birth-country" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
      <h3 id={ids.title} className="text-small font-semibold text-midnight">
        Where was your relative born?
      </h3>
      <p className="mt-1 max-w-prose text-small text-slate">
        Family preference relatives wait for a visa number, and USCIS counts the line separately for China, India, Mexico and the Philippines. Tell us which
        line yours is in and we&apos;ll show how many approved petitions are waiting in it.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-3 max-w-md">
        <label htmlFor={ids.select} className={appFieldLabel}>
          Country of birth
        </label>
        <div className="relative mt-1.5">
          <select
            id={ids.select}
            name="country"
            defaultValue={saved ?? ""}
            disabled={busy}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? ids.msg : undefined}
            className={`${appField} cursor-pointer appearance-none pr-9`}
          >
            <option value="" disabled>
              Choose one
            </option>
            {BIRTH_COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
        </div>
        {error && (
          <div className="mt-3">
            <FormMessage tone="error" id={ids.msg}>
              {error}
            </FormMessage>
          </div>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {current && (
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
