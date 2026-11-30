import { Gift } from "lucide-react";
import { planPrice } from "@/lib/billing/plans";
import { welcomeEnds, welcomePrice } from "@/lib/billing/welcome";

/** Tells a new account the Case Pass price shown is their own welcome price, and until when. */
export function WelcomePriceNote({ until }: { until: string }) {
  return (
    <p className="mt-3 flex items-start gap-2 rounded-lg bg-ice p-3 text-small text-midnight">
      <Gift aria-hidden className="mt-0.5 size-4 shrink-0 text-blue" />
      <span>
        <span className="font-semibold">Your welcome price:</span> Case Pass for {welcomePrice} instead of {planPrice("pass")}, just for you
        until {welcomeEnds(until)}. It&apos;s applied for you at checkout.
      </span>
    </p>
  );
}
