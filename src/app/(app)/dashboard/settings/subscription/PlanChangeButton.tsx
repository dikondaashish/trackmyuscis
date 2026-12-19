"use client";

import { useCheckout } from "@/components/app/Checkout";
import { appBtnPrimary, appBtnSecondary } from "@/lib/ui";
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
  const { busy, error, start } = useCheckout("billing");

  return (
    <div className={full ? "" : "sm:text-right"}>
      <button type="button" disabled={busy} onClick={() => start({ ...body, quote, fromBilling: true })} className={`${primary ? appBtnPrimary : appBtnSecondary} w-full ${full ? "" : "sm:w-auto"}`}>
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
