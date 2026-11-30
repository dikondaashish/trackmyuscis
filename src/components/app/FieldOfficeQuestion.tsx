"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { appBtnPrimary, appBtnSecondary, appField, appFieldLabel, appPanel, focusRing } from "@/lib/ui";

/** The offices to choose from, by state (built on the server by officeGroups). */
export type OfficeGroup = { label: string; offices: { code: string; title: string }[] };

/**
 * Which USCIS field office has the case, for the forms USCIS reports per office. Asks until it's
 * answered, then shows the answer with a Change link. Saved straight to Supabase (row-level
 * security and a column grant limit it to the owner's own case).
 */
export function FieldOfficeQuestion({ caseId, saved, groups }: { caseId: string; saved: string | null; groups: OfficeGroup[] }) {
  const router = useRouter();
  const ids = { title: useId(), select: useId(), msg: useId() };
  const all = groups.flatMap((g) => g.offices);
  const current = all.find((o) => o.code === saved);
  const [editing, setEditing] = useState(!current);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const code = String(new FormData(e.currentTarget).get("office") ?? "");
    if (!all.some((o) => o.code === code)) return setError("Choose an office to continue.");
    setBusy(true);
    const { error } = await createClient().from("cases").update({ field_office: code }).eq("id", caseId);
    setBusy(false);
    if (error) return setError("We couldn't save that. Please try again.");
    setEditing(false);
    setDone(true);
    router.refresh();
  }

  if (!editing && current) {
    return (
      <section id="office" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id={ids.title} className="text-caption font-medium text-slate">
              Field office
            </h3>
            <p className="mt-1 text-small font-medium text-midnight">{current.title}</p>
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
            <FormMessage tone="success">Saved. This case now shows your office&apos;s time and numbers.</FormMessage>
          </div>
        )}
      </section>
    );
  }

  return (
    <section id="office" aria-labelledby={ids.title} className={`${appPanel} jump-target`}>
      <h3 id={ids.title} className="text-small font-semibold text-midnight">
        Which USCIS field office has your case?
      </h3>
      <p className="mt-1 max-w-prose text-small text-slate">
        USCIS posts a different time for each office, and its own counts for each one. It&apos;s the office on your interview notice. Before you have one,
        it&apos;s the field office that serves where you live.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-3 max-w-md">
        <label htmlFor={ids.select} className={appFieldLabel}>
          Field office
        </label>
        <div className="relative mt-1.5">
          <select
            id={ids.select}
            name="office"
            defaultValue={current?.code ?? ""}
            disabled={busy}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? ids.msg : undefined}
            className={`${appField} cursor-pointer appearance-none pr-9`}
          >
            <option value="" disabled>
              Choose an office
            </option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.offices.map((o) => (
                  <option key={o.code} value={o.code}>
                    {o.title}
                  </option>
                ))}
              </optgroup>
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
