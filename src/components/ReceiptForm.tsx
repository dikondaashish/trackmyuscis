"use client";

import { signupStep } from "@/lib/signup-events";
import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, CircleCheck } from "lucide-react";
import { clearPendingReceipt, savePendingReceipt } from "@/lib/pending-receipt";
import { checkReceipt, type ReceiptCheck } from "@/lib/receipt";
import { btnPrimary, focusRing } from "@/lib/ui";

const nextLink = `inline-flex min-h-11 items-center gap-1.5 rounded text-small font-semibold text-blue ${focusRing}`;

/**
 * The receipt check. A valid number leads into saving the case here (the number rides along
 * in this tab, so nobody types it twice). `stacked` puts the button under the field for
 * narrow side panels.
 */
export function ReceiptForm({
  onResult,
  stacked = false,
}: {
  onResult?: (result: ReceiptCheck | null) => void;
  stacked?: boolean;
}) {
  const inputId = useId();
  const helpId = useId();
  const messageId = useId();
  const [value, setValue] = useState("");
  const [result, setLocal] = useState<ReceiptCheck | null>(null);

  function setResult(next: ReceiptCheck | null) {
    setLocal(next);
    onResult?.(next);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResult(checkReceipt(value));
  }

  const invalid = result?.ok === false;

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={inputId} className="block text-small font-semibold text-midnight">
        USCIS Receipt Number
      </label>
      <div className={`mt-2 flex flex-col gap-3 ${stacked ? "" : "sm:flex-row"}`}>
        <input
          id={inputId}
          name="receipt"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (result) setResult(null);
          }}
          placeholder="e.g. IOE0912345678"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          aria-invalid={invalid || undefined}
          aria-describedby={`${helpId} ${messageId}`}
          className="h-12 w-full min-w-0 rounded-lg border border-border bg-white px-4 text-body tabular-nums tracking-wide uppercase text-midnight placeholder:normal-case placeholder:tracking-normal placeholder:text-slate/70 transition-[border-color,box-shadow] duration-200 focus:border-blue focus:outline-none focus:ring-4 focus:ring-blue/15 aria-invalid:border-red aria-invalid:ring-red/10"
        />
        <button
          type="submit"
          className={`${btnPrimary} h-12 shrink-0 px-6`}
        >
          Track Case
          <ArrowRight aria-hidden className="size-4" />
        </button>
      </div>
      <p id={helpId} className="mt-2 text-small text-slate">
        3 letters and 10 digits, found at the top of your USCIS receipt notice (Form I‑797C).
      </p>

      {!result?.ok && !value.trim() && (
        <p className="text-small text-slate">
          No receipt handy?{" "}
          <Link href="/sign-up" onClick={() => { clearPendingReceipt(); signupStep("Add later"); }} className={nextLink}>
            Create a free account and add it later
          </Link>
        </p>
      )}
      <div id={messageId} aria-live="polite" className="text-small">
        {result?.ok === false && (
          <p key={result.error} className="swap mt-3 flex items-start gap-2 text-red">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {result.error}
          </p>
        )}
        {result?.ok === true && (
          <div key={result.receipt} className="swap mt-3 rounded-xl border border-teal/20 bg-teal/10 p-4 text-midnight">
            <p className="flex items-start gap-2">
              <CircleCheck aria-hidden className="pop mt-0.5 size-4 shrink-0 text-teal" style={{ animationDelay: "200ms" }} />
              <span>
                <span className="font-semibold tabular-nums">{result.receipt}</span> matches the receipt number format
                {result.office ? ` from ${result.office}` : ""}
                {result.fiscalYear ? `, received in fiscal year ${result.fiscalYear}` : ""}.
              </span>
            </p>
            <p className="mt-2 ml-6 text-slate">
              Save it in a free account to see its status. We check it with USCIS about once a day and keep the history.
            </p>
            <div className="mt-3 ml-6 flex flex-wrap items-center gap-x-6 gap-y-1">
              <Link href="/sign-up" onClick={() => { savePendingReceipt(result.receipt); signupStep("Save case"); }} className={btnPrimary}>
                Save my case for free
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/status-explained" className={nextLink}>
                What each status means
              </Link>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
