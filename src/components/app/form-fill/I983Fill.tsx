"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil } from "lucide-react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { checkStep, cleanI983, employerGaps, firstIncomplete, I983_EDITION, I983_STEPS, i983Sheet, type I983Answers, type StepId } from "@/lib/form-fill/i983";
import { appBtnPrimary, appLink, appPanel } from "@/lib/ui";
import { DeleteAnswers, FormFill, ReviewError, saveBlob, type FormSpec, type ReviewProps, type ShellStep } from "./FormFillShell";
import { I983Invite } from "./I983Invite";
import { I983Screen } from "./I983Screens";

const EMPLOYER_NOTE = "Fill in what you know. Leave the rest empty: your employer completes it on the form before signing.";
const STEPS: ShellStep<StepId>[] = I983_STEPS.map((s) => ({ id: s.id, title: s.title, note: s.employer ? EMPLOYER_NOTE : undefined }));

/**
 * Form I-983, the STEM OPT training plan. The student fills in Section 1 and drafts the
 * employer's parts (Phase 1 of docs/i983-plan.md), then downloads the official form for the
 * employer to check, complete and sign. The answers sit behind the Documents passcode.
 */
export function I983Fill() {
  return <FormFill spec={SPEC} />;
}

function Review({ a, headingRef, onGo, onLocked, onDeleted, onReload }: ReviewProps<I983Answers, StepId>) {
  const rows = i983Sheet(a);
  const gaps = employerGaps(a);
  const employerStep = new Set(I983_STEPS.filter((s) => s.employer).map((s) => s.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function download() {
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/forms/i-983/pdf", { method: "POST", cache: "no-store" });
      if (res.status === 423) return onLocked();
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; step?: StepId };
        if (data.step) return onGo(data.step);
        return setError(data.error ?? "We couldn't make your form. Please try again.");
      }
      saveBlob(await res.blob(), "Form-I-983-filled.pdf");
      setDone(true);
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-5">
      <section className={appPanel} aria-labelledby="review-title">
        <h2 id="review-title" ref={headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
          Check your answers
        </h2>
        <p className="mt-0.5 text-small text-slate">Each answer is shown next to the section it fills on the form.</p>
        <dl className="mt-3 divide-y divide-border">
          {rows.map((r, i) => (
            <div key={`${r.label}-${i}`} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[9rem_1fr_auto] sm:items-start">
              <dt className="text-caption text-slate">
                {r.item}
                <span className="block text-small font-medium text-midnight sm:mt-0.5">{r.label}</span>
              </dt>
              <dd className="line-clamp-4 text-small break-words whitespace-pre-line text-midnight sm:pt-[1.125rem]">
                {r.value || <span className="text-slate">{employerStep.has(r.step) ? "Left for your employer" : "Not answered"}</span>}
              </dd>
              <dd className="sm:pt-4">
                <button type="button" onClick={() => onGo(r.step)} className={appLink}>
                  <Pencil aria-hidden className="size-3" />
                  Change<span className="sr-only"> {r.label}</span>
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <I983Invite a={a} onLocked={onLocked} onReload={onReload} />

      <section className={appPanel} aria-labelledby="download-title">
        <h2 id="download-title" className="text-body font-semibold text-midnight">
          Download your filled form
        </h2>
        <p className="mt-0.5 text-small text-slate">
          The official 5-page Form I-983, edition {I983_EDITION}, with your answers typed in. Long training plan answers continue on attached pages.
        </p>
        {gaps.length > 0 && (
          <p className="mt-3 rounded-lg bg-ice px-3 py-2.5 text-small text-midnight">
            Some of your employer&apos;s answers are empty. Invite your employer above to complete them online, or download now: empty answers stay
            blank on the form for your employer to complete before signing.
          </p>
        )}
        <ReviewError message={error} />
        <div className="mt-5">
          <button type="button" onClick={() => void download()} disabled={busy} className={appBtnPrimary}>
            {busy ? (
              <>
                <Spinner />
                Making your form…
              </>
            ) : (
              <>
                <Download aria-hidden className="size-4" />
                Download filled form
              </>
            )}
          </button>
        </div>
        {done && (
          <div className="mt-4">
            <FormMessage tone="success">Your form is downloaded. Read every page, then give it to your employer to check and sign.</FormMessage>
          </div>
        )}
      </section>

      <section className={appPanel} aria-labelledby="next-title">
        <h2 id="next-title" className="text-body font-semibold text-midnight">
          Before you hand it in
        </h2>
        <ol className="mt-3 flex flex-col gap-3 text-small text-midnight">
          <li>
            <strong className="font-semibold">Go over it with your employer.</strong> They check every section, complete anything left blank and agree on
            the training plan in Section 5 with you.
          </li>
          <li>
            <strong className="font-semibold">Sign it.</strong> You sign and date Section 2 on page 1. Someone who can sign for your employer signs and dates
            Section 4 on page 2 and Section 6 on page 4. Ask your DSO whether your school accepts electronic signatures; if not, sign in ink.
          </li>
          <li>
            <strong className="font-semibold">Give it to your DSO</strong> the way your school asks. Your DSO recommends your STEM OPT in SEVIS and gives you a
            new I-20.
          </li>
          <li>
            <strong className="font-semibold">Then file Form I-765</strong> for the STEM OPT extension, within 60 days of your DSO&apos;s recommendation and
            before your current OPT ends.{" "}
            <Link href="/dashboard/form-fill/i-765" className="font-medium text-blue underline underline-offset-2">
              Fill in Form I-765
            </Link>
            .
          </li>
          <li>
            <strong className="font-semibold">Keep a copy.</strong> Your first self-evaluation is due within 12 months of your STEM OPT start date, on page 5 of
            this form, and you send your DSO an updated plan if anything important about the job changes.
          </li>
        </ol>
        <p className="mt-4 text-caption text-slate">We fill in the form from your answers. We don&apos;t give legal advice and we don&apos;t file anything for you.</p>
      </section>

      <DeleteAnswers api="/api/forms/i-983" form="I-983" onLocked={onLocked} onDeleted={onDeleted} onError={setError} />
    </div>
  );
}

const SPEC: FormSpec<I983Answers, StepId> = {
  api: "/api/forms/i-983",
  form: "I-983",
  edition: I983_EDITION,
  firstStep: "student",
  steps: () => STEPS,
  check: checkStep,
  firstIncomplete,
  clean: cleanI983,
  Screen: I983Screen,
  Review,
};
