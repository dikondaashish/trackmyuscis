"use client";

import { useEffect } from "react";
import { CircleCheck } from "lucide-react";

/**
 * Shown once, back from Stripe after a plan change. Takes "?changed=1" out of the address so a
 * refresh or a bookmark doesn't show it again.
 */
export function ChangedNotice() {
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  return (
    <div role="status" className="flex items-start gap-3 rounded-xl border border-teal/25 bg-teal/10 px-4 py-3">
      <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
      <p className="text-small text-midnight">
        <span className="font-semibold">Back from Stripe.</span> Your plan may take a few seconds to update. If you received a receipt, refresh before making another payment.
      </p>
    </div>
  );
}
