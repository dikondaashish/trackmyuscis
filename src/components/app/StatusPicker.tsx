"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { appField } from "@/lib/ui";
import { VISA_STATUSES, asVisaStatus, type VisaStatus } from "@/lib/visa-status";

/**
 * "Your status" under the logo: F-1, OPT, STEM OPT, H-1B and so on. Set from the newest case
 * USCIS hasn't decided (`from` names its form); a pick here holds until a case is added or changes.
 */
export function StatusPicker({ initial, from = null, id = "visa-status" }: { initial: VisaStatus | null; from?: string | null; id?: string }) {
  const router = useRouter();
  const [value, setValue] = useState<VisaStatus | "">(initial ?? "");
  const [picked, setPicked] = useState(false);
  const [error, setError] = useState(false);

  // The server works the status out again when cases change: follow it.
  const [lastInitial, setLastInitial] = useState(initial);
  if (lastInitial !== initial) {
    setLastInitial(initial);
    setValue(initial ?? "");
    setPicked(false);
  }

  async function change(next: string) {
    const status = asVisaStatus(next);
    if (!status) return;
    const previous = value;
    setValue(status);
    setPicked(true);
    setError(false);
    const { error } = await createClient().auth.updateUser({ data: { visa_status: status, visa_status_set_at: new Date().toISOString() } });
    if (error) {
      setValue(previous);
      setPicked(false);
      setError(true);
      return;
    }
    router.refresh();
  }

  const note = error ? "Couldn't save. Try again." : from && !picked ? `From your ${from} case` : "";

  return (
    <div>
      <label htmlFor={id} className="block px-1 text-caption font-medium text-slate">
        Your status
      </label>
      <div className="relative mt-1">
        <select
          id={id}
          value={value}
          onChange={(e) => change(e.target.value)}
          aria-invalid={error || undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`${appField} cursor-pointer appearance-none pr-9 font-medium ${value ? "" : "text-slate"}`}
        >
          <option value="" disabled>
            Choose your status
          </option>
          {VISA_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
      </div>
      <p id={`${id}-note`} aria-live="polite" className={`mt-1 px-1 text-caption empty:hidden ${error ? "text-red" : "text-slate"}`}>
        {note}
      </p>
    </div>
  );
}
