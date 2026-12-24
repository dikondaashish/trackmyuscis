"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { clearPendingReceipt, readPendingReceipt } from "@/lib/pending-receipt";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Copy, Lock, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { USCIS_CASE_STATUS } from "@/lib/content";
import { appBtnDanger, appBtnPrimary, appBtnSecondary, appIconBtn, appLink, focusRing } from "@/lib/ui";
import { Dialog } from "./Dialog";

import { CaseForm, type AfterAdd } from "./CaseForm";
import { NEW_NUMBER_HELP } from "./ReplaceNumber";
import { PurposeForm } from "./CasePurpose";
import { AlertsStep } from "./AlertsStep";
import { purposesFor } from "@/lib/filing-category";
import { Spinner } from "@/components/ui/Spinner";
import { alertOfferFor, recheckMyCase, syncMyCases, type RecheckResult } from "@/app/(app)/dashboard/actions";
import { UnlockButton } from "./Upgrade";
import { REFRESH_SECONDS } from "@/lib/case-refresh";
import type { RefreshResponse } from "@/app/api/cases/[id]/refresh/route";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

type RemoveReason = "wrong_number" | "trying_out" | "case_done" | "other";

/** The optional "why" on the remove dialog. Saved only on an anonymous copy of the case. */
const REMOVE_REASONS: { id: RemoveReason; label: string }[] = [
  { id: "wrong_number", label: "Wrong number" },
  { id: "trying_out", label: "Just trying it out" },
  { id: "case_done", label: "My case is done" },
  { id: "other", label: "Something else" },
];

/**
 * Removes one of the person's cases. The database keeps an anonymous copy for statistics
 * (no account or receipt number), with the reason if they gave one. Until that database
 * function exists, falls back to a plain delete.
 */
async function removeCase(caseId: string, reason: RemoveReason | null): Promise<boolean> {
  const db = createClient();
  const { error } = await db.rpc("remove_case", { p_case_id: caseId, p_reason: reason });
  if (!error) return true;
  if (error.code !== "PGRST202") return false;
  const { error: fallback } = await db.from("cases").delete().eq("id", caseId);
  return !fallback;
}

const AddCaseContext = createContext<(() => void) | null>(null);

/**
 * Owns the "Add a case" dialog for the dashboard. It sits above the empty state and the
 * list, so the dialog stays open when the first case is saved and the empty state (with
 * the button that opened it) is replaced. When USCIS says the new case is a work permit,
 * the same dialog then asks what it's for (skippable; the case page asks later). Last, when
 * paid plans are on and the case has no plan, it offers email alerts (also skippable).
 */
