"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Mail, UserRoundCheck } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { EVAL_TITLES, type EvalKind, type I983Answers } from "@/lib/form-fill/i983";
import { expectedSigner } from "@/lib/form-fill/i983-sign";
import { appBtnPrimary, appBtnSecondary, appField, appLink, appPanel } from "@/lib/ui";
import { TextQ } from "./fields";
import { SignatureState, type Signatures } from "./I983Sign";
import { formEvent } from "@/lib/form-events";

type Share = {
  employerName: string;
  employerEmail: string | null;
  status: "open" | "finished" | "expired";
  sentAt: string | null;
  finishedAt: string | null;
  appliedAt: string | null;
  expiresAt: string;
} | null;

/** Sent by "Something changed?": open the form to send the employer a new link, and bring it into view. */
export const NEW_EMPLOYER_LINK = "i983:new-employer-link";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/**
 * "Your employer's part" on the I-983 review (docs/i983-plan.md, phase 2): invite the employer
 * by email or with a link the student sends themselves, see whether they've finished, and add
 * their answers to the form.
 */
export function I983Invite({ a, onLocked, onReload }: { a: I983Answers; onLocked: () => void; onReload: () => void }) {
  const [share, setShare] = useState<Share | undefined>(undefined);
  const [canEmail, setCanEmail] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(a.officialName);
  const [email, setEmail] = useState(a.officialEmail);
  const [problems, setProblems] = useState<{ inviteName?: string; inviteEmail?: string }>({});
  const [busy, setBusy] = useState<"email" | "copy" | "apply" | "cancel" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await api<{ share: Share; emailEnabled: boolean }>("/api/forms/i-983/share");
    if (res.status === 423) return onLocked();
    if (!res.ok) return setUnavailable(true);
    setShare(res.data.share);
    setCanEmail(res.data.emailEnabled);
  }, [onLocked]);

  useEffect(() => {
    // Loads the link's state once, when the review opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    const open = () => {
      setEditing(true);
      document.getElementById("employer-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(NEW_EMPLOYER_LINK, open);
    return () => window.removeEventListener(NEW_EMPLOYER_LINK, open);
  }, []);

  async function invite(send: boolean) {
    setError(null);
    setProblems({});
    setLink(null);
    setSentTo(null);
    setBusy(send ? "email" : "copy");
    const res = await api<{ link?: string; emailError?: string | null; share?: Share; error?: string; field?: "inviteName" | "inviteEmail" }>("/api/forms/i-983/share", {
      method: "POST",
      body: { employerName: name, employerEmail: email, send },
    });
    setBusy(null);
    if (res.status === 423) return onLocked();
    if (!res.ok) {
      if (res.data.field) return setProblems({ [res.data.field]: res.data.error });
      return setError(res.data.error ?? "We couldn't make the link. Please try again.");
    }
    formEvent({ name: "Employer link made", part: "plan", how: send ? "email" : "copy" });
    setShare(res.data.share ?? null);
    setEditing(false);
    if (send && !res.data.emailError) setSentTo(email.trim());
    else {
      setLink(res.data.link ?? null);
      if (res.data.emailError) setError(res.data.emailError);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Select the link and copy it.");
    }
  }

  async function apply() {
    setError(null);
    setBusy("apply");
    const res = await api("/api/forms/i-983/share/apply", { method: "POST" });
    setBusy(null);
    if (res.status === 423) return onLocked();
    if (!res.ok) return setError(res.data.error ?? "We couldn't add their answers. Please try again.");
    onReload();
  }

  async function cancel() {
    setError(null);
    setBusy("cancel");
    const res = await api("/api/forms/i-983/share", { method: "DELETE", body: { purpose: "plan" } });
    setBusy(null);
    if (res.status === 423) return onLocked();
    setLink(null);
    setSentTo(null);
    void load();
  }

  if (unavailable || share === undefined) return null;
  const showForm = editing || !share || share.status === "expired";

  return (
    <section className={appPanel} aria-labelledby="employer-title">
      <h2 id="employer-title" className="text-body font-semibold text-midnight">
        Your employer&apos;s part
      </h2>

      {share?.status === "open" && !editing && (
        <div className="mt-2">
          <p className="text-small text-midnight">
            Waiting for <strong className="font-semibold">{share.employerName}</strong> · link works until {day(share.expiresAt)}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <button type="button" onClick={() => setEditing(true)} className={appLink}>
              Send a new link
            </button>
            <button type="button" onClick={() => void cancel()} disabled={busy !== null} className={`${appLink} text-slate`}>
              Cancel the link
            </button>
          </div>
        </div>
      )}

      {share?.status === "finished" && !editing && (
        <div className="mt-2">
          <p className="flex items-start gap-2 text-small text-midnight">
            <UserRoundCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
            <span>
              <strong className="font-semibold">{share.employerName}</strong> finished{share.finishedAt ? ` on ${day(share.finishedAt)}` : ""}.
              {share.appliedAt ? " Their answers are in your form." : ""}
            </span>
          </p>
          {!share.appliedAt ? (
            <>
              <button type="button" onClick={() => void apply()} disabled={busy !== null} className={`${appBtnPrimary} mt-3`}>
                {busy === "apply" ? (
                  <>
                    <Spinner />
                    Adding…
                  </>
                ) : (
                  "Add their answers to your form"
                )}
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setEditing(true)} className={`${appLink} mt-2`}>
              Send a new link
            </button>
          )}
        </div>
      )}

      {showForm && (
        <div className="mt-2">
          <p className="text-small text-slate">
            {share?.status === "expired" ? "Your last link expired. " : ""}Your employer fills in Sections 3 to 6 online. They see only your name and
            their sections.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <TextQ id="inviteName" label="Their name" value={name} onChange={setName} error={problems.inviteName} maxLength={120} />
            <TextQ id="inviteEmail" type="email" label="Their work email" value={email} onChange={setEmail} error={problems.inviteEmail} maxLength={120} />
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {canEmail && (
              <button type="button" onClick={() => void invite(true)} disabled={busy !== null} className={appBtnSecondary}>
                {busy === "email" ? <Spinner /> : <Mail aria-hidden className="size-4" />}
                Email them a link
              </button>
            )}
            <button type="button" onClick={() => void invite(false)} disabled={busy !== null} className={appBtnSecondary}>
              {busy === "copy" ? <Spinner /> : <Copy aria-hidden className="size-4" />}
              {canEmail ? "Copy a link" : "Make a link"}
            </button>
            {editing && share && share.status !== "expired" && (
              <button type="button" onClick={() => setEditing(false)} className={`${appLink} text-slate`}>
                Keep the current link
              </button>
            )}
          </div>
        </div>
      )}

      {sentTo && (
        <div className="mt-4">
          <FormMessage tone="success">Sent to {sentTo}. We&apos;ll email you when they&apos;re done.</FormMessage>
        </div>
      )}
      {link && (
        <div className="mt-4">
          <label htmlFor="share-link" className="text-small font-medium text-midnight">
            Link for {share?.employerName ?? "your supervisor"}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input id="share-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${appField} min-w-0 flex-1 text-caption`} />
            <button type="button" onClick={() => void copy()} className={`${appBtnSecondary} shrink-0`}>
              {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-caption text-slate">Send it only to them. We show it once.</p>
        </div>
      )}
      {error && (
        <div className="mt-4">
          <FormMessage tone="error">{error}</FormMessage>
        </div>
      )}
    </section>
  );
}

