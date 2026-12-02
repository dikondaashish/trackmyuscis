"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, Mail } from "lucide-react";
import { subscribeToBulletin } from "@/lib/bulletin/actions";
import { btnPrimary, field, fieldLabel, focusRing } from "@/lib/ui";

/**
 * On a Visa Bulletin post: ask for one email when the next bulletin is out. An email address
 * and nothing else, no account. The address is only added once the person presses the link we
 * email them, so the message after sending says to look for it.
 */
export function BulletinSignup({
  month,
  out,
  from,
  className = "",
}: {
  /** The month this post covers, such as "January 2027". */
  month: string;
  /** This post already has that month's dates, so the offer is the next bulletin. */
  out: boolean;
  /** The post's path, kept with the sign-up. */
  from: string;
  className?: string;
}) {
  const inputId = useId();
  const messageId = useId();
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [badAddress, setBadAddress] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBadAddress(false);
    setBusy(true);
    try {
      const body = new FormData();
      body.set("email", email);
      body.set("from", from);
      body.set("trap", trap);
      const result = await subscribeToBulletin(body);
      if (result.ok) setDone(true);
      else {
        setError(result.message);
        setBadAddress(result.field === true);
      }
    } catch {
      setError("We couldn't sign you up. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const title = out ? "Get the next Visa Bulletin by email" : `Get an email when the ${month} Visa Bulletin is out`;

  return (
    <section aria-label="Visa Bulletin emails" className={`no-print rounded-2xl border border-border bg-white p-5 sm:p-7 ${className}`}>
      <h2 className="flex items-center gap-3 text-title text-midnight">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
          <Mail className="size-5" />
        </span>
        {title}
      </h2>

      {done ? (
        <div role="status" className="swap mt-4 rounded-xl border border-teal/20 bg-teal/10 p-4 text-small text-midnight">
          <p className="flex items-start gap-2">
            <CircleCheck aria-hidden className="pop mt-0.5 size-4 shrink-0 text-teal" />
            <span>
              Check <strong className="font-semibold break-all">{email.trim()}</strong> for a link from us and press it to confirm.
            </span>
          </p>
          <p className="mt-2 ml-6 text-slate">Nothing after a few minutes? Look in spam. If you confirmed before, you&apos;re already on the list.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-3">
          <p className="text-body text-slate">One short email when each month&apos;s bulletin is out, with what moved. No account needed.</p>
          <label htmlFor={inputId} className={`${fieldLabel} mt-4`}>
            Email address
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id={inputId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
                if (badAddress) setBadAddress(false);
              }}
              placeholder="e.g. name@example.com"
              aria-invalid={badAddress || undefined}
              aria-describedby={messageId}
              className={`${field} aria-invalid:border-red`}
            />
            <button type="submit" disabled={busy} className={`${btnPrimary} shrink-0 disabled:cursor-not-allowed disabled:opacity-60`}>
              {busy ? "Sending…" : "Email me"}
            </button>
          </div>
          {/* Hidden from people; simple bots fill every field. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Leave this empty
              <input tabIndex={-1} autoComplete="off" name="company_url" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </label>
          </div>
          <div id={messageId} aria-live="polite" className="text-small">
            {error && (
              <p key={error} className="swap mt-3 flex items-start gap-2 text-red">
                <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}
          </div>
          <p className="mt-3 text-small text-slate">
            We use your address only for this email, and every one has a link to stop them. See our{" "}
            <Link href="/privacy" className={`rounded font-medium text-blue underline underline-offset-2 ${focusRing}`}>
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      )}
    </section>
  );
}
