"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Lock } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { SetupForm, UnlockScreen } from "@/components/app/documents/PasscodeScreens";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import type { Problems } from "@/lib/form-fill/common";
import { appBtnDanger, appBtnPrimary, appBtnSecondary, appCard, appLink, appPanel, focusRing } from "@/lib/ui";
import type { SetAnswer } from "./fields";
import { formEvent } from "@/lib/form-events";

/**
 * The frame every form fill shares: the Documents passcode gate, one screen of questions at a
 * time saved as the person goes, the list of screens, then the form's own review and download.
 * Each form passes its questions, checks and review in a FormSpec.
 */

type Vault = { hasPasscode: boolean; unlocked: boolean; lockedUntil: string | null; lockoutMinutes: number };
export type ShellDraft<A> = { answers: A; savedAt: string | null; edition: string; currentEdition: string; prefilledFrom: string[] };
type View = "loading" | "error" | "setup" | "locked" | "open";

export type ShellStep<S extends string> = { id: S; title: string; /** A line under the screen's heading. */ note?: string };

export type ReviewProps<A, S extends string> = {
  a: A;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onGo: (to: S | "review") => void;
  onLocked: () => void;
  onDeleted: () => void;
  /** Loads the saved answers again (after something outside the screens changed them). */
  onReload: () => void;
  /** Saves changed answers from the review (an evaluation, a new plan), then opens `to` if given. False when it couldn't save. */
  onSave: (next: A, to?: S | "review") => Promise<boolean>;
};

export type FormSpec<A, S extends string> = {
  /** "/api/forms/i-765": GET, PUT and DELETE the saved answers. */
  api: string;
  /** "I-765", for messages. */
  form: string;
  edition: string;
  firstStep: S;
  steps: (a: A) => ShellStep<S>[];
  check: (id: S, a: A) => Problems;
  firstIncomplete: (a: A) => S | null;
  clean: (raw: unknown) => A;
  Screen: React.ComponentType<{ step: S; a: A; p: Problems; set: SetAnswer }>;
  Review: React.ComponentType<ReviewProps<A, S>>;
};

/** Sets a value deep inside the answers by a dotted path, copying only what changes. */
function setIn<T>(obj: T, path: string[], value: unknown): T {
  const [head, ...rest] = path;
  const copy = (Array.isArray(obj) ? [...obj] : { ...obj }) as Record<string, unknown>;
  copy[head] = rest.length ? setIn(copy[head], rest, value) : value;
  return copy as T;
}

export function FormFill<A, S extends string>({ spec }: { spec: FormSpec<A, S> }) {
  const [view, setView] = useState<View>("loading");
  const [vault, setVault] = useState<Vault | null>(null);
  const [draft, setDraft] = useState<ShellDraft<A> | null>(null);
  // Bumped on every load, so the questions start fresh after the answers are deleted.
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    const lock = await api<Vault>("/api/documents/vault");
    if (!lock.ok) return setView("error");
    setVault(lock.data);
    if (!lock.data.hasPasscode) return setView("setup");
    if (!lock.data.unlocked) return setView("locked");
    const res = await api<ShellDraft<A>>(spec.api);
    if (res.status === 423) return setView("locked");
    if (!res.ok) return setView("error");
    setDraft(res.data);
    setVersion((v) => v + 1);
    setView("open");
  }, [spec.api]);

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
      {view === "open" && draft && <FormFlow key={version} spec={spec} draft={draft} onLocked={() => setView("locked")} onDeleted={() => void load()} />}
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
        Your answers are locked with your Documents passcode.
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

/** Where answers are saved: by default the signed-in person's draft (spec.api); the employer page saves through its link. */
export type Persist<A> = (answers: A) => Promise<{ ok: true; savedAt: string } | { ok: false; error: string; locked?: boolean }>;

