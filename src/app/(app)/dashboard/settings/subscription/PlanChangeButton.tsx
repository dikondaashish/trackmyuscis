"use client";

import { useState } from "react";
import { appBtnPrimary, appBtnSecondary } from "@/lib/ui";
import { planEvent } from "@/lib/plan-events";
import { isPlanId } from "@/lib/billing/plans";
import { Spinner } from "@/components/ui/Spinner";

/** Starts a plan change: asks the server for a Stripe payment page and goes there. */
export function PlanChangeButton({
  body,
  quote,
  primary = false,
  full = false,
  children,
}: {
  body: Record<string, string>;
  quote?: "standard" | "welcome" | "premium";
  /** The one change we suggest first gets the blue button. */
  primary?: boolean;
  /** Fills its card instead of sitting at the right of a row. */
  full?: boolean;
  children: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, quote, fromBilling: true }) });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (data.url) {
        if (isPlanId(body.plan)) planEvent({ name: "Checkout started", place: "billing", plan: body.plan });
        return window.location.assign(data.url);
      }
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className={full ? "" : "sm:text-right"}>
      <button type="button" disabled={busy} onClick={start} className={`${primary ? appBtnPrimary : appBtnSecondary} w-full ${full ? "" : "sm:w-auto"}`}>
        {busy && <Spinner />}
        {busy ? "Opening payment…" : children}
      </button>
      {error && (
        <p role="alert" className="mt-2 max-w-xs text-small text-red">
          {error}
        </p>
      )}
    </div>
  );
}
