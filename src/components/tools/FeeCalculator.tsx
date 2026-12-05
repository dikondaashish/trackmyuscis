"use client";

import { useId, useState } from "react";
import { card } from "@/lib/ui";
import { Points } from "./ToolBits";

export type FeeForm = {
  slug: string;
  form: string;
  label: string;
  fees: { label: string; amount: string }[];
  note?: string;
};

const dollars = (amount: string) => Number(amount.replace(/[^0-9.]/g, "")) || 0;
const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
/** Rows like "+ $600" are added on top of the base fee. */
const isAddOn = (amount: string) => amount.trim().startsWith("+");

/** Pick the forms you're filing and the fee that fits each; see the total. Fees from the USCIS Fee Schedule. */
export function FeeCalculator({ forms, edition }: { forms: FeeForm[]; edition: string }) {
  const id = useId();
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [addOns, setAddOns] = useState<Record<string, boolean>>({});

  const toggle = (slug: string) =>
    setPicked((p) => {
      const next = { ...p };
      if (slug in next) delete next[slug];
      else next[slug] = 0;
      return next;
    });

  const total = forms.reduce((sum, f) => {
    if (!(f.slug in picked)) return sum;
    const base = f.fees.filter((r) => !isAddOn(r.amount))[picked[f.slug]];
    const extras = f.fees.filter((r, i) => isAddOn(r.amount) && addOns[`${f.slug}-${i}`]);
    return sum + (base ? dollars(base.amount) : 0) + extras.reduce((s, r) => s + dollars(r.amount), 0);
  }, 0);

  return (
    <div className="grid gap-5">
      <div className={`${card} overflow-hidden`}>
        <fieldset className="p-5 sm:p-6">
          <legend className="float-left w-full text-body font-semibold text-midnight">Which forms are you filing?</legend>
          <div className="clear-both flex flex-wrap gap-2 pt-3">
            {forms.map((f) => {
              const on = f.slug in picked;
              return (
                <label
                  key={f.slug}
                  className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-body transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${
                    on ? "border-blue bg-ice text-midnight" : "border-border bg-white text-slate hover:bg-cloud"
                  }`}
                >
                  <input type="checkbox" checked={on} onChange={() => toggle(f.slug)} className="size-4 accent-blue" />
                  {f.form}
                </label>
              );
            })}
          </div>
        </fieldset>

        {forms
          .filter((f) => f.slug in picked)
          .map((f) => {
            const bases = f.fees.map((r, i) => ({ ...r, i })).filter((r) => !isAddOn(r.amount));
            const extras = f.fees.map((r, i) => ({ ...r, i })).filter((r) => isAddOn(r.amount));
            return (
              <fieldset key={f.slug} className="border-t border-border p-5 sm:p-6">
                <legend className="sr-only">{f.form} fee</legend>
                <p className="text-body font-semibold text-midnight" aria-hidden>
                  {f.form} <span className="font-normal text-slate">· {f.label}</span>
                </p>
                <div className="mt-3 grid gap-2">
                  {bases.map((r, n) => (
                    <label
                      key={r.i}
                      className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg border px-3 py-2 text-small transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${
                        picked[f.slug] === n ? "border-blue bg-ice" : "border-border hover:bg-cloud"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-midnight">
                        <input
                          type="radio"
                          name={`${id}-${f.slug}`}
                          checked={picked[f.slug] === n}
                          onChange={() => setPicked((p) => ({ ...p, [f.slug]: n }))}
                          className="size-4 shrink-0 accent-blue"
                        />
                        {r.label}
                      </span>
                      <span className="shrink-0 font-semibold text-midnight tabular-nums">{r.amount}</span>
                    </label>
                  ))}
                  {extras.map((r) => {
                    const key = `${f.slug}-${r.i}`;
                    return (
                      <label
                        key={key}
                        className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg border border-dashed border-border px-3 py-2 text-small hover:bg-cloud"
                      >
                        <span className="flex items-center gap-3 text-midnight">
                          <input
                            type="checkbox"
                            checked={!!addOns[key]}
                            onChange={(e) =>
                              setAddOns((a) => ({
                                ...a,
                                [key]: e.target.checked,
                              }))
                            }
                            className="size-4 shrink-0 accent-blue"
                          />
                          {r.label}
                        </span>
                        <span className="shrink-0 font-semibold text-midnight tabular-nums">{r.amount}</span>
                      </label>
                    );
                  })}
                </div>
                {f.note && <p className="mt-3 text-small text-slate">{f.note}</p>}
              </fieldset>
            );
          })}

        <div className="flex items-baseline justify-between gap-4 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
          <p className="text-body text-slate">Total</p>
          <p className="text-h3 text-midnight tabular-nums">{money(total)}</p>
        </div>
      </div>

      <div className={`${card} p-5 sm:p-6`}>
        <Points
          title="Good to know"
          items={[
            `From the USCIS Fee Schedule (Form G-1055), edition ${edition}. Fees change, so check the amount on the form's page before you pay.`,
            "Each form is paid separately. Some categories pay a different fee or none at all.",
          ]}
        />
      </div>
    </div>
  );
}
