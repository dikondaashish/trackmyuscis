"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { checkReceipt } from "@/lib/receipt";
import type { ReplaceResult } from "@/lib/new-receipt";
import { replaceMyReceipt } from "@/app/(app)/dashboard/actions";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { appBtnPrimary, appBtnSecondary, appField, appFieldLabel, appLink } from "@/lib/ui";
import { Dialog } from "./Dialog";

/** Our page on replaced numbers: who has one and how to find it. */
export const NEW_NUMBER_HELP = "/dashboard/answers/did-my-uscis-receipt-number-change";

const MESSAGES: Record<Exclude<ReplaceResult, "replaced">, string> = {
  "not-eligible": "This case's number can't be replaced. Add the new number as a new case.",
  invalid: "The new number starts with IOE, followed by 10 digits.",
  "already-saved": "You already saved this number as another case.",
  "daily-limit": "You've tried a lot of receipt numbers today. Please try again tomorrow.",
  "not-found": "USCIS doesn't recognize this number. Check it and try again.",
  "wrong-form": "USCIS says this number is for a different form. Check it and try again.",
  failed: "We couldn't check this number with USCIS. Please try again later.",
};

/**
 * Under the receipt number of a case USCIS may have renumbered (mayHaveNewNumber): a quiet link
 * that opens a dialog to enter the new IOE number. The number is checked with USCIS first.
 */
export function ReplaceNumber({ caseId, receipt, hasPlan }: { caseId: string; receipt: string; hasPlan: boolean }) {
  const router = useRouter();
  const ids = { field: useId(), hint: useId(), msg: useId() };
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setOpen(false);
    setError(null);
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const check = checkReceipt(String(new FormData(e.currentTarget).get("receipt") ?? ""));
    if (!check.ok || check.prefix !== "IOE") return setError(MESSAGES.invalid);
    setBusy(true);
    const result = await replaceMyReceipt(caseId, check.receipt).catch((): ReplaceResult => "failed");
    setBusy(false);
    if (result !== "replaced") return setError(MESSAGES[result]);
    close();
    router.refresh();
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${appLink} cursor-pointer text-left`}>
        New number from USCIS?
      </button>
      <Dialog open={open} onClose={close} title="Enter the new number" description={`It replaces ${receipt} on this case.`}>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
          <div>
            <label htmlFor={ids.field} className={appFieldLabel}>
              New receipt number
            </label>
            <input
              id={ids.field}
              name="receipt"
              placeholder="e.g. IOE0912345678"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={20}
              data-autofocus
              required
              disabled={busy}
              aria-invalid={!!error || undefined}
              aria-describedby={`${ids.hint}${error ? ` ${ids.msg}` : ""}`}
              className={`${appField} mt-1.5 uppercase tabular-nums tracking-wide placeholder:normal-case placeholder:tracking-normal`}
            />
            <p id={ids.hint} className="mt-1.5 text-caption text-slate">
              The status and history will come from the new number.{hasPlan ? " Your plan stays on this case." : ""}
            </p>
          </div>
          <Link href={NEW_NUMBER_HELP} className={`${appLink} self-start`}>
            How to find your new number
          </Link>
          {error && (
            <FormMessage tone="error" id={ids.msg}>
              {error}
            </FormMessage>
          )}
          <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} disabled={busy} className={appBtnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={busy} className={appBtnPrimary}>
              {busy ? (
                <>
                  <Spinner />
                  Checking with USCIS…
                </>
              ) : (
                "Replace number"
              )}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
