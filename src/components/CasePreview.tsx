import { StatusBadge } from "@/components/ui/StatusBadge";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";
import { card, reveal, rowPad } from "@/lib/ui";

/** What a saved case's page answers, with made-up values. `plan` rows need a paid plan. */
const ROWS: { label: string; value: string; plan: boolean }[] = [
  { label: "USCIS's estimate", value: "Usually decided within 3 months of the day USCIS received it", plan: false },
  { label: "Is it late?", value: "No. It is inside USCIS's normal time", plan: false },
  { label: "Email when the status changes", value: "Sent as soon as we see a change", plan: true },
  { label: "Our estimate, from real cases", value: "Half of cases like this were approved within 7 weeks", plan: true },
  { label: "If it runs late", value: "The steps that usually help, in order, with letters to copy", plan: true },
];

const pill = "shrink-0 rounded-full px-2.5 py-0.5 text-caption font-medium";

/**
 * The homepage's picture of a saved case: one example case and what its page tells you, each
 * line marked free or plan. The values are made up and the card says so (honest UI).
 */
export function CasePreview() {
  const rows = ROWS.filter((r) => PAID_PLANS_LIVE || !r.plan);
  return (
    <div className={`${card} ${reveal} overflow-hidden`}>
      <div className={`flex items-start justify-between gap-4 ${rowPad} pt-5 pb-4`}>
        <div className="min-w-0">
          <p className="text-title text-midnight">Work permit</p>
          <p className="mt-0.5 text-small text-slate tabular-nums">Form I-765 · IOE0912345678</p>
        </div>
        <span className={`${pill} border border-border bg-cloud text-slate`}>Example</span>
      </div>
      <div className={`border-t border-border bg-cloud ${rowPad} py-4`}>
        <StatusBadge tone="info">Case Was Received</StatusBadge>
        <p className="mt-2 text-body text-midnight">USCIS has the application and has started working on it.</p>
      </div>
      <dl className="divide-y divide-border border-t border-border">
        {rows.map((row) => (
          <div key={row.label} className={`flex items-start justify-between gap-4 ${rowPad} py-4`}>
            <div className="min-w-0">
              <dt className="text-small font-semibold text-midnight">{row.label}</dt>
              <dd className="mt-0.5 text-body text-slate">{row.value}</dd>
            </div>
            {PAID_PLANS_LIVE && (
              <span className={`${pill} ${row.plan ? "bg-ice text-blue" : "bg-teal/10 text-teal"}`}>{row.plan ? "Plan" : "Free"}</span>
            )}
          </div>
        ))}
      </dl>
      <p className={`border-t border-border bg-cloud ${rowPad} py-3 text-small text-slate`}>
        An example with made-up numbers. Your case&apos;s page shows your own.
      </p>
    </div>
  );
}
