"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Mail, UserRoundCheck } from "lucide-react";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import type { I983Answers } from "@/lib/form-fill/i983";
import { SHARE_DAYS } from "@/lib/form-fill/i983-share";
import { appBtnPrimary, appBtnSecondary, appField, appLink, appPanel } from "@/lib/ui";
import { TextQ } from "./fields";

type Share = {
  employerName: string;
  employerEmail: string | null;
  status: "open" | "finished" | "expired";
  sentAt: string | null;
  finishedAt: string | null;
  appliedAt: string | null;
  expiresAt: string;
} | null;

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
    const res = await api("/api/forms/i-983/share", { method: "DELETE" });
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
            Waiting for <strong className="font-semibold">{share.employerName}</strong>
            {share.sentAt && share.employerEmail ? ` · emailed to ${share.employerEmail} on ${day(share.sentAt)}` : ""}. The link works until{" "}
            {day(share.expiresAt)}.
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
              <strong className="font-semibold">{share.employerName}</strong> finished their part on {share.finishedAt ? day(share.finishedAt) : "—"}.
              {share.appliedAt ? ` You added their answers on ${day(share.appliedAt)}.` : ""}
            </span>
          </p>
          {!share.appliedAt ? (
            <>
              <p className="mt-1 text-caption text-slate">Their answers replace yours in the employer sections and the training plan.</p>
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
            {share?.status === "expired" ? "Your last link has expired. " : ""}Your supervisor can complete the employer sections and the training plan with you
            online, with no account. They see your name and those parts only, never your SEVIS ID, work permit number or school details. The link works for{" "}
            {SHARE_DAYS} days.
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
              {canEmail ? "Copy a link instead" : "Make a link to send them"}
            </button>
            {editing && (
              <button type="button" onClick={() => setEditing(false)} className={`${appLink} text-slate`}>
                Keep the current link
              </button>
            )}
          </div>
          {canEmail && <p className="mt-2 text-caption text-slate">We email it from &quot;{[a.given, a.family].join(" ").trim()} via TrackMyUSCIS&quot;, and their replies come to you.</p>}
        </div>
      )}

      {sentTo && (
        <div className="mt-4">
          <FormMessage tone="success">Sent to {sentTo}. We&apos;ll email you when they finish.</FormMessage>
        </div>
      )}
      {link && (
        <div className="mt-4">
          <label htmlFor="share-link" className="text-small font-medium text-midnight">
            Send this link to {share?.employerName ?? "your supervisor"}
          </label>
          <div className="mt-1.5 flex gap-2">
            <input id="share-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${appField} min-w-0 flex-1 text-caption`} />
            <button type="button" onClick={() => void copy()} className={`${appBtnSecondary} shrink-0`}>
              {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-caption text-slate">Anyone with this link can see and change your employer&apos;s part, so send it only to them. We show it only now.</p>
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
