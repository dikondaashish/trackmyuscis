"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { DELETE_WORD } from "@/lib/account-delete-word";
import { appBtnDanger, appBtnPrimary, appBtnSecondary, appField, appFieldLabel } from "@/lib/ui";
import { deleteMyAccount } from "./actions";

/**
 * Delete account in Settings: one button, then a dialog that says what goes and asks for the
 * word "delete". On success the session is already cleared, so the dialog just says it's done.
 */
export function DeleteAccount({ hasPlan, supportEmail }: { hasPlan: boolean; supportEmail: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const ready = typed.trim().toLowerCase() === DELETE_WORD;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    const result = await deleteMyAccount(typed).catch(() => ({ ok: false as const, message: "We couldn't reach the server. Please try again." }));
    setBusy(false);
    if (result.ok) setDone(true);
    else setError(result.message);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTyped("");
          setError(null);
          setOpen(true);
        }}
        className={`${appBtnSecondary} mt-3 text-red`}
      >
        <Trash2 aria-hidden className="size-3.5" />
        Delete account
      </button>

      <Dialog
        open={open}
        // Once deleted there is nothing to go back to: closing leaves the app.
        onClose={() => (done ? router.replace("/") : setOpen(false))}
        title={done ? "Your account is deleted" : "Delete your account?"}
        step={done ? "done" : "confirm"}
      >
        {done ? (
          <div className="flex flex-col gap-4">
            <p className="text-small text-slate">Your cases, documents and form answers are gone, and you&apos;re signed out.</p>
            <div className="flex justify-end">
              <Link href="/" replace prefetch={false} className={appBtnPrimary} data-autofocus>
                Go to home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <p className="text-small text-slate">
              This deletes your saved cases, documents, form answers and plans. It can&apos;t be undone.
            </p>
            {hasPlan && (
              <p className="text-small text-slate">
                Your plan stops now. For a refund, email <span className="font-medium text-midnight">{supportEmail}</span> before you delete.
              </p>
            )}
            <div>
              <label htmlFor="delete-confirm" className={appFieldLabel}>
                Type <span className="font-semibold">{DELETE_WORD}</span> to confirm
              </label>
              <input
                id="delete-confirm"
                data-autofocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                disabled={busy}
                aria-describedby={error ? "delete-error" : undefined}
                className={`mt-2 ${appField}`}
              />
            </div>
            {error && (
              <FormMessage tone="error" id="delete-error">
                {error}
              </FormMessage>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setOpen(false)} disabled={busy} className={appBtnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={!ready || busy} className={appBtnDanger}>
                {busy && <Spinner className="size-3.5" />}
                {busy ? "Deleting…" : "Delete account"}
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