// ── Evaluation links (docs/i983-plan.md, phase 4) ─────────────────────────────────────────

/** An evaluation link's state; current is false once the student changed the evaluation after sending it. */
export type EvalShare = (NonNullable<Share> & { current: boolean }) | null;
type EvalShares = { shares: Record<EvalKind, EvalShare>; canEmail: boolean };

/** Each evaluation link's state, loaded again whenever the answers change. */
export function useEvalShares(a: I983Answers, onLocked: () => void) {
  const [state, setState] = useState<EvalShares | null>(null);
  const load = useCallback(async () => {
    const res = await api<{ evaluations: Record<EvalKind, EvalShare>; emailEnabled: boolean }>("/api/forms/i-983/share");
    if (res.status === 423) return onLocked();
    if (res.ok) setState({ shares: res.data.evaluations, canEmail: res.data.emailEnabled });
  }, [onLocked]);

  useEffect(() => {
    // Whether a link still shows the saved evaluation depends on the answers: read again after every save.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, a]);

  const set = (kind: EvalKind, share: EvalShare) => setState((s) => (s ? { ...s, shares: { ...s.shares, [kind]: share } } : s));
  return { state, set };
}
export type EvalSharesState = ReturnType<typeof useEvalShares>;

/** On a written evaluation's row: where the employer's signature stands, and a link for them to sign it. */
export function EvalEmployer({ a, kind, signatures, shares, onLocked }: { a: I983Answers; kind: EvalKind; signatures: Signatures; shares: EvalSharesState; onLocked: () => void }) {
  const [open, setOpen] = useState(false);
  const signer = expectedSigner(a, "employer");
  if (!signatures.available || !shares.state || !signer) return null;
  const theirs = signatures.find("employer", kind);
  const share = shares.state.shares[kind];

  let status: React.ReactNode = <span className="text-slate">Signs by hand, or online with a link.</span>;
  if (theirs) status = <SignatureState info={theirs} theirs />;
  else if (share?.status === "open" && !share.current) status = <span className="text-amber">Changed since you sent it. Send a new link.</span>;
  else if (share?.status === "open") status = <span className="text-slate">Sent to {share.employerName} · not signed yet</span>;
  else if (share?.status === "expired") status = <span className="text-slate">Link expired. Send a new one.</span>;

  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-3 text-caption">
      <span className="text-midnight">{signer}:</span>
      {status}
      {!theirs?.valid && (
        <button type="button" onClick={() => setOpen(true)} className={`${appLink} text-caption`}>
          {share?.status === "open" ? "Send a new link" : "Send to my employer to sign"}
        </button>
      )}
      <EvalInviteDialog
        open={open}
        onClose={() => setOpen(false)}
        kind={kind}
        defaultName={signer}
        defaultEmail={a.signerSame === "no" ? "" : a.officialEmail}
        canEmail={shares.state.canEmail}
        onLocked={onLocked}
        onShare={(next) => shares.set(kind, next)}
      />
    </div>
  );
}

function EvalInviteDialog({
  open,
  onClose,
  kind,
  defaultName,
  defaultEmail,
  canEmail,
  onLocked,
  onShare,
}: {
  open: boolean;
  onClose: () => void;
  kind: EvalKind;
  defaultName: string;
  defaultEmail: string;
  canEmail: boolean;
  onLocked: () => void;
  onShare: (share: EvalShare) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={`Send your ${EVAL_TITLES[kind].toLowerCase()} to sign`} description="They see only your name and this evaluation.">
      <EvalInviteForm kind={kind} defaultName={defaultName} defaultEmail={defaultEmail} canEmail={canEmail} onLocked={onLocked} onShare={onShare} onClose={onClose} />
    </Dialog>
  );
}

function EvalInviteForm({
  kind,
  defaultName,
  defaultEmail,
  canEmail,
  onLocked,
  onShare,
  onClose,
}: {
  kind: EvalKind;
  defaultName: string;
  defaultEmail: string;
  canEmail: boolean;
  onLocked: () => void;
  onShare: (share: EvalShare) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [problems, setProblems] = useState<{ inviteName?: string; inviteEmail?: string }>({});
  const [busy, setBusy] = useState<"email" | "copy" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function invite(send: boolean) {
    setError(null);
    setProblems({});
    setBusy(send ? "email" : "copy");
    const res = await api<{ link?: string; emailError?: string | null; share?: EvalShare; error?: string; field?: "inviteName" | "inviteEmail" }>("/api/forms/i-983/share", {
      method: "POST",
      body: { purpose: kind, employerName: name, employerEmail: email, send },
    });
    setBusy(null);
    if (res.status === 423) return onLocked();
    if (!res.ok) {
      if (res.data.field) return setProblems({ [res.data.field]: res.data.error });
      return setError(res.data.error ?? "We couldn't make the link. Please try again.");
    }
    formEvent({ name: "Employer link made", part: kind, how: send ? "email" : "copy" });
    onShare(res.data.share ?? null);
    if (send && !res.data.emailError) setSentTo(email.trim());
    else {
      setLink(res.data.link ?? null);
      if (res.data.emailError) setError(res.data.emailError);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Select the link and copy it.");
    }
  }

  if (sentTo || link) {
    return (
      <div className="flex flex-col gap-4">
        {sentTo && <FormMessage tone="success">Sent to {sentTo}. We&apos;ll email you when they sign.</FormMessage>}
        {link && (
          <div>
            <label htmlFor={`eval-link-${kind}`} className="text-small font-medium text-midnight">
              Link for {name.trim()}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input id={`eval-link-${kind}`} readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${appField} min-w-0 flex-1 text-caption`} />
              <button type="button" onClick={() => void copy()} className={`${appBtnSecondary} shrink-0`}>
                {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-1 text-caption text-slate">Send it only to them. We show it once.</p>
          </div>
        )}
        {error && <FormMessage tone="error">{error}</FormMessage>}
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className={appBtnPrimary}>
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <TextQ id={`${kind}InviteName`} label="Their name" value={name} onChange={setName} error={problems.inviteName} maxLength={120} />
      <TextQ id={`${kind}InviteEmail`} type="email" label="Their work email" value={email} onChange={setEmail} error={problems.inviteEmail} maxLength={120} />
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => void invite(false)} disabled={busy !== null} className={appBtnSecondary}>
          {busy === "copy" ? <Spinner /> : <Copy aria-hidden className="size-4" />}
          {canEmail ? "Copy a link" : "Make a link"}
        </button>
        {canEmail && (
          <button type="button" onClick={() => void invite(true)} disabled={busy !== null} className={appBtnPrimary}>
            {busy === "email" ? <Spinner /> : <Mail aria-hidden className="size-4" />}
            Email them a link
          </button>
        )}
      </div>
    </div>
  );
}