export function AddCaseProvider({ children, onAdded }: { children: React.ReactNode; onAdded?: (caseId: string) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState<AfterAdd | null>(null);
  // Set when someone goes back from "not found" to fix the number.
  const [retry, setRetry] = useState<{ receipt: string; label: string | null } | null>(null);
  const show = useCallback(() => {
    setNext(null);
    setRetry(null);
    setOpen(true);
  }, []);
  // A number checked on the public site before signing in: open the dialog with it filled in.
  useEffect(() => {
    const receipt = readPendingReceipt();
    if (!receipt) return;
    const id = setTimeout(() => {
      clearPendingReceipt();
      setRetry({ receipt, label: null });
      setOpen(true);
    }, 0);
    return () => clearTimeout(id);
  }, []);
  const close = () => {
    setOpen(false);
    // A second step holds the refresh back (see CaseForm); show the new case now.
    if (next || retry) router.refresh();
  };

  let title = "Add a case";
  let description = "Save a receipt number to keep it in your list.";
  const purpose = next?.kind === "purpose" ? purposesFor(next.formType) : undefined;
  if (purpose) {
    title = purpose.question;
    description = `Case saved. ${purpose.why}`;
  } else if (next?.kind === "not-found") {
    title = "USCIS doesn't recognize this number";
    description = `${next.receipt} is saved, but USCIS says it doesn't know it.`;
  } else if (next?.kind === "alerts") {
    if (next.prediction && next.familyCasesLeft === 0) {
      // Say first what the person came to find out, and only when we really have it for this case.
      const from = next.prediction.cases === 1 ? "the one decided case" : `the ${next.prediction.cases} most recent decided cases`;
      title = "When will USCIS decide this case?";
      description = `Case saved. Our prediction is ready, worked out from ${from} like yours.`;
    } else {
      title = "Don't miss an update on this case";
      description = "Case saved. Turn on email alerts and we'll tell you when USCIS changes its status.";
    }
  }
  // After the work-permit question comes the plan offer, when there is one.
  // Billing already has a selected plan. Return there instead of opening a second upsell.
  const advance = (step: AfterAdd) => {
    if (onAdded && step.kind === "alerts") {
      setOpen(false);
      onAdded(step.caseId);
      router.refresh();
    } else setNext(step);
  };
  const skipPurpose = () => (next?.kind === "purpose" && next.alerts ? advance({ kind: "alerts", ...next.alerts }) : close());
  // The answer changes which decided cases are "like yours", so ask again whether a prediction is ready.
  const afterPurpose = async () => {
    if (next?.kind !== "purpose" || !next.alerts) return close();
    const { caseId } = next;
    if (onAdded) return advance({ kind: "alerts", ...next.alerts });
    const fresh = await alertOfferFor(caseId).catch(() => null);
    setNext({ kind: "alerts", ...(fresh ? { caseId, ...fresh } : next.alerts) });
  };
  // "See my case first": the case page shows what is free and what a plan opens.
  const openCase = (caseId: string) => router.push(`/dashboard/cases/${caseId}`);

  return (
    <AddCaseContext.Provider value={show}>
      {children}
      <Dialog
        open={open}
        onClose={close}
        step={next?.kind ?? (retry ? "fix" : "add")}
        title={title}
        description={description}
      >
        {next?.kind === "purpose" ? (
          <PurposeForm
            key={next.caseId}
            caseId={next.caseId}
            formType={next.formType}
            saved={null}
            suggested={next.suggested}
            onSaved={afterPurpose}
            secondary={{ label: "Skip for now", onClick: skipPurpose }}
          />
        ) : next?.kind === "alerts" ? (
          <AlertsStep
            key={next.caseId}
            caseId={next.caseId}
            familyCasesLeft={next.familyCasesLeft}
            welcomeUntil={next.welcomeUntil}
            premiumPrice={next.premiumPrice}
            prediction={next.prediction}
            onDone={close}
            onSeeCase={() => openCase(next.caseId)}
          />
        ) : next?.kind === "not-found" ? (
          <NotFoundStep
            key={next.caseId}
            found={next}
            onKeep={close}
            onFix={() => {
              setRetry({ receipt: next.receipt, label: next.label });
              setNext(null);
            }}
          />
        ) : (
          <CaseForm key={retry?.receipt ?? "new"} initial={retry ?? undefined} onDone={close} onCancel={close} onNext={advance} />
        )}
      </Dialog>
    </AddCaseContext.Provider>
  );
}

/**
 * Second step when USCIS doesn't know a new receipt number: usually a typo, sometimes a
 * filing too new to be in its system. "Fix the number" removes it and goes back to the form.
 */
function NotFoundStep({
  found,
  onKeep,
  onFix,
}: {
  found: Extract<AfterAdd, { kind: "not-found" }>;
  onKeep: () => void;
  onFix: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <p className="text-small text-midnight">Check it against your receipt notice (Form I-797C). It&apos;s usually a typo.</p>
      <p className="mt-2 text-small text-slate">
        If you filed in the last few days, it may not be in USCIS&apos;s system yet. Keep it and we&apos;ll try again a few
        times over the next two weeks.
      </p>
      {!found.receipt.startsWith("IOE") && (
        <p className="mt-2 text-small text-slate">
          Filed Form I-130 or I-751? USCIS may have given you a new number that starts with IOE.{" "}
          <Link href={NEW_NUMBER_HELP} className="font-medium text-blue hover:underline">
            How to find it
          </Link>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-small text-red">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onKeep} disabled={busy} className={appBtnSecondary}>
          Keep it
        </button>
        <button
          type="button"
          data-autofocus
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            if (!(await removeCase(found.caseId, "wrong_number"))) {
              setBusy(false);
              return setError("We couldn't remove it. Please try again.");
            }
            // Stop the engine checking the wrong number. Never blocks fixing it.
            void syncMyCases().catch(() => {});
            setBusy(false);
            onFix();
          }}
          className={appBtnPrimary}
        >
          {busy ? (
            <>
              <Spinner />
              Removing…
            </>
          ) : (
            "Fix the number"
          )}
        </button>
      </div>
    </div>
  );
}

/** "Add case" button; opens the dialog of the AddCaseProvider around it. */
export function AddCaseButton({ disabled, label = "Add case" }: { disabled?: boolean; label?: string }) {
  const show = useContext(AddCaseContext);
  return (
    <button
      type="button"
      onClick={() => show?.()}
      disabled={disabled || !show}
      title={disabled ? "You've saved the most cases an account can hold" : undefined}
      className={appBtnPrimary}
    >
      <Plus aria-hidden className="size-3.5" />
      {label}
    </button>
  );
}

/** A small icon button that copies a receipt number and shows a tick. */
export function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copy(value)) {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }
      }}
      aria-label={done ? "Copied" : `Copy ${value}`}
      title={done ? "Copied" : "Copy receipt number"}
      className={`${appIconBtn} relative z-10 size-7`}
    >
      {done ? <Check aria-hidden className="pop size-3.5 text-teal" /> : <Copy aria-hidden className="size-3.5" />}
      <span aria-live="polite" className="sr-only">
        {done ? "Copied" : ""}
      </span>
    </button>
  );
}