export function FormFlow<A, S extends string>({
  spec,
  draft,
  onLocked,
  onDeleted,
  persist,
}: {
  spec: FormSpec<A, S>;
  draft: ShellDraft<A>;
  onLocked: () => void;
  onDeleted: () => void;
  persist?: Persist<A>;
}) {
  type Place = S | "review";
  const [a, setA] = useState<A>(draft.answers);
  const [place, setPlace] = useState<Place>(() => (!draft.savedAt ? spec.firstStep : (spec.firstIncomplete(draft.answers) ?? "review")));
  const [problems, setProblems] = useState<Problems>({});
  const [savedAt, setSavedAt] = useState<string | null>(draft.savedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  const steps = useMemo(() => spec.steps(a), [spec, a]);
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

  async function save(answers: A) {
    // Save what the server will keep, and show it, so the review matches the filled form.
    const next = spec.clean(answers);
    setA(next);
    setSaving(true);
    setError(null);
    const result = persist ? await persist(next) : await saveDraft(spec.api, next);
    setSaving(false);
    if (!result.ok) {
      if (result.locked) onLocked();
      else setError(result.error);
      return false;
    }
    if (!savedAt && !persist && (spec.api === "/api/forms/i-765" || spec.api === "/api/forms/i-983")) formEvent({ name: "Form started", form: spec.api === "/api/forms/i-765" ? "i-765" : "i-983" });
    setSavedAt(result.savedAt);
    return true;
  }

  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (!step) return;
    const p = spec.check(step.id, a);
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
    const after = spec.steps(a);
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

  async function saveAndGo(next: A, to?: Place) {
    if (!(await save(next))) return false;
    if (to) go(to);
    return true;
  }

  const oldEdition = draft.savedAt && draft.edition !== draft.currentEdition;
  const { Screen, Review } = spec;

  return (
    <div className="mt-5 grid gap-6 lg:grid-cols-[13rem_1fr]">
      <StepList steps={steps} index={index} complete={spec.firstIncomplete(a) === null} isDone={(id) => Object.keys(spec.check(id, a)).length === 0} onGo={go} review={place === "review"} />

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
            The form has a new edition. Please check your answers.
          </p>
        )}
        {draft.prefilledFrom.length > 0 && !savedAt && place === spec.firstStep && (
          <p className="mt-4 rounded-lg bg-ice px-3 py-2.5 text-small text-midnight">
            Some answers come from {listWords(draft.prefilledFrom)}. Check each one.
          </p>
        )}

        {step ? (
          <form onSubmit={next} noValidate className={`${appPanel} mt-4`}>
            <h2 ref={headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
              {step.title}
            </h2>
            {step.note && <p className="mt-0.5 text-small text-slate">{step.note}</p>}
            <div key={step.id} className="swap mt-4 flex flex-col gap-4">
              <Screen step={step.id} a={a} p={problems} set={set} />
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
          <Review a={a} headingRef={headingRef} onGo={go} onLocked={onLocked} onDeleted={onDeleted} onReload={onDeleted} onSave={saveAndGo} />
        )}
      </div>
    </div>
  );
}

async function saveDraft<A>(path: string, answers: A): ReturnType<Persist<A>> {
  const res = await api<{ savedAt?: string }>(path, { method: "PUT", body: { answers } });
  if (res.status === 423) return { ok: false, error: "", locked: true };
  if (!res.ok) return { ok: false, error: res.data.error ?? "We couldn't save your answers. Please try again." };
  return { ok: true, savedAt: res.data.savedAt ?? new Date().toISOString() };
}

function listWords(items: string[]) {
  if (items.length < 2) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The screens, on the left from 1024px: done ones get a tick and can be opened again. */
function StepList<S extends string>({
  steps,
  index,
  complete,
  isDone,
  onGo,
  review,
}: {
  steps: ShellStep<S>[];
  index: number;
  complete: boolean;
  isDone: (id: S) => boolean;
  onGo: (to: S | "review") => void;
  review: boolean;
}) {
  return (
    <nav aria-label="Form screens" className="hidden lg:block">
      <ol className="sticky top-6 flex flex-col gap-0.5">
        {steps.map((s, i) => {
          const done = isDone(s.id) && i < index;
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

/** Saves a file the browser received, under a name. */
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** "Delete my answers", with a confirmation. */
export function DeleteAnswers({ api: path, form, onLocked, onDeleted, onError }: { api: string; form: string; onLocked: () => void; onDeleted: () => void; onError: (m: string) => void }) {
  const [confirm, setConfirm] = useState(false);
  async function remove() {
    const res = await api(path, { method: "DELETE" });
    if (res.status === 423) return onLocked();
    if (!res.ok) return onError(res.data.error ?? "We couldn't delete your answers.");
    setConfirm(false);
    onDeleted();
  }
  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setConfirm(true)} className={`${appLink} text-slate`}>
          Delete my answers
        </button>
      </div>
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Delete your answers?" description={`This removes your saved ${form} answers. Forms you already downloaded aren't affected.`}>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConfirm(false)} className={appBtnSecondary}>
            Keep them
          </button>
          <button type="button" onClick={() => void remove()} className={appBtnDanger}>
            Delete answers
          </button>
        </div>
      </Dialog>
    </>
  );
}

/** The review's error line, shared by the forms. */
export function ReviewError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mt-4">
      <FormMessage tone="error">{message}</FormMessage>
    </div>
  );
}
