import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, Lock } from "lucide-react";
import type { LateStep } from "@/lib/late-plan";
import { CopyTextButton } from "@/components/app/CaseActions";
import { appBtnPrimary, appLink, appPanel, focusRing } from "@/lib/ui";

/** For a case past normal time: what the person can do, in order. Each step opens for the detail. */
export function LatePlan({ lead, steps }: { lead: string; steps: LateStep[] }) {
  return (
    <section aria-labelledby="late-title" className={appPanel}>
      <h3 id="late-title" className="text-small font-semibold text-midnight">
        Your case is taking longer than normal
      </h3>
      <p className="mt-2 max-w-prose text-small text-midnight">{lead}</p>
      <ol className="mt-3 flex flex-col gap-2">
        {steps.map((step, i) => (
          <li key={step.id}>
            <details className="group rounded-lg border border-border bg-white open:bg-cloud">
              <summary className={`flex min-h-10 cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 [&::-webkit-details-marker]:hidden ${focusRing}`}>
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ice text-caption font-semibold text-blue tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 text-small font-medium text-midnight">{step.title}</span>
                <ChevronDown aria-hidden className="size-4 shrink-0 text-slate transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="px-3 pb-3 pl-12">
                <p className="max-w-prose text-small text-slate">{step.body}</p>
                <ul className="mt-1 flex flex-wrap gap-x-5">
                  {step.links.map((l) => (
                    <li key={l.href}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className={appLink}>
                          {l.label}
                          <ArrowUpRight aria-hidden className="size-3.5" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ) : (
                        <Link href={l.href} className={appLink}>
                          {l.label}
                          <ArrowRight aria-hidden className="size-3.5" />
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
                {step.template && (
                  <div className="mt-2 rounded-lg border border-border bg-white p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-caption font-medium text-slate">{step.template.label}</p>
                      <CopyTextButton text={step.template.text} />
                    </div>
                    <p className="mt-2 text-small whitespace-pre-line text-midnight">{step.template.text}</p>
                  </div>
                )}
              </div>
            </details>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-caption text-slate">General information, not legal advice. None of these steps guarantees a faster decision.</p>
    </section>
  );
}

/**
 * The same fact for a case with no plan: that it is past USCIS's normal time, in plain words.
 * The steps and letters are the paid part, so only their number is here.
 */
export function LatePlanLocked({ lead, steps }: { lead: string; steps: number }) {
  return (
    <section aria-labelledby="late-title" className={appPanel}>
      <h3 id="late-title" className="text-small font-semibold text-midnight">
        Your case is taking longer than normal
      </h3>
      <p className="mt-2 max-w-prose text-small text-midnight">{lead}</p>
      <div className="mt-3 flex flex-col gap-3 rounded-lg border border-border bg-cloud p-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-small text-slate">
          <Lock aria-hidden className="mr-1 inline size-3.5 align-[-2px] text-slate" />
          {steps === 1 ? "The step that usually helps a late case" : `The ${steps} steps that usually help a late case, in order`}, with the official links and
          letters you can copy.
        </p>
        <a href="#alerts-title" className={`${appBtnPrimary} shrink-0`}>
          Unlock
        </a>
      </div>
    </section>
  );
}
