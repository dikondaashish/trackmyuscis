"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AFTER_SIGN_IN, authErrorMessage, PASSWORD_RULES, passwordOk } from "@/lib/auth";
import { FormMessage } from "@/components/auth/FormMessage";
import { PasswordField } from "@/components/auth/PasswordField";
import { btnPrimary, field, fieldLabel, textLink } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";

/**
 * Shown after the emailed link: /auth/callback has already signed the person in with a recovery session.
 * Accounts with two-step sign-in (admins) must also enter their authenticator code: Supabase won't
 * change the password of such an account until the session has passed that second step.
 */
export function ResetPasswordForm() {
  const codeId = useId();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const auth = createClient().auth;
      const { data } = await auth.getSession();
      if (!data.session) return setStatus("invalid");
      const { data: aal } = await auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel !== "aal2" && aal?.nextLevel === "aal2") {
        const { data: factors } = await auth.mfa.listFactors();
        setFactorId(factors?.totp[0]?.id ?? null);
      }
      setStatus("ready");
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!passwordOk(password)) return setError("Your password needs at least 8 characters, a letter and a number.");
    if (password !== confirm) return setError("The two passwords don't match.");
    if (factorId && code.length !== 6) return setError("Enter the 6-digit code from your authenticator app.");
    setBusy(true);
    const auth = createClient().auth;
    if (factorId) {
      const { error: codeError } = await auth.mfa.challengeAndVerify({ factorId, code });
      if (codeError) {
        setBusy(false);
        return setError("That code didn't work. Check the time on your phone and use the newest code.");
      }
      setFactorId(null);
    }
    const { error } = await auth.updateUser({ password });
    if (error) {
      setBusy(false);
      return setError(authErrorMessage(error));
    }
    window.location.assign(AFTER_SIGN_IN);
  }

  if (status === "checking") return <p className="text-body text-slate">Checking your link…</p>;
  if (status === "invalid") {
    return (
      <div className="flex flex-col gap-4">
        <FormMessage tone="error">This link is invalid or has expired. Ask for a new one and open it in this browser.</FormMessage>
        <Link href="/forgot-password" className={textLink}>
          Send a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" disabled={busy} />
      <p className="-mt-2 text-small text-slate">{PASSWORD_RULES.map((r) => r.label.toLowerCase()).join(", ").replace(/^a/, "A")}.</p>
      <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" disabled={busy} />
      {factorId && (
        <div>
          <label htmlFor={codeId} className={fieldLabel}>
            6-digit code
          </label>
          <p className="mt-0.5 text-small text-slate">Your account uses two-step sign-in. Enter the code from your authenticator app.</p>
          <input
            id={codeId}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            disabled={busy}
            className={`${field} mt-1.5 text-center tracking-[0.3em] tabular-nums disabled:opacity-60`}
          />
        </div>
      )}
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full disabled:opacity-60`}>
        {busy ? (
            <>
              <Spinner />
              Saving…
            </>
          ) : "Save new password"}
      </button>
    </form>
  );
}
