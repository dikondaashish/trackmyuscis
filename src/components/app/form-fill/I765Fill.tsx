"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, FileText, Pencil } from "lucide-react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { i765Checklist } from "@/lib/form-fill/i765-checklist";
import { checkStep, cleanI765, firstIncomplete, i765Sheet, I765_EDITION, stepsFor, type I765Answers, type StepId } from "@/lib/form-fill/i765";
import { appBtnPrimary, appBtnSecondary, appLink, appPanel } from "@/lib/ui";
import { TextQ } from "./fields";
import { DeleteAnswers, FormFill, ReviewError, saveBlob, type FormSpec, type ReviewProps } from "./FormFillShell";
import { I765Screen } from "./I765Screens";

const FILING_ADDRESSES = "https://www.uscis.gov/i-765-addresses";

/**
 * Form I-765 for OPT, STEM OPT, (c)(9) and (c)(26): one screen of questions at a time, saved as
 * the person goes, then a review and the filled official PDF. The answers sit behind the same
 * passcode lock as Documents (see FormFillShell).
 */
export function I765Fill() {
  return <FormFill spec={SPEC} />;
}

function Review({ a, headingRef, onGo, onLocked, onDeleted }: ReviewProps<I765Answers, StepId>) {
  const rows = i765Sheet(a);
  const [ssn, setSsn] = useState("");
  const [ssnError, setSsnError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function download(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSsnError(undefined);
    const digits = ssn.replace(/\D/g, "");
    if (ssn.trim() && digits.length !== 9) return setSsnError("A Social Security number has 9 digits.");
    setBusy(true);
    try {
      const res = await fetch("/api/forms/i-765/pdf", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ssn: digits }),
        cache: "no-store",
      });
      if (res.status === 423) return onLocked();
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; step?: StepId };
        if (data.step) return onGo(data.step);
        return setError(data.error ?? "We couldn't make your form. Please try again.");
      }
      saveBlob(await res.blob(), "Form-I-765-filled.pdf");
      // Forget the SSN in the page as soon as the file is made.
      setSsn("");
      setDone(true);
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function downloadSheet() {
    const text = [
      `Form I-765 (edition ${I765_EDITION}): your answers`,
      "Made with TrackMyUSCIS. Check every answer against your documents.",
      "",
      ...rows.map((r) => `${r.item}  ${r.label}: ${r.value}`),
    ].join("\n");
    saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "Form-I-765-answers.txt");
  }

  const list = i765Checklist(a);

  return (
    <div className="mt-4 flex flex-col gap-5">
      <section className={appPanel} aria-labelledby="review-title">
        <h2 id="review-title" ref={headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
          Check your answers
        </h2>
        <p className="mt-0.5 text-small text-slate">Each answer is shown next to the item it fills on the form.</p>
        <dl className="mt-3 divide-y divide-border">
          {rows.map((r, i) => (
            <div key={`${r.item}-${i}`} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[9rem_1fr_auto] sm:items-start">
              <dt className="text-caption text-slate">
                {r.item}
                <span className="block text-small font-medium text-midnight sm:mt-0.5">{r.label}</span>
              </dt>
              <dd className="text-small break-words text-midnight sm:pt-[1.125rem]">{r.value || <span className="text-slate">Not answered</span>}</dd>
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

      <form onSubmit={download} noValidate className={appPanel} aria-labelledby="download-title">
        <h2 id="download-title" className="text-body font-semibold text-midnight">
          Download your filled form
        </h2>
        <p className="mt-0.5 text-small text-slate">The official 7-page Form I-765, edition {I765_EDITION}, with your answers typed in.</p>
        <div className="mt-4 sm:max-w-xs">
          <TextQ
            id="ssn"
            label="Social Security number (if you have one)"
            hint="Goes into item 13 of this file only. We never save it."
            value={ssn}
            onChange={setSsn}
            error={ssnError}
            inputMode="numeric"
            maxLength={11}
            placeholder="123-45-6789"
          />
        </div>
        <ReviewError message={error} />
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button type="submit" disabled={busy} className={appBtnPrimary}>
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
          <button type="button" onClick={downloadSheet} className={appBtnSecondary}>
            <FileText aria-hidden className="size-4" />
            Download answers sheet
          </button>
        </div>
        <p className="mt-2 text-caption text-slate">Filing online? The answers sheet lists every answer by form item, to copy in as you go.</p>
        {done && (
          <div className="mt-4">
            <FormMessage tone="success">Your form is downloaded. Open it and check every page before you sign.</FormMessage>
          </div>
        )}
      </form>

      <section className={appPanel} aria-labelledby="next-title">
        <h2 id="next-title" className="text-body font-semibold text-midnight">
          Before you file
        </h2>
        <ol className="mt-3 flex flex-col gap-3 text-small text-midnight">
          <li>
            <strong className="font-semibold">Print all 7 pages,</strong> even the ones that don&apos;t apply to you. USCIS asks for every page.
          </li>
          <li>
            <strong className="font-semibold">Sign and date Part 3</strong> (item 7.a and 7.b, page 4) by hand in black ink. USCIS doesn&apos;t accept a typed
            signature.
          </li>
          <li>
            <strong className="font-semibold">Pay the fee:</strong> {list.fee}
          </li>
          <li>
            <strong className="font-semibold">Add your documents.</strong>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate">
              {list.documents.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            {list.note && <p className="mt-1.5 text-slate">{list.note}</p>}
          </li>
          {list.deadline && (
            <li>
              <strong className="font-semibold">File in time.</strong> {list.deadline}
            </li>
          )}
          <li>
            <strong className="font-semibold">Mail it to the right address.</strong> USCIS lists them by category on its{" "}
            <a href={FILING_ADDRESSES} target="_blank" rel="noopener noreferrer" className="font-medium text-blue underline underline-offset-2">
              filing addresses page
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            . They changed on December 1, 2026, so check it on the day you mail.
          </li>
        </ol>
        <p className="mt-4 text-caption text-slate">
          We fill in the form from your answers. We don&apos;t give legal advice and we don&apos;t file anything for you. When your receipt notice
          arrives, <Link href="/dashboard" className="font-medium text-blue underline underline-offset-2">add the case</Link> to track it.
        </p>
      </section>

      <DeleteAnswers api="/api/forms/i-765" form="I-765" onLocked={onLocked} onDeleted={onDeleted} onError={setError} />
    </div>
  );
}

const SPEC: FormSpec<I765Answers, StepId> = {
  api: "/api/forms/i-765",
  form: "I-765",
  edition: I765_EDITION,
  firstStep: "category",
  steps: stepsFor,
  check: checkStep,
  firstIncomplete,
  clean: cleanI765,
  Screen: I765Screen,
  Review,
};
