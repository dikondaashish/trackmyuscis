"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { appField } from "@/lib/ui";
import { VISA_STATUSES, asVisaStatus, type VisaStatus } from "@/lib/visa-status";

/** "Your status" under the logo: F-1, OPT, STEM OPT, H-1B and so on, saved to the account. */
export function StatusPicker({ initial, id = "visa-status" }: { initial: VisaStatus | null; id?: string }) {
  const router = useRouter();
  const [value, setValue] = useState<VisaStatus | "">(initial ?? "");
  const [error, setError] = useState(false);

  async function change(next: string) {
    const status = asVisaStatus(next);
    if (!status) return;
    const previous = value;
    setValue(status);
    setError(false);
    const { error } = await createClient().auth.updateUser({ data: { visa_status: status } });
    if (error) {
      setValue(previous);
      setError(true);
      return;
    }
    router.refresh();
  }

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
          aria-describedby={error ? `${id}-error` : undefined}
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
      <p id={`${id}-error`} aria-live="polite" className="px-1 text-caption text-red empty:hidden">
        {error ? "Couldn't save. Try again." : ""}
      </p>
    </div>
  );
}
