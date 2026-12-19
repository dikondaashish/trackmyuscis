"use client";

import { useState, useTransition } from "react";
import { checkRenewals } from "@/app/(admin)/admin/renewals";
import { appBtnSecondary, appPanel, appSectionTitle } from "@/lib/ui";

export function RenewalCheck() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState("");
  return (
    <section className={appPanel}>
      <h2 className={appSectionTitle}>Monthly renewals</h2>
      <p className="mt-1 text-small text-slate">Compare active plans with Stripe and correct dates and renewal labels here. This leaves Stripe subscriptions and charges unchanged.</p>
      <button type="button" disabled={pending} className={`${appBtnSecondary} mt-3`} onClick={() => start(async () => {
        try { setResult(await checkRenewals()); }
        catch { setResult("The check was interrupted. Run it again to verify all plans."); }
      })}>{pending ? "Checking…" : "Sync renewal labels"}</button>
      <p role="status" className="mt-2 text-small text-slate">{result}</p>
    </section>
  );
}
