"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ReceiptForm } from "@/components/ReceiptForm";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  checkDate,
  cutoffAt,
  cutoffText,
  getCategory,
  getCountry,
  lineHref,
  lineName,
  monthName,
  USCIS_CHART,
  VB_CATEGORIES,
  VB_COUNTRIES,
  VB_FIRST,
  VB_LATEST,
  VB_MONTHS,
  type CategoryId,
  type Chart,
  type Check,
  type CountryId,
} from "@/lib/visa-bulletin";
import { card, field, fieldLabel } from "@/lib/ui";

const CHART_NAME: Record<Chart, string> = { final: "Final action date", filing: "Date for filing" };
const latest = monthName(VB_LATEST);
const first = monthName(VB_FIRST);

function Select({
  id,
  label,
  help,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={help ? `${id}-help` : undefined}
          className={`${field} cursor-pointer appearance-none pr-11`}
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate" />
      </div>
      {help && (
        <p id={`${id}-help`} className="mt-2 text-small text-slate">
          {help}
        </p>
      )}
    </div>
  );
}

/** One chart's answer: current or not, why, and how the date fared since January 2023. */
function ChartAnswer({ check, date }: { check: Check; date: string }) {
  const cut = check.cutoff;
  let why: string;
  if (cut === "C") why = "Every priority date is current in this line.";
  else if (cut === "U") why = "No visa numbers are available in this line this month, whatever the date.";
  else if (check.current) why = `Your date is earlier than the cut-off, ${cutoffText(cut)}.`;
  else if (check.gap) why = `The cut-off is ${cutoffText(cut)}, ${check.gap} before your date.`;
  else if (cut === date) why = `Your date is the cut-off itself. A date is current once the cut-off is later than it.`;
  else why = "This line has no cut-off this month.";
  const since =
    check.currentMonths === 0
      ? `Not current in any bulletin since ${first}.`
      : check.currentMonths === VB_MONTHS.length
        ? `Current in every bulletin since ${first}.`
        : `Current in ${check.currentMonths} of ${VB_MONTHS.length} bulletins since ${first}, first in ${monthName(check.firstCurrent!)}.`;
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-midnight">{CHART_NAME[check.chart]}</p>
        <StatusBadge tone={check.current ? "success" : "info"}>{check.current ? "Current" : "Not current yet"}</StatusBadge>
      </div>
      <p className="mt-1 text-small text-slate">{why}</p>
      <p className="mt-1 text-small text-slate">{since}</p>
    </div>
  );
}

/**
 * Pick a category and country, enter a priority date, and see whether it is current under the
 * newest bulletin's two charts, plus how it fared in every bulletin since January 2023. All of it
 * is worked out in the browser from the data on the page; the date is never sent anywhere.
 * On a line's own page the category and country are fixed, so only the date is asked.
 */
