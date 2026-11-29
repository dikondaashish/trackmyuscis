"use client";

import { useState } from "react";
import { appBtnSecondary } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";

/** Opens Stripe's own billing page: payment method, receipts and cancelling a monthly plan. */
export function BillingPortalButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/billing/portal", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (data.url) return window.location.assign(data.url);
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div>
      <button type="button" disabled={busy} onClick={open} className={`${appBtnSecondary} w-full sm:w-auto`}>
        {busy && <Spinner />}
        {busy ? "Opening…" : "Open billing"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-small text-red">
          {error}
        </p>
      )}
    </div>
  );
}
