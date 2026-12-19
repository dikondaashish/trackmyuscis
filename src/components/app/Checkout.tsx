"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { planEvent, type PlanPlace, checkoutReasons } from "@/lib/plan-events";
import { isPlanId, planPrice, premiumCasePrice, REFUND_DAYS, type PlanId } from "@/lib/billing/plans";
import { welcomePrice } from "@/lib/billing/welcome";
import { appLink } from "@/lib/ui";

type Place = PlanPlace | "billing";
type Reply = { url?: string; returnPath?: string; error?: string; resumed?: boolean; ok?: boolean };

/** One redirect per tap. Mobile browsers can restore the previous React tree with busy still set. */
export function useCheckout(place: Place) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    function clear() {
      pending.current?.abort();
      pending.current = null;
      window.clearTimeout(timer.current);
    }
    function restore(event: PageTransitionEvent) {
      if (!event.persisted || !pending.current) return;
      clear();
      setBusy(false);
      setError(null);
      planEvent({ name: "Checkout return", place, via: "back" });
    }
    window.addEventListener("pageshow", restore);
    return () => { window.removeEventListener("pageshow", restore); clear(); };
  }, [place]);

  async function start(body: Record<string, unknown>, onAssigned?: () => void, portal = false) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(null);
    const paid = !portal && !body.useFamilyCase;
    function finish(message: string | null, stage?: "network" | "server" | "redirect" | "timeout") {
      if (pending.current !== controller) return;
      window.clearTimeout(timer.current);
      pending.current = null;
      setBusy(false);
      setError(message);
      if (stage && paid) planEvent({ name: "Checkout interrupted", place, stage });
    }
    timer.current = window.setTimeout(() => {
      controller.abort();
      finish("This is taking longer than expected. Check your connection and try again.", "timeout");
    }, 20000);
    try {
      const response = await fetch(portal ? "/api/billing/portal" : "/api/billing/checkout", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: controller.signal,
      });
      const data: Reply = await response.json().catch(() => ({}));
      if (controller.signal.aborted) return;
      if (response.ok && data.url) {
        if (paid) {
          if (place === "billing" && isPlanId(body.plan)) planEvent({ name: "Checkout started", place, plan: body.plan });
          planEvent({ name: "Checkout ready", place, resumed: !!data.resumed });
        }
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => finish("If Stripe didn’t open, try again in your browser.", "redirect"), 12000);
        // A full history navigation can restore native radio checks independently of
        // React state. Rebuild from the same selection Stripe uses when cancelling.
        // No Stripe link, receipt number or customer data is stored in browser storage.
        if (paid && data.returnPath?.startsWith("/dashboard/")) {
          try {
            const back = new URL(data.returnPath, window.location.origin);
            back.searchParams.set("via", "back");
            window.history.replaceState(window.history.state, "", back.pathname + back.search);
          } catch {
            // Some embedded browsers disallow history changes. Still allow checkout.
          }
        }
        try { window.location.assign(data.url); }
        catch { finish("Your browser couldn't open Stripe. Try again in a new browser window.", "redirect"); }
        return;
      }
      if (response.ok && data.ok && onAssigned) {
        finish(null);
        onAssigned();
        return;
      }
      finish(data.error ?? "Couldn’t open billing. Reload the page and try again.", "server");
    } catch {
      finish("We couldn’t reach the server. Check your connection and try again.", "network");
    }
  }
  return { busy, error, start };
}

export function checkoutLabel(plan: PlanId, premium: boolean, welcome: string | null) {
  const price = plan !== "pass" ? planPrice(plan) : premium ? premiumCasePrice : welcome ? welcomePrice : planPrice(plan);
  return `Continue · ${price}${plan === "monthly" ? "/month" : " once"}`;
}

export function CheckoutTerms({ plan }: { plan: PlanId }) {
  return (
    <p className="mt-2 text-center text-caption text-slate">
      {plan === "monthly" ? "Pay on Stripe. Renews monthly until a decision or cancellation."
        : `Pay on Stripe. No renewal. Request a full refund within ${REFUND_DAYS} days.`}
    </p>
  );
}

const subscribe = () => () => {};
const canAsk = () => !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
export function CheckoutReturn({ place }: { place: "popup" | "billing" }) {
  const counted = useRef(false);
  const enabled = useSyncExternalStore(subscribe, canAsk, () => false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    const url = new URL(window.location.href);
    planEvent({ name: "Checkout return", place, via: url.searchParams.get("via") === "back" ? "back" : "cancel" });
    url.searchParams.delete("via");
    url.searchParams.delete("checkout");
    url.searchParams.delete("unlock");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [place]);
  return (
    <div className="mb-3 rounded-lg border border-border bg-cloud p-3 text-small text-midnight">
      <p role="status">Back from Stripe. You can retry or keep tracking for free.</p>
      {enabled && !done && (
        <details className="mt-1">
          <summary className={`cursor-pointer ${appLink}`}>What stopped you? (Optional)</summary>
          {checkoutReasons.map(reason => (
            <button type="button" key={reason} className={`block min-h-11 text-left ${appLink}`} onClick={() => {
              planEvent({ name: "Checkout feedback", reason });
              setDone(true);
            }}>{reason}</button>
          ))}
        </details>
      )}
      {done && <p role="status">Thank you for the feedback.</p>}
    </div>
  );
}