export function PriorityDateCheck({
  category: fixedCategory,
  country: fixedCountry,
  trackBeside = false,
  inApp = false,
}: {
  category?: CategoryId;
  country?: CountryId;
  /** The page already shows the receipt check beside this on desktop, so ours is for phones only. */
  trackBeside?: boolean;
  /** Inside the dashboard: no receipt check (they already track cases there) and no link out to the public line page. */
  inApp?: boolean;
}) {
  const categoryId = useId();
  const countryId = useId();
  const dateId = useId();
  const [categoryValue, setCategory] = useState<CategoryId>(fixedCategory ?? "EB2");
  const [countryValue, setCountry] = useState<CountryId>(fixedCountry ?? "india");
  const [date, setDate] = useState("");
  // Set when the date is typed (never during render, so the page can be prerendered).
  const [future, setFuture] = useState(false);

  const category = getCategory(categoryValue)!;
  const country = getCountry(countryValue)!;
  const fixed = fixedCategory !== undefined && fixedCountry !== undefined;

  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= "1970-01-01";
  const checks = valid && !future ? (["final", "filing"] as Chart[]).map((c) => checkDate(c, category.id, country.id, date)) : null;
  const uscisChart = category.family ? USCIS_CHART.family : USCIS_CHART.employment;
  const uscisMonth = monthName(USCIS_CHART.month);
  const byUscis = checks?.find((c) => c.chart === uscisChart);
  const href = lineHref(category.id, country.id);
  const onDark = `link-draw inline-flex min-h-11 items-center gap-1.5 rounded text-small font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`;
  const key = `${category.id}-${country.id}`;

  return (
    <div className={`${card} reveal grid overflow-hidden shadow-[0_24px_60px_-36px_rgb(16_34_61/0.4)] lg:grid-cols-2`}>
      <div className="grid content-start gap-4 p-5 sm:p-6">
        {!fixed && (
          <>
            <Select id={categoryId} label="Visa category" value={category.id} onChange={(v) => setCategory(v as CategoryId)}>
              <optgroup label="Family">
                {VB_CATEGORIES.filter((c) => c.family).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Employment">
                {VB_CATEGORIES.filter((c) => !c.family).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.name}
                  </option>
                ))}
              </optgroup>
            </Select>
            <Select
              id={countryId}
              label="Country of chargeability"
              help="Usually your country of birth, not your citizenship."
              value={country.id}
              onChange={(v) => setCountry(v as CountryId)}
            >
              {VB_COUNTRIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </>
        )}
        <div>
          <label htmlFor={dateId} className={fieldLabel}>
            Your priority date
          </label>
          <input
            id={dateId}
            type="date"
            value={date}
            min="1970-01-01"
            onChange={(e) => {
              const now = new Date();
              const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
              setDate(e.target.value);
              setFuture(e.target.value > today);
            }}
            aria-describedby={`${dateId}-help`}
            aria-invalid={future || undefined}
            className={`${field} mt-2`}
          />
          <p id={`${dateId}-help`} className="mt-2 text-small text-slate">
            Shown as &ldquo;Priority Date&rdquo; on your I-130 or I-140 receipt or approval notice (Form I-797). It stays in your
            browser.
          </p>
        </div>
      </div>

      <div aria-live="polite" className="bg-midnight p-5 text-white sm:p-6 lg:p-8">
        <p className="text-small text-ice/80">
          {lineName(category, country)} · {latest} bulletin
        </p>
        <dl key={key} className="swap mt-3 grid grid-cols-2 gap-4">
          {(["final", "filing"] as Chart[]).map((c) => (
            <div key={c}>
              <dt className="text-small text-ice/80">{CHART_NAME[c]}</dt>
              <dd className="mt-1 text-h3 text-white tabular-nums">{cutoffText(cutoffAt(c, category.id, country.id))}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-white/15 pt-4 text-small text-ice/80">
          For Form I-485 filed in {uscisMonth}, USCIS accepts the {uscisChart === "filing" ? "Dates for Filing" : "Final Action Dates"} chart
          for {category.family ? "family" : "employment"} categories.
        </p>

        {future && <p className="swap mt-4 rounded-xl bg-white p-4 text-small text-red">That date is in the future. Check the year.</p>}

        {checks && (
          <div key={`${key}-${date}`} className="swap mt-4 rounded-xl bg-white p-4 sm:p-5">
            <div className="divide-y divide-border">
              {checks.map((c) => (
                <ChartAnswer key={c.chart} check={c} date={date} />
              ))}
            </div>
            {byUscis && (
              <p className="mt-4 rounded-lg bg-cloud p-3 text-small text-midnight">
                {byUscis.current
                  ? `Under the chart USCIS accepts for ${uscisMonth}, your date is early enough to file Form I-485 this month, if you are in the U.S. and otherwise eligible.`
                  : `Under the chart USCIS accepts for ${uscisMonth}, your date isn't early enough to file Form I-485 this month.`}
              </p>
            )}
          </div>
        )}

        {/* Not keyed with the answer above, so a typed receipt number survives a changed date. */}
        {checks && !inApp && (
          <section aria-label="Track your case" className={`no-print mt-3 rounded-xl bg-white p-4 sm:p-5 ${trackBeside ? "lg:hidden" : ""}`}>
            <p className="text-body font-semibold text-midnight">Track your case while you wait</p>
            <p className="mt-1 mb-4 text-small text-slate">
              Save your I-130, I-140 or I-485 receipt number and we check its status with USCIS about once a day.
            </p>
            <ReceiptForm stacked />
          </section>
        )}

        {!fixed && !inApp && href && (
          <Link href={href} className={`mt-2 ${onDark}`}>
            {lineName(category, country)}: every bulletin since {first}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
