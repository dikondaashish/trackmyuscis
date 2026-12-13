"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Download, FileText, Lock, Pencil } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { SetupForm, UnlockScreen } from "@/components/app/documents/PasscodeScreens";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { FORM_FACTS } from "@/lib/form-facts";
import {
  checkStep,
  firstIncomplete,
  i765Sheet,
  I765_EDITION,
  stepsFor,
  type I765Answers,
  type Problems,
  type StepId,
} from "@/lib/form-fill/i765";
import { appBtnDanger, appBtnPrimary, appBtnSecondary, appCard, appLink, appPanel, focusRing } from "@/lib/ui";
import { TextQ } from "./fields";
import { I765Screen, type SetAnswer } from "./I765Screens";

type Vault = { hasPasscode: boolean; unlocked: boolean; lockedUntil: string | null; lockoutMinutes: number };
type Draft = { answers: I765Answers; savedAt: string | null; edition: string; currentEdition: string; prefilledFrom: string[] };
type View = "loading" | "error" | "setup" | "locked" | "open";
type Place = StepId | "review";

const FILING_ADDRESSES = "https://www.uscis.gov/i-765-addresses";
const FACTS = FORM_FACTS["i-765"];

/** Sets a value deep inside the answers by a dotted path, copying only what changes. */
function setIn<T>(obj: T, path: string[], value: unknown): T {
  const [head, ...rest] = path;
  const copy = (Array.isArray(obj) ? [...obj] : { ...obj }) as Record<string, unknown>;
  copy[head] = rest.length ? setIn(copy[head], rest, value) : value;
  return copy as T;
}

/**
 * Form I-765 for OPT and STEM OPT: one screen of questions at a time, saved as the person goes,
 * then a review and the filled official PDF. The answers sit behind the same passcode lock as
 * Documents.
 */
export function I765Fill() {
  const [view, setView] = useState<View>("loading");
  const [vault, setVault] = useState<Vault | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // Bumped on every load, so the questions start fresh after the answers are deleted.
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    const lock = await api<Vault>("/api/documents/vault");
    if (!lock.ok) return setView("error");
    setVault(lock.data);
    if (!lock.data.hasPasscode) return setView("setup");
    if (!lock.data.unlocked) return setView("locked");
    const res = await api<Draft>("/api/forms/i-765");
    if (res.status === 423) return setView("locked");
    if (!res.ok) return setView("error");
    setDraft(res.data);
    setVersion((v) => v + 1);
    setView("open");
  }, []);

  useEffect(() => {
    // Runs once on mount: the lock state and the answers come from the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return (
    <>
      {view === "loading" && (
        <div className="mt-5 flex flex-col gap-3" aria-hidden>
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-72 w-full" />
        </div>
      )}
      {view === "error" && (
        <div className={`${appCard} mt-5 p-5 text-center`}>
          <p className="text-small text-slate">We couldn&apos;t open your answers.</p>
          <button type="button" onClick={() => void load()} className={`${appLink} mx-auto mt-1`}>
            Try again
          </button>
        </div>
      )}
      {view === "setup" && <SetupGate onDone={() => void load()} />}
      {view === "locked" && (
        <UnlockScreen
          lockedUntil={vault?.lockedUntil ?? null}
          lockoutMinutes={vault?.lockoutMinutes ?? 5}
          onDone={() => void load()}
          title="Your answers are locked"
          description="Enter your Documents passcode to open your saved answers."
        />
      )}
      {view === "open" && draft && <Flow key={version} draft={draft} onLocked={() => setView("locked")} onDeleted={() => void load()} />}
    </>
  );
}

/** First time: the answers need the Documents passcode, so set one up here. */
function SetupGate({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <section className={`${appCard} enter mx-auto mt-6 max-w-md px-5 py-8 text-center sm:px-8`}>
      <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-ice text-blue">
        <Lock aria-hidden className="size-5" />
      </span>
      <h2 className="mt-4 text-body font-semibold text-midnight">Set a passcode first</h2>
      <p className="mt-1 text-small text-slate">
        Your answers include your passport and immigration numbers, so we keep them behind the same 6-digit passcode as your Documents.
      </p>
      <button type="button" onClick={() => setOpen(true)} className={`${appBtnPrimary} mt-5`}>
        Set a passcode
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Set a passcode" description="You'll enter it to open your saved answers and your Documents.">
        <SetupForm onDone={onDone} onCancel={() => setOpen(false)} />
      </Dialog>
    </section>
  );
}

function startPlace(d: Draft): Place {
  if (!d.savedAt) return "category";
  return firstIncomplete(d.answers) ?? "review";
}

