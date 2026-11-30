"use client";

import { useId, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { sendTestWelcomeEmail, type AdminResult } from "@/app/(admin)/admin/actions";
import { appBtnSecondary, appField, appFieldLabel } from "@/lib/ui";

/** Admin form: send the welcome email to any address, to see how it looks and which tab it lands in. */
export function TestWelcomeEmail() {
  const id = useId();
  const [to, setTo] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AdminResult | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      setResult(await sendTestWelcomeEmail(to, name));
    } catch {
      setResult({ ok: false, message: "Something went wrong. Reload and try again." });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-to`} className={appFieldLabel}>
            Send to
          </label>
          <input id={`${id}-to`} type="email" required autoComplete="email" value={to} onChange={(e) => setTo(e.target.value)} className={`${appField} mt-1`} />
        </div>
        <div>
          <label htmlFor={`${id}-name`} className={appFieldLabel}>
            First name in the greeting <span className="font-normal text-slate">(optional)</span>
          </label>
          <input id={`${id}-name`} type="text" value={name} onChange={(e) => setName(e.target.value)} className={`${appField} mt-1`} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className={appBtnSecondary}>
          {busy && <Spinner />}
          {busy ? "Sending…" : "Send test welcome email"}
        </button>
        {result?.message && (
          <p role={result.ok ? "status" : "alert"} className={`text-small ${result.ok ? "text-teal" : "text-red"}`}>
            {result.message}
          </p>
        )}
      </div>
    </form>
  );
}
