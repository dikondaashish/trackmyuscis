"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import type { Problems } from "@/lib/form-fill/common";
import {
  checkEvaluation,
  EVAL_FITS,
  EVAL_KEYS,
  EVAL_KINDS,
  EVAL_TITLES,
  evalDue,
  evalRange,
  LIMITS,
  newEmployerPlan,
  type EvalKind,
  type I983Answers,
  type StepId,
  reportDates,
} from "@/lib/form-fill/i983";
import { appBtnPrimary, appBtnSecondary, appLink, appPanel } from "@/lib/ui";
import { saveBlob, type ReviewProps } from "./FormFillShell";
import { TextAreaQ, TextQ } from "./fields";
import { EvalEmployer, NEW_EMPLOYER_LINK, useEvalShares } from "./I983Invite";
import { EvalSign, type Signatures } from "./I983Sign";
import { formEvent } from "@/lib/form-events";

/**
 * What a student does with their I-983 once STEM OPT is under way (docs/i983-plan.md, phase 3):
 * the 12-month and final evaluations on page 5, reminder emails, and a new plan when something
 * changes. Shown on the review.
 */

type Props = Pick<ReviewProps<I983Answers, StepId>, "a" | "onSave" | "onLocked" | "onGo"> & { signatures: Signatures };

const shortDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");

/** Today on this device, as YYYY-MM-DD. */
export const localToday = () => new Date().toLocaleDateString("en-CA");

/** Downloads the filled form from the saved answers. */
export async function downloadI983(name: string): Promise<{ ok: true } | { ok: false; locked?: boolean; step?: StepId; error?: string }> {
  try {
    const res = await fetch("/api/forms/i-983/pdf", { method: "POST", cache: "no-store" });
    if (res.status === 423) return { ok: false, locked: true };
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string; step?: StepId };
      return { ok: false, step: data.step, error: data.error ?? "We couldn't make your form. Please try again." };
    }
    saveBlob(await res.blob(), name);
    return { ok: true };
  } catch {
    return { ok: false, error: "Check your connection and try again." };
  }
}

const EXAMPLE =
  "I met my first goal: I built two data pipelines, each reviewed by a senior engineer. I finished the cloud course and now run our weekly releases. My manager and I check my progress every quarter. Next, I'll lead a small project.";

