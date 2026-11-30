import type { OfficeCounts, OfficeNumbers } from "@/lib/field-office";
import { officeTitle } from "@/lib/field-office";
import { ChartCard, Chip } from "@/components/app/charts/ChartCard";
import { CountUp } from "@/components/app/charts/Pieces";

const count = new Intl.NumberFormat("en-US");
const pct1 = (part: number) => `${(part * 100).toFixed(1)}%`;

const rate = (c: OfficeCounts) => (c.approved !== null && c.denied !== null && c.approved + c.denied > 0 ? c.approved / (c.approved + c.denied) : null);
/** Cases decided in the quarter for every 100 waiting at its end: how fast the line is worked through. */
const pace = (c: OfficeCounts) => (c.approved !== null && c.denied !== null && c.pending ? ((c.approved + c.denied) / c.pending) * 100 : null);

/**
 * The case's own field office in USCIS's newest quarterly office report: filed, approved, denied
 * and waiting, then the approval rate and pace next to the whole country.
 */
export function OfficeNumbersCard({ numbers }: { numbers: OfficeNumbers }) {
  const { here, us, office } = numbers;
  const name = office.name;
  const paceHere = pace(here);
  const paceUs = pace(us);
  const compare = [
    { label: "Approval rate", hint: "Approved out of everything decided", here: rate(here), us: rate(us), text: (v: number) => pct1(v), max: 1 },
    {
      label: "Decided per 100 waiting",
      hint: "Cases decided in the quarter for every 100 still waiting at its end",
      here: paceHere,
      us: paceUs,
      text: (v: number) => (v < 10 ? v.toFixed(1) : String(Math.round(v))),
      max: null,
    },
  ].filter((m) => m.here !== null && m.us !== null) as {
    label: string;
    hint: string;
    here: number;
    us: number;
    text: (v: number) => string;
    max: number | null;
  }[];
  const verdict =
    paceHere === null || paceUs === null
      ? null
      : paceHere < paceUs * 0.75
        ? `${name} is working through its line more slowly than USCIS as a whole.`
        : paceHere > paceUs * 1.25
          ? `${name} is working through its line faster than USCIS as a whole.`
          : `${name} is working through its line at about the same pace as USCIS as a whole.`;
  const hidden = [here.received, here.approved, here.denied, here.pending].some((n) => n === null);
  const tiles = [
    { label: "Filed", value: here.received },
    { label: "Approved", value: here.approved },
    { label: "Denied", value: here.denied },
    { label: "Waiting at the end", value: here.pending },
  ];

  return (
    <ChartCard
      id="office-numbers"
      wide
      title={`Your field office: ${officeTitle(office)}`}
      right={<Chip tone="info">{numbers.label}</Chip>}
      sub={`${numbers.covers}, at this office, from the report USCIS publishes for each field office every quarter.`}
      note={`Counts as USCIS published them${hidden ? ". A dash is a count USCIS leaves out because it is very small" : ""}. Cases can move between offices, so the numbers are a guide to how busy the office is, not a date for your case.`}
    >
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-border bg-white p-3">
            <dt className="text-caption text-slate">{t.label}</dt>
            <dd className="mt-0.5 text-h3 text-midnight tabular-nums">{t.value === null ? "–" : <CountUp value={t.value} />}</dd>
          </div>
        ))}
      </dl>

      {compare.length > 0 && (
        <div className="mt-4 rounded-xl border border-border p-3 sm:p-4">
          <p className="text-small font-semibold text-midnight">{name} next to the whole country</p>
          {verdict && <p className="mt-0.5 text-caption text-slate">{verdict}</p>}
          <dl className="mt-3 grid gap-4 sm:grid-cols-2">
            {compare.map((m) => {
              const top = m.max ?? Math.max(m.here, m.us) * 1.15;
              return (
                <div key={m.label}>
                  <dt className="text-caption text-slate" title={m.hint}>
                    {m.label}
                  </dt>
                  <dd className="mt-1.5 flex flex-col gap-2">
                    {[
                      { who: name, v: m.here, color: "bg-blue" },
                      { who: "All of USCIS", v: m.us, color: "bg-slate/40" },
                    ].map((row) => (
                      <div key={row.who} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-2 text-small">
                        <span className="truncate text-slate">{row.who}</span>
                        <span className="h-2 overflow-hidden rounded-full bg-cloud">
                          <span className={`block h-full rounded-full ${row.color}`} style={{ width: `${Math.max(2, (row.v / top) * 100)}%` }} />
                        </span>
                        <span className="text-right font-semibold text-midnight tabular-nums">{m.text(row.v)}</span>
                      </div>
                    ))}
                  </dd>
                  <dd className="mt-1 text-caption text-slate">{m.hint}.</dd>
                </div>
              );
            })}
          </dl>
          {us.pending !== null && here.pending !== null && (
            <p className="mt-3 text-caption text-slate">
              Across the U.S., {count.format(us.pending)} of these cases were waiting at the end of {numbers.label}.
            </p>
          )}
        </div>
      )}
    </ChartCard>
  );
}
