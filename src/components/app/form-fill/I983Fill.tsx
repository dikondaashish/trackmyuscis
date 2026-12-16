"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil } from "lucide-react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { checkStep, cleanI983, employerGaps, firstStudentIncomplete, I983_EDITION, I983_STEPS, i983Sheet, STUDENT_STEPS, type I983Answers, type StepId } from "@/lib/form-fill/i983";
import { appBtnPrimary, appLink, appPanel } from "@/lib/ui";
import { DeleteAnswers, FormFill, ReviewError, type FormSpec, type ReviewProps, type ShellStep } from "./FormFillShell";
import { downloadI983, I983Changed, I983Evaluations, localToday } from "./I983After";
import { I983Invite } from "./I983Invite";
import { I983Signatures, useSignatures } from "./I983Sign";
import { I983Screen } from "./I983Screens";
import { formEvent } from "@/lib/form-events";

const STEPS: ShellStep<StepId>[] = STUDENT_STEPS.map((s) => ({ id: s.id, title: s.title }));

/**
 * Form I-983, the STEM OPT training plan. The student fills in Section 1 only: SEVP says students
 * may not fill out Sections 3 to 6, so the employer completes them through their link (or by
 * hand) and the student adds their answers to the form. Once STEM OPT has started, the review leads with the
 * evaluations and "Something changed?" (phase 3). The answers sit behind the Documents passcode.
 */
export function I983Fill() {
  return <FormFill spec={SPEC} />;
}

function Review({ a, headingRef, onGo, onLocked, onDeleted, onReload, onSave }: ReviewProps<I983Answers, StepId>) {
  const rows = i983Sheet(a);
  const gaps = employerGaps(a);
  const employerStep = new Set(I983_STEPS.filter((s) => s.employer).map((s) => s.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Once STEM OPT has started, the plan is in use: evaluations and changes come first.
  const [started] = useState(() => !!a.periodFrom && a.periodFrom <= localToday());
  const signatures = useSignatures(a, onLocked);
  const after = { a, onSave, onLocked, onGo, signatures };

  async function download() {
    setError(null);
    setBusy(true);
    const result = await downloadI983("Form-I-983-filled.pdf");
    setBusy(false);
    if (result.ok) {
      formEvent({ name: "Form downloaded", form: "i-983", part: "plan" });
      return setDone(true);
    }
    if (result.locked) return onLocked();
    if (result.step) return onGo(result.step);
    setError(result.error ?? "We couldn't make your form. Please try again.");
  }

  return (
    <div className="mt-4 flex flex-col gap-5">
      {started && (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="sr-only">
            Your training plan
          </h2>
          <I983Evaluations {...after} />
          <I983Changed {...after} />
        </>
      )}
      <section className={appPanel} aria-labelledby="review-title">
        <h2 id="review-title" ref={started ? undefined : headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
          Check your answers
        </h2>
        <dl className="mt-3 divide-y divide-border">
          {rows.map((r, i) => (
            <div key={`${r.label}-${i}`} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[9rem_1fr_auto] sm:items-start">
              <dt className="text-caption text-slate">
                {r.item}
                <span className="block text-small font-medium text-midnight sm:mt-0.5">{r.label}</span>
              </dt>
              <dd className="line-clamp-4 text-small break-words whitespace-pre-line text-midnight sm:pt-[1.125rem]">
                {r.value || <span className="text-slate">{employerStep.has(r.step) ? "Your employer fills this in" : "Not answered"}</span>}
              </dd>
              <dd className="sm:pt-4">
                {!employerStep.has(r.step) && (
                  <button type="button" onClick={() => onGo(r.step)} className={appLink}>
                    <Pencil aria-hidden className="size-3" />
                    Change<span className="sr-only"> {r.label}</span>
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <I983Invite a={a} onLocked={onLocked} onReload={onReload} />

      <I983Signatures a={a} signatures={signatures} />

      <section className={appPanel} aria-labelledby="download-title">
        <h2 id="download-title" className="text-body font-semibold text-midnight">
          Download your filled form
        </h2>
        {gaps.length > 0 && <p className="mt-0.5 text-small text-slate">Your employer&apos;s sections stay blank until they fill them in, online or by hand.</p>}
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
            <FormMessage tone="success">Downloaded. Check it, then give it to your employer to sign.</FormMessage>
          </div>
        )}
      </section>

      {!started && (
        <section className={appPanel} aria-labelledby="next-title">
          <h2 id="next-title" className="text-body font-semibold text-midnight">
            Next steps
          </h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-small text-midnight">
            <li>Your employer fills in Sections 3 to 6, online with your link or by hand.</li>
            <li>You sign page 1. Your employer signs pages 2 and 4, by hand or online.</li>
            <li>Give it to your DSO. They recommend you in SEVIS and send a new I-20.</li>
            <li>
              Within 60 days, file Form I-765.{" "}
              <Link href="/dashboard/form-fill/i-765" className="font-medium text-blue underline underline-offset-2">
                Fill it in here
              </Link>
            </li>
            <li>Keep a copy. Your evaluations go on page 5.</li>
          </ol>
          <p className="mt-4 text-caption text-slate">We fill in the form. We don&apos;t give legal advice or file anything.</p>
        </section>
      )}
      {!started && <I983Evaluations {...after} />}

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
  firstIncomplete: firstStudentIncomplete,
  clean: cleanI983,
  Screen: I983Screen,
  Review,
};