export function I983Evaluations({ a, onSave, onLocked, onGo, signatures }: Props) {
  const [open, setOpen] = useState<EvalKind | null>(null);
  const [done, setDone] = useState<EvalKind | null>(null);
  const [reminders, setReminders] = useState<{ on: boolean; available: boolean } | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const shares = useEvalShares(a, onLocked);
  const reports = reportDates(a.periodFrom, a.periodTo);

  useEffect(() => {
    // Loads whether reminders are on, once, when the review opens.
    let live = true;
    void api<{ on: boolean; available: boolean }>("/api/forms/i-983/reminders").then((res) => {
      if (live && res.ok) setReminders(res.data);
    });
    return () => {
      live = false;
    };
  }, []);

  async function toggle(on: boolean) {
    setReminderError(null);
    setReminders((r) => (r ? { ...r, on } : r));
    const res = await api<{ on: boolean }>("/api/forms/i-983/reminders", { method: "PUT", body: { on } });
    if (res.status === 423) return onLocked();
    if (!res.ok) {
      setReminders((r) => (r ? { ...r, on: !on } : r));
      setReminderError(res.data.error ?? "We couldn't change your reminders. Please try again.");
    } else if (on) formEvent({ name: "Reminders turned on", form: "i-983" });
  }

  return (
    <section className={appPanel} aria-labelledby="eval-title">
      <h2 id="eval-title" className="text-body font-semibold text-midnight">
        Evaluations and reports
      </h2>
      <p className="mt-0.5 text-small text-slate">Due to your DSO within 10 days after each period ends.</p>

      <ul className="mt-3 divide-y divide-border">
        {EVAL_KINDS.map((kind) => {
          const range = evalRange(a, kind);
          const written = !!a[EVAL_KEYS[kind].text].trim();
          return (
            <li key={kind} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-small font-medium text-midnight">
                    {EVAL_TITLES[kind]}
                    {written && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal/10 px-2 text-caption font-medium text-teal">
                        <Check aria-hidden className="size-3" strokeWidth={3} />
                        Written
                      </span>
                    )}
                  </p>
                  {range.to && (
                    <p className="text-caption text-slate tabular-nums">
                      {shortDate(range.from)} to {shortDate(range.to)} · Due {shortDate(evalDue(range.to))}
                    </p>
                  )}
                  {written && <EvalSign a={a} part={kind} signatures={signatures} />}
                  {written && <EvalEmployer a={a} kind={kind} signatures={signatures} shares={shares} onLocked={onLocked} />}
                </div>
                {open !== kind && (
                  <button
                    type="button"
                    onClick={() => {
                      setDone(null);
                      setOpen(kind);
                    }}
                    className={appBtnSecondary}
                  >
                    {written ? "Edit" : "Write it"}
                  </button>
                )}
              </div>
              {open === kind && (
                <EvalEditor
                  kind={kind}
                  a={a}
                  onSave={onSave}
                  onLocked={onLocked}
                  onGo={onGo}
                  signatures={signatures}
                  onClose={(downloaded) => {
                    setOpen(null);
                    if (downloaded) setDone(kind);
                  }}
                />
              )}
              {done === kind && (
                <div className="mt-3">
                  <FormMessage tone="success">Downloaded. You and your employer sign page 5, by hand or online, then give it to your DSO.</FormMessage>
                </div>
              )}
            </li>
          );
        })}
        {reports.length > 0 && (
          <li className="py-3">
            <p className="text-small font-medium text-midnight">6-month reports</p>
            <p className="text-caption text-slate">Confirm your name, address, employer and job status with your DSO.</p>
            <p className="text-caption text-slate tabular-nums">Due {reports.map((r) => shortDate(r.date)).join(" · ")}</p>
          </li>
        )}
      </ul>

      {reminders?.available && (
        <label className="mt-2 flex min-h-10 cursor-pointer items-center gap-2.5 border-t border-border pt-3 text-small text-midnight">
          <input type="checkbox" checked={reminders.on} onChange={(e) => void toggle(e.target.checked)} className="size-4 shrink-0 cursor-pointer accent-blue" />
          Email me a week before each one is due
        </label>
      )}
      {reminderError && (
        <div className="mt-2">
          <FormMessage tone="error">{reminderError}</FormMessage>
        </div>
      )}
    </section>
  );
}