/**
 * A quiet link for a case we have no status for yet: copy the receipt number, then open
 * USCIS Case Status in a new tab so the person only has to paste it.
 */
export function CheckOnUscisButton({ receipt }: { receipt: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col items-start gap-0.5">
      <a
        href={USCIS_CASE_STATUS}
        target="_blank"
        rel="noopener noreferrer"
        onClick={async () => setCopied(await copy(receipt))}
        className={appLink}
      >
        Check it on USCIS yourself
        <ArrowUpRight aria-hidden className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <p aria-live="polite" className="flex min-h-4 items-center gap-1.5 text-caption text-slate">
        {copied ? (
          <span key="copied" className="swap inline-flex items-center gap-1.5 text-teal">
            <Check aria-hidden className="size-3.5" />
            Receipt number copied. Paste it on the USCIS page.
          </span>
        ) : (
          "We copy your receipt number so you can paste it there."
        )}
      </p>
    </div>
  );
}

const RECHECK_MESSAGES: Record<Exclude<RecheckResult, "found">, string> = {
  "not-found": "USCIS still doesn't recognize this number.",
  "too-soon": "We checked this number less than an hour ago. Try again later.",
  failed: "We couldn't check right now. Please try again later.",
};

/** "Check again" for a receipt number USCIS didn't recognize. One lookup, at most hourly. */
export function RecheckButton({ caseId }: { caseId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-start">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage(null);
          const result = await recheckMyCase(caseId).catch((): RecheckResult => "failed");
          setBusy(false);
          if (result === "found") return router.refresh();
          setMessage(RECHECK_MESSAGES[result]);
          router.refresh();
        }}
        className={appBtnSecondary}
      >
        {busy ? <Spinner /> : <RefreshCw aria-hidden className="size-3.5" />}
        {busy ? "Checking…" : "Check again"}
      </button>
      <p aria-live="polite" className="min-h-4 text-caption text-slate">
        {message}
      </p>
    </div>
  );
}

/** What removing a case does to its email alerts. A plan stays with the receipt number, never with another case. */
const REMOVE_NOTE = {
  none: "",
  pass: "Its email alerts stop. Your pass stays with this receipt number: add the same number again and the alerts come back, but the pass can't be used on a different case. ",
  monthly: "Its email alerts stop, and your Monthly plan won't renew; it ends when the month you paid for ends. ",
  launch: "Its free email alerts stop. Add the same receipt number again and they come back. ",
} as const;

/** Refresh on the case page, as shown to the person: works (with a plan), locked (a plan can be bought), or not shown. */
export type RefreshState = { kind: "on"; refreshedAt: string | null } | { kind: "locked" };

const headerBtn = `${appBtnSecondary} max-sm:w-10 max-sm:px-0`;

/**
 * "Refresh": looks the case up with USCIS now. The server allows one refresh per case per minute;
 * after each click the button waits out that minute and the line under it says how long is left.
 */
function useRefresh(caseId: string, refreshedAt: string | null) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // When the next refresh is allowed (ms), and the clock that counts down to it.
  const [until, setUntil] = useState(() => (refreshedAt ? Date.parse(refreshedAt) + REFRESH_SECONDS * 1000 : 0));
  const [now, setNow] = useState(0);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const waiting = now > 0 && left > 0;
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  async function refresh() {
    setBusy(true);
    setMessage(null);
    const response = await fetch(`/api/cases/${caseId}/refresh`, { method: "POST" }).catch(() => null);
    const body = (await response?.json().catch(() => null)) as RefreshResponse | null;
    setBusy(false);
    const wait = body?.retryAfter ?? (response?.status === 429 ? REFRESH_SECONDS : 0);
    if (wait) {
      setUntil(Date.now() + wait * 1000);
      setNow(Date.now());
    }
    if (response?.status === 429) return setMessage("You can refresh a case once a minute.");
    if (!body?.ok) return setMessage(body?.error ?? "We couldn't refresh right now. Please try again.");
    setMessage(body.changed ? "Status updated." : body.refreshed ? "Checked with USCIS. No change." : "No newer update from USCIS yet.");
    router.refresh();
  }

  return { busy, waiting, left, message, refresh };
}