function Flow({ draft, onLocked, onDeleted }: { draft: Draft; onLocked: () => void; onDeleted: () => void }) {
  const [a, setA] = useState<I765Answers>(draft.answers);
  const [place, setPlace] = useState<Place>(() => startPlace(draft));
  const [problems, setProblems] = useState<Problems>({});
  const [savedAt, setSavedAt] = useState<string | null>(draft.savedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const steps = useMemo(() => stepsFor(a), [a]);
  const index = place === "review" ? steps.length : Math.max(0, steps.findIndex((s) => s.id === place));
  const step = place === "review" ? null : steps[index];

  // Move focus to the new screen's heading, so screen readers and keyboards start at the top.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ block: "nearest" });
  }, [place]);

  const set: SetAnswer = (path, value) => {
    setA((prev) => setIn(prev, path.split("."), value));
    setProblems((prev) => {
      if (!Object.keys(prev).some((k) => k === path || k.startsWith(`${path}.`))) return prev;
      return Object.fromEntries(Object.entries(prev).filter(([k]) => k !== path && !k.startsWith(`${path}.`)));
    });
  };

  async function save(next: I765Answers) {
    setSaving(true);
    setError(null);
    const res = await api<{ savedAt?: string }>("/api/forms/i-765", { method: "PUT", body: { answers: next } });
    setSaving(false);
    if (res.status === 423) {
      onLocked();
      return false;
    }
    if (!res.ok) {
      setError(res.data.error ?? "We couldn't save your answers. Please try again.");
      return false;
    }
    setSavedAt(res.data.savedAt ?? new Date().toISOString());
    return true;
  }

  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (!step) return;
    const p = checkStep(step.id, a);
    if (Object.keys(p).length) {
      setProblems(p);
      const first = Object.keys(p)[0];
      requestAnimationFrame(() => {
        const el = document.getElementById(first) ?? document.querySelector<HTMLElement>(`[name="${first}"]`);
        el?.focus();
      });
      return;
    }
    if (!(await save(a))) return;
    // Recompute: this screen's answer can add or remove the next one.
    const after = stepsFor(a);
    const at = after.findIndex((s) => s.id === step.id);
    setPlace(after[at + 1]?.id ?? "review");
  }

  async function back() {
    setProblems({});
    await save(a);
    setPlace(index > 0 ? steps[index - 1].id : steps[0].id);
  }

  const go = (to: Place) => {
    setProblems({});
    setPlace(to);
  };

  const oldEdition = draft.savedAt && draft.edition !== draft.currentEdition;

  return (
    <div className="mt-5 grid gap-6 lg:grid-cols-[13rem_1fr]">
      <StepList steps={steps} index={index} a={a} onGo={go} review={place === "review"} />

      <div className="min-w-0">
        <p className="text-caption text-slate tabular-nums" aria-live="polite">
          {place === "review" ? "Check and download" : `Screen ${index + 1} of ${steps.length}`}
          {savedAt && <> · {saving ? "Saving…" : "Saved"}</>}
        </p>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-border" aria-hidden>
          <div className="h-full rounded-full bg-teal transition-[width] duration-300" style={{ width: `${Math.round((index / steps.length) * 100)}%` }} />
        </div>

        {oldEdition && (
          <p className="mt-4 rounded-lg bg-amber/10 px-3 py-2.5 text-small text-amber">
            You answered these for an older edition of the form. USCIS now uses the {I765_EDITION} edition, so please check every answer again.
          </p>
        )}
        {draft.prefilledFrom.length > 0 && !savedAt && place === "category" && (
          <p className="mt-4 rounded-lg bg-ice px-3 py-2.5 text-small text-midnight">
            We filled in some answers from {listWords(draft.prefilledFrom)}. Please check each one as you go.
          </p>
        )}

        {step ? (
          <form onSubmit={next} noValidate className={`${appPanel} mt-4`}>
            <h2 ref={headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
              {step.title}
            </h2>
            <div key={step.id} className="swap mt-4 flex flex-col gap-4">
              <I765Screen step={step.id} a={a} p={problems} set={set} />
            </div>
            {Object.keys(problems).length > 0 && (
              <div className="mt-4">
                <FormMessage tone="error">Please fix the answers marked in red.</FormMessage>
              </div>
            )}
            {error && (
              <div className="mt-4">
                <FormMessage tone="error">{error}</FormMessage>
              </div>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
              {index > 0 ? (
                <button type="button" onClick={() => void back()} disabled={saving} className={appBtnSecondary}>
                  Back
                </button>
              ) : (
                <span />
              )}
              <button type="submit" disabled={saving} className={appBtnPrimary}>
                {saving ? (
                  <>
                    <Spinner />
                    Saving…
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </form>
        ) : (
          <Review a={a} headingRef={headingRef} onGo={go} onLocked={onLocked} onDeleted={onDeleted} />
        )}
      </div>
    </div>
  );
}

function listWords(items: string[]) {
  if (items.length < 2) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The screens, on the left from 1024px: done ones get a tick and can be opened again. */
function StepList({
  steps,
  index,
  a,
  onGo,
  review,
}: {
  steps: ReturnType<typeof stepsFor>;
  index: number;
  a: I765Answers;
  onGo: (to: Place) => void;
  review: boolean;
}) {
  const complete = firstIncomplete(a) === null;
  return (
    <nav aria-label="Form screens" className="hidden lg:block">
      <ol className="sticky top-6 flex flex-col gap-0.5">
        {steps.map((s, i) => {
          const done = Object.keys(checkStep(s.id, a)).length === 0 && i < index;
          const current = !review && i === index;
          const reachable = i <= index || done;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onGo(s.id)}
                aria-current={current ? "step" : undefined}
                className={`flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-small transition-colors duration-200 disabled:cursor-default ${focusRing} ${
                  current ? "bg-white font-medium text-midnight shadow-[0_0_0_1px_var(--color-border)]" : reachable ? "text-slate hover:bg-white hover:text-midnight" : "text-slate/60"
                }`}
              >
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${done ? "border-teal bg-teal text-white" : current ? "border-blue" : "border-border"}`}
                >
                  {done && <Check aria-hidden className="size-2.5" strokeWidth={3} />}
                </span>
                <span className="truncate">{s.title}</span>
                {done && <span className="sr-only">(done)</span>}
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            disabled={!complete}
            onClick={() => onGo("review")}
            aria-current={review ? "step" : undefined}
            className={`flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-small transition-colors duration-200 disabled:cursor-default ${focusRing} ${
              review ? "bg-white font-medium text-midnight shadow-[0_0_0_1px_var(--color-border)]" : complete ? "text-slate hover:bg-white hover:text-midnight" : "text-slate/60"
            }`}
          >
            <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-border" />
            Check and download
          </button>
        </li>
      </ol>
    </nav>
  );
}

function Review({
  a,
  headingRef,
  onGo,
  onLocked,
  onDeleted,
}: {
  a: I765Answers;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onGo: (to: Place) => void;
  onLocked: () => void;
  onDeleted: () => void;
}) {
  const rows = i765Sheet(a);
  const [ssn, setSsn] = useState("");
  const [ssnError, setSsnError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "Form-I-765-filled.pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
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
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "Form-I-765-answers.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function remove() {
    const res = await api("/api/forms/i-765", { method: "DELETE" });
    if (res.status === 423) return onLocked();
    if (!res.ok) return setError(res.data.error ?? "We couldn't delete your answers.");
    setConfirmDelete(false);
    onDeleted();
  }

  const fees = FACTS.fees.filter((f) => /paper|online/i.test(f.label) && !/I-485/.test(f.label));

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
        {error && (
          <div className="mt-4">
            <FormMessage tone="error">{error}</FormMessage>
          </div>
        )}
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
        <p className="mt-2 text-caption text-slate">Filing online instead? The answers sheet lists every answer by form item, to copy in as you go.</p>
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
            <strong className="font-semibold">Pay the fee:</strong> {fees.map((f) => `${f.amount} ${f.label.toLowerCase()}`).join(", ")}. Check it on
            USCIS&apos;s Fee Schedule before you pay.
          </li>
          <li>
            <strong className="font-semibold">Add your documents.</strong>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate">
              {FACTS.documents?.items.map((d) => <li key={d}>{d}</li>)}
              {a.category === "c3b" && <li>Evidence of any CPT or OPT you had before, and the academic level of each</li>}
              {a.category === "c3c" && (
                <>
                  <li>Evidence that your degree is on the STEM Designated Degree Program List</li>
                  <li>If the extension is based on an earlier STEM degree: a copy of that degree and evidence the school is accredited and SEVP-certified</li>
                </>
              )}
            </ul>
          </li>
          <li>
            <strong className="font-semibold">File in time.</strong>{" "}
            {a.category === "c3c"
              ? "Your school must put its STEM OPT recommendation in SEVIS first, and USCIS must get your form within 60 days of it."
              : "Your school must put its OPT recommendation in SEVIS first, and USCIS must get your form within 30 days of it."}
          </li>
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

      <div className="flex justify-end">
        <button type="button" onClick={() => setConfirmDelete(true)} className={`${appLink} text-slate`}>
          Delete my answers
        </button>
      </div>
      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete your answers?" description="This removes your saved I-765 answers. Forms you already downloaded aren't affected.">
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConfirmDelete(false)} className={appBtnSecondary}>
            Keep them
          </button>
          <button type="button" onClick={() => void remove()} className={appBtnDanger}>
            Delete answers
          </button>
        </div>
      </Dialog>
    </div>
  );
}