function EvalEditor({ kind, a, onSave, onLocked, onGo, onClose }: Props & { kind: EvalKind; onClose: (downloaded: boolean) => void }) {
  const k = EVAL_KEYS[kind];
  const start = evalRange(a, kind);
  const [from, setFrom] = useState(start.from);
  const [to, setTo] = useState(start.to);
  const [text, setText] = useState(a[k.text]);
  const [problems, setProblems] = useState<Problems>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const length = text.trim().length;

  async function saveAndDownload(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const next = { ...a, [k.from]: from, [k.to]: to, [k.text]: text };
    const p = checkEvaluation(kind, next);
    setProblems(p);
    if (Object.keys(p).length) {
      requestAnimationFrame(() => document.getElementById(Object.keys(p)[0])?.focus());
      return;
    }
    setBusy(true);
    if (!(await onSave(next))) {
      setBusy(false);
      return setError("We couldn't save your evaluation. Please try again.");
    }
    const result = await downloadI983(kind === "mid" ? "Form-I-983-12-month-evaluation.pdf" : "Form-I-983-final-evaluation.pdf");
    setBusy(false);
    if (result.ok) {
      formEvent({ name: "Form downloaded", form: "i-983", part: kind });
      return onClose(true);
    }
    if (result.locked) return onLocked();
    if (result.step) return onGo(result.step);
    setError(result.error ?? "We couldn't make your form. Please try again.");
  }

  return (
    <form onSubmit={saveAndDownload} noValidate className="swap mt-3 flex flex-col gap-4 rounded-lg border border-border bg-cloud p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextQ id={k.from} type="date" label="First day it covers" value={from} onChange={setFrom} error={problems[k.from]} />
        <TextQ id={k.to} type="date" label="Last day it covers" hint={kind === "final" ? "Leaving your job? Your last day there." : undefined} value={to} onChange={setTo} error={problems[k.to]} />
      </div>
      <TextAreaQ
        id={k.text}
        label="How is your training going?"
        hint="Your progress on each goal in your plan."
        value={text}
        onChange={(v) => setText(v.slice(0, LIMITS.evaluation))}
        error={problems[k.text]}
        rows={8}
      />
      <div className="-mt-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <details className="min-w-0">
          <summary className="min-h-8 cursor-pointer text-small font-medium text-blue">See an example</summary>
          <p className="mt-1 max-w-xl text-small text-slate">{EXAMPLE}</p>
        </details>
        <p className={`pt-1.5 text-caption tabular-nums ${length > EVAL_FITS ? "text-amber" : "text-slate"}`}>
          {length > EVAL_FITS ? "The rest goes on an extra page · " : ""}
          {length.toLocaleString("en-US")} / {EVAL_FITS.toLocaleString("en-US")}
        </p>
      </div>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
        <button type="submit" disabled={busy} className={appBtnPrimary}>
          {busy ? (
            <>
              <Spinner />
              Making your form…
            </>
          ) : (
            "Save and download"
          )}
        </button>
        <button type="button" onClick={() => onClose(false)} disabled={busy} className={`${appLink} justify-center text-slate`}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** "Something changed?": update this plan, or start one for a new employer. */
export function I983Changed({ a, onSave, onLocked }: Props) {
  const [confirm, setConfirm] = useState(false);

  /** The employer's sections are theirs to change: open "Your employer's part" to send a new link. */
  function askEmployer() {
    window.dispatchEvent(new Event(NEW_EMPLOYER_LINK));
  }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startNew() {
    setBusy(true);
    setError(null);
    // The old employer's link stops working: their answers are for the old plan.
    const res = await api("/api/forms/i-983/share", { method: "DELETE" });
    if (res.status === 423) {
      setBusy(false);
      return onLocked();
    }
    // Signatures were for the old plan.
    await api("/api/forms/i-983/sign", { method: "DELETE", body: { all: true } });
    const ok = await onSave(newEmployerPlan(a), "review");
    setBusy(false);
    if (!ok) return setError("We couldn't start a new plan. Please try again.");
    setConfirm(false);
  }

  return (
    <section className={appPanel} aria-labelledby="changed-title">
      <h2 id="changed-title" className="text-body font-semibold text-midnight">
        Something changed?
      </h2>
      <p className="mt-0.5 text-small text-slate">Your DSO needs a new signed form soon after.</p>
      <ul className="mt-3 divide-y divide-border">
        <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="min-w-0">
            <p className="text-small font-medium text-midnight">Same job, new details</p>
            <p className="text-caption text-slate">New EIN, lower pay, fewer hours or new goals. Your employer updates their part.</p>
          </div>
          <button type="button" onClick={askEmployer} className={appBtnSecondary}>
            Ask my employer
          </button>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="min-w-0">
            <p className="text-small font-medium text-midnight">New employer</p>
            <p className="text-caption text-slate">Write your final evaluation first.</p>
          </div>
          <button type="button" onClick={() => setConfirm(true)} className={appBtnSecondary}>
            Start a new plan
          </button>
        </li>
      </ul>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Start a plan for your new job?" description="This clears your old job, training plan and evaluations. Download your current form first. Then invite your new employer.">
        {error && (
          <div className="mb-4">
            <FormMessage tone="error">{error}</FormMessage>
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConfirm(false)} className={appBtnSecondary}>
            Keep this plan
          </button>
          <button type="button" onClick={() => void startNew()} disabled={busy} className={appBtnPrimary}>
            {busy && <Spinner />}
            Start new plan
          </button>
        </div>
      </Dialog>
    </section>
  );
}
