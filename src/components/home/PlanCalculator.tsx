"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PASS_MONTHS, PLANS, planPrice } from "@/lib/billing/plans";
import { InView, useReducedMotion } from "@/components/home/motion";
import { delay } from "@/components/home/delay";
import { btnPrimary, btnSecondary, focusRing, textLink } from "@/lib/ui";

/*
 * Every plan side by side, with what each costs per day of waiting. The visitor sets how long
 * their case takes (6 months to start); the numbers glide to the new values. Prices come from
 * PLANS, so they never drift from Stripe's.
 */

const DAYS_PER_MONTH = 365.25 / 12;

/** 8.2 → "8.2¢", 19.7 → "20¢", 49 → "49¢", 120 → "$1.20". */
function perDay(cents: number) {
  if (cents >= 100) return `$${(cents / 100).toFixed(2)}`;
  if (cents >= 10) return `${Math.round(cents)}¢`;
  return `${cents.toFixed(1)}¢`;
}
const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** A number that glides from its last value to the new one. */
function Glide({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce !== false) {
      from.current = value;
      return;
    }
    const start = from.current;
    const t0 = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 450);
      const v = start + (value - start) * (1 - Math.pow(1 - p, 3));
      setN(v);
      from.current = v;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduce]);
  return <span className="tabular-nums">{format(reduce !== false ? value : n)}</span>;
}

const PLAN_ADDS = [
  "An email as soon as USCIS changes the status",
  "Our estimate of when a decision is likely, from real decided cases like yours, where we have enough of them",
  "The most recent decisions for cases like yours, with days and outcome",
  "If the case runs late: the steps that usually help, with letters to copy",
];

export function PlanCalculator() {
  const id = useId();
  const [months, setMonths] = useState(6);
  const days = months * DAYS_PER_MONTH;
  const passTotal = PLANS.pass.cents;
  const monthlyTotal = PLANS.monthly.cents * months;
  const familyEach = PLANS.family.cents / PLANS.family.cases;
  const cheapest = passTotal <= monthlyTotal ? "pass" : "monthly";

  const plans = [
    {
      id: "pass" as const,
      name: PLANS.pass.name,
      price: planPrice("pass"),
      unit: "once per case",
      day: passTotal / days,
      dayNote: "a day",
      total: <>Covers one case until USCIS decides it, up to {PASS_MONTHS} months.</>,
    },
    {
      id: "monthly" as const,
      name: PLANS.monthly.name,
      price: planPrice("monthly"),
      unit: "a month",
      day: monthlyTotal / days,
      dayNote: "a day",
      total: (
        <>
          <Glide value={monthlyTotal} format={dollars} /> over {months} {months === 1 ? "month" : "months"}. Stops once USCIS decides the case.
        </>
      ),
    },
    {
      id: "family" as const,
      name: PLANS.family.name,
      price: planPrice("family"),
      unit: `for ${PLANS.family.cases} cases`,
      day: familyEach / days,
      dayNote: "a day per case",
      total: <>{dollars(familyEach)} a case, for a family with several cases.</>,
    },
  ];

  return (
    <InView>
      {/* How long the case takes. */}
      <div className="mo-rise rounded-2xl border border-border bg-cloud p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label htmlFor={id} className="text-body text-midnight">
            If your case takes
            <span className="mx-2 inline-block min-w-[6.5rem] text-h2 text-blue tabular-nums">
              {months} {months === 1 ? "month" : "months"}
            </span>
          </label>
          <span className="text-small text-slate tabular-nums">about {Math.round(days)} days of waiting</span>
        </div>
        <input
          id={id}
          type="range"
          min={1}
          max={PASS_MONTHS}
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
          style={{ "--fill": `${((months - 1) / (PASS_MONTHS - 1)) * 100}%` } as React.CSSProperties}
          className={`mt-4 h-11 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-blue [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--brand-blue)_var(--fill),var(--border)_var(--fill))] [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--brand-blue)_var(--fill),var(--border)_var(--fill))] [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgb(16_34_61/0.3)] [&::-webkit-slider-thumb]:transition-[scale] hover:[&::-webkit-slider-thumb]:scale-110 ${focusRing}`}
        />
        <div className="flex justify-between text-caption text-slate">
          <span>1 month</span>
          <span>{PASS_MONTHS} months</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Free */}
        <div className="mo-rise flex flex-col rounded-2xl border border-border bg-white p-5 sm:p-6" style={delay(100)}>
          <h3 className="text-title text-midnight">Free account</h3>
          <p className="mt-2 text-h1 text-midnight tabular-nums">$0</p>
          <p className="text-small text-slate">No card needed</p>
          <ul className="mt-5 space-y-2.5 text-small text-midnight">
            {["Every saved case's status, checked about once a day", "Status history and the steps ahead", "USCIS's estimate, and whether you're past it"].map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
                {f}
              </li>
            ))}
          </ul>
          <Link href="/sign-up" className={`mt-6 md:mt-auto ${btnSecondary}`}>
            Create a free account
          </Link>
        </div>

        {plans.map((p, i) => {
          const best = p.id === cheapest;
          return (
            <div
              key={p.id}
              style={delay(180 + i * 80)}
              className={`mo-rise relative flex flex-col rounded-2xl border p-5 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 sm:p-6 ${
                best ? "border-blue bg-ice shadow-[0_24px_48px_-32px_rgb(40_90_199/0.6)]" : "border-border bg-white hover:border-blue/40"
              }`}
            >
              <span
                className={`absolute -top-3 left-5 rounded-full bg-blue px-2.5 py-1 text-caption font-semibold text-white transition-[opacity,scale] duration-300 ${best ? "opacity-100" : "scale-90 opacity-0"}`}
                aria-hidden={!best}
              >
                Lowest cost for one case
              </span>
              <h3 className="text-title text-midnight">{p.name}</h3>
              <p className="mt-2 text-h1 text-midnight tabular-nums">
                {p.price} <span className="text-small font-normal text-slate">{p.unit}</span>
              </p>
              <div className="mt-4 rounded-xl border border-border bg-white px-4 py-3">
                <p className="text-h2 text-blue">
                  <Glide value={p.day} format={perDay} />
                </p>
                <p className="text-small text-slate">{p.dayNote} over {Math.round(days)} days</p>
              </div>
              <p className="mt-4 text-small text-slate">{p.total}</p>
            </div>
          );
        })}
      </div>

      {/* What any plan adds. */}
      <div className="mo-rise mt-4 flex flex-col gap-6 rounded-2xl border border-border bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between" style={delay(400)}>
        <div>
          <h3 className="text-title text-midnight">Every plan adds</h3>
          <ul className="mt-3 grid gap-x-8 gap-y-2 text-small text-midnight sm:grid-cols-2">
            {PLAN_ADDS.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-blue" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/pricing" className={btnPrimary}>
            See plans
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link href="/estimates" className={textLink}>
            How estimates work
          </Link>
        </div>
      </div>
    </InView>
  );
}