/** Refresh, Edit and Remove for one case. Remove asks once more before deleting. */
export function EditRemoveButtons({
  existing,
  plan = null,
  refresh = null,
}: {
  existing: { id: string; receipt_number: string; label: string | null; form_type: string | null };
  /** The email-alert plan on this case, so the person is told what removing does to it. */
  plan?: "pass" | "monthly" | "launch" | null;
  /** Refresh, when the case has it or can get it with a plan. */
  refresh?: RefreshState | null;
}) {
  const r = useRefresh(existing.id, refresh?.kind === "on" ? refresh.refreshedAt : null);
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState<RemoveReason | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    if (!(await removeCase(existing.id, reason))) {
      setBusy(false);
      return setError("We couldn't remove this case. Please try again.");
    }
    // Stop automatic checks for it. The dashboard retries if this fails.
    void syncMyCases().catch(() => {});
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <>
      {/* On phones: small icon buttons beside the title, so the status stays at the top of the screen. */}
      <div className="flex shrink-0 flex-col items-end gap-1">
      <div className="flex gap-2">
        {refresh?.kind === "on" && (
          <button
            type="button"
            onClick={r.refresh}
            disabled={r.busy || r.waiting}
            aria-label={r.busy ? "Refreshing" : "Refresh status"}
            title="Get the latest status from USCIS"
            className={headerBtn}
          >
            {r.busy ? <Spinner /> : <RefreshCw aria-hidden className="size-4 sm:size-3.5" />}
            <span className="max-sm:hidden">{r.busy ? "Refreshing…" : "Refresh"}</span>
          </button>
        )}
        {refresh?.kind === "locked" && (
          <UnlockButton what="Refresh" className={headerBtn}>
            <Lock aria-hidden className="size-4 sm:size-3.5" />
            <span className="max-sm:hidden">Refresh</span>
            <span className="sr-only sm:hidden">Refresh (comes with a plan)</span>
          </UnlockButton>
        )}
        <button type="button" onClick={() => setEditing(true)} aria-label="Edit case" className={headerBtn}>
          <Pencil aria-hidden className="size-4 sm:size-3.5" />
          <span className="max-sm:hidden">Edit</span>
        </button>
        <button
          type="button"
          onClick={() => setRemoving(true)}
          aria-label="Remove case"
          className={`${headerBtn} hover:border-red/40 hover:text-red`}
        >
          <Trash2 aria-hidden className="size-4 sm:size-3.5" />
          <span className="max-sm:hidden">Remove</span>
        </button>
      </div>
      {refresh?.kind === "on" && (
        <p aria-live="polite" className="max-w-60 text-right text-caption text-slate tabular-nums empty:hidden">
          {[r.message, r.waiting && !r.busy && `Refresh again in ${r.left}s`].filter(Boolean).join(" ")}
        </p>
      )}
      </div>

      <Dialog open={editing} onClose={() => setEditing(false)} title="Edit case" description={existing.receipt_number}>
        <CaseForm existing={existing} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} />
      </Dialog>

      <Dialog
        open={removing}
        onClose={() => setRemoving(false)}
        title="Remove this case?"
        description={`${existing.receipt_number} will be removed from your list. ${REMOVE_NOTE[plan ?? "none"]}Your case with USCIS is not affected.`}
      >
        <fieldset className="mb-4">
          <legend className="text-small font-semibold text-midnight">
            Why are you removing it? <span className="font-normal text-slate">(optional)</span>
          </legend>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REMOVE_REASONS.map((r) => (
              <label
                key={r.id}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-small text-midnight transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${reason === r.id ? "border-blue bg-ice" : "border-border bg-white hover:bg-cloud"}`}
              >
                <input
                  type="radio"
                  name={`remove-reason-${existing.id}`}
                  value={r.id}
                  checked={reason === r.id}
                  onChange={() => setReason(r.id)}
                  disabled={busy}
                  className="accent-blue"
                />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="mb-3 text-small text-red">{error}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setRemoving(false)} disabled={busy} className={appBtnSecondary}>
            Keep
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className={appBtnDanger}
          >
            {busy ? (
            <>
              <Spinner />
              Removing…
            </>
          ) : "Remove case"}
          </button>
        </div>
      </Dialog>
    </>
  );
}

/** Copies a longer text, like a message to adapt. */
export function CopyTextButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copy(text)) {
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }
      }}
      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-white px-2.5 text-caption font-medium text-midnight hover:bg-cloud ${focusRing}`}
    >
      {done ? <Check aria-hidden className="size-3.5 text-teal" /> : <Copy aria-hidden className="size-3.5" />}
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}
