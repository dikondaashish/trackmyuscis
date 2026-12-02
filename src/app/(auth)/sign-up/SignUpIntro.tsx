"use client";

import { useSyncExternalStore } from "react";
import { readPendingReceipt } from "@/lib/pending-receipt";

/** sessionStorage doesn't change while this page is open, so there is nothing to listen for. */
const subscribe = () => () => {};

/**
 * The line under the sign-up title: what the account is for. A visitor who checked a receipt
 * number on the site sees that number, so they know it came along. Everyone else sees the
 * general line on phones only, where the brand panel that says it on desktop is hidden.
 */
export function SignUpIntro() {
  const receipt = useSyncExternalStore(subscribe, readPendingReceipt, () => null);
  if (receipt) {
    return (
      <p className="mt-1 text-body text-slate">
        Sign up to save <strong className="font-semibold text-midnight tabular-nums">{receipt}</strong> and see its status.
      </p>
    );
  }
  return <p className="mt-1 text-body text-slate lg:hidden">See your case status, checked with USCIS about once a day.</p>;
}
