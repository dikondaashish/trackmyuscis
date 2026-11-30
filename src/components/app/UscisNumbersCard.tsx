import { ArrowDownRight, ArrowUpRight, Lock } from "lucide-react";
import { approvalRate, type QuarterRow, type UscisNumbers } from "@/lib/uscis-quarterly";
import { appBtnPrimary, appPanel } from "@/lib/ui";

const count = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const pct = (part: number) => `${Math.round(part * 100)}%`;
const pct1 = (part: number) => `${(part * 100).toFixed(1)}%`;

const C = {
  received: "#93B2EA",
  approved: "#087F79",
  denied: "#A85D11",
  line: "#285AC7",
  grid: "#DDE6F0",
  text: "#516176",
};

/**
 * USCIS's own quarterly counts for this kind of case across the U.S.: how many it approved and
 * denied, how many are still waiting, and whether it is keeping up with new filings. Everyone
 * sees the headline numbers; the charts and table come with a plan.
 */
export function UscisNumbersCard({ numbers, full }: { numbers: UscisNumbers; full: boolean }) {
  const quarters = numbers.quarters;
  const latest = quarters.at(-1)!;
  const before = quarters.at(-2);
  const rate = approvalRate(latest);
  const rateBefore = before ? approvalRate(before) : null;
  const decided = latest.approved !== null && latest.denied !== null ? latest.approved + latest.denied : null;
  const keepUp = decided !== null && latest.received ? decided / latest.received : null;

  return (
    <section aria-labelledby="uscis-numbers-title" className={appPanel}>
      <h3 id="uscis-numbers-title" className="text-caption font-medium text-slate">
        USCIS&apos;s own numbers
      </h3>
      <p className="mt-2 max-w-prose text-small text-slate">
        {numbers.covers}, across the U.S. From the data USCIS publishes each quarter, latest {latest.label}.
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Approval rate" value={rate === null ? "–" : pct1(rate)} tone>
          {rate !== null && rateBefore !== null && Math.abs(rate - rateBefore) >= 0.001 && (
            <Change up={rate > rateBefore} text={`${((rate - rateBefore) * 100).toFixed(1).replace("-", "")} pts vs ${before!.label}`} />
          )}
        </Tile>
        <Tile label="Decided in the quarter" value={decided === null ? "–" : count.format(decided)}>
          {latest.denied !== null && <span className="text-caption text-slate">{count.format(latest.denied)} denied</span>}
        </Tile>
        <Tile label="Waiting at USCIS" value={latest.pending === null ? "–" : count.format(latest.pending)}>
          {latest.pending !== null && before?.pending != null && (
            <Change up={latest.pending > before.pending} bad text={`${compact.format(Math.abs(latest.pending - before.pending))} vs ${before.label}`} />
          )}
        </Tile>
        <Tile label="Decided per 100 filed" value={keepUp === null ? "–" : String(Math.round(keepUp * 100))}>
          {keepUp !== null && <span className="text-caption text-slate">{keepUp >= 1 ? "Catching up" : "Falling behind"}</span>}
        </Tile>
      </dl>

      {full ? (
        <>
          <div className="mt-5">
            <h4 className="text-small font-semibold text-midnight">Filed and decided, by quarter</h4>
            <Bars quarters={quarters} />
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-slate">
              <Key color={C.received} label="Filed" />
              <Key color={C.approved} label="Approved" />
              <Key color={C.denied} label="Denied" />
            </ul>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h4 className="text-small font-semibold text-midnight">Waiting at USCIS</h4>
              <Line quarters={quarters} value={(q) => q.pending} format={(n) => compact.format(n)} />
            </div>
            <div>
              <h4 className="text-small font-semibold text-midnight">Approval rate</h4>
              <Line quarters={quarters} value={approvalRate} format={pct} percent />
            </div>
          </div>
          <details className="group mt-4">
            <summary className="inline-flex min-h-8 cursor-pointer list-none items-center rounded text-small font-medium text-blue underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">See the numbers</span>
              <span className="hidden group-open:inline">Hide the numbers</span>
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-small tabular-nums">
                <thead>
                  <tr className="text-caption text-slate">
                    <th scope="col" className="py-1.5 text-left font-medium">
                      Quarter
                    </th>
                    <th scope="col" className="py-1.5 text-right font-medium">
                      Filed
                    </th>
                    <th scope="col" className="py-1.5 text-right font-medium">
                      Approved
                    </th>
                    <th scope="col" className="py-1.5 text-right font-medium">
                      Denied
                    </th>
                    <th scope="col" className="py-1.5 text-right font-medium">
                      Waiting at end
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border border-t border-border">
                  {quarters.map((q) => (
                    <tr key={q.id}>
                      <th scope="row" className="py-1.5 text-left font-medium text-midnight">
                        {q.label}
                      </th>
                      {[q.received, q.approved, q.denied, q.pending].map((n, i) => (
                        <td key={i} className="py-1.5 text-right text-midnight">
                          {n === null ? "–" : count.format(n)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-cloud p-3 sm:flex-row sm:items-center">
          <p className="flex-1 text-small text-slate">
            <Lock aria-hidden className="mr-1 inline size-3.5 align-[-2px] text-slate" />
            Six quarters of filings, decisions and the waiting line as charts, with the full table.
          </p>
          <a href="#alerts-title" className={`${appBtnPrimary} shrink-0`}>
            Unlock
          </a>
        </div>
      )}
      <p className="mt-3 text-caption text-slate">
        Counts from USCIS&apos;s quarterly reports, as published. They cover everyone who filed this kind of case, not only cases we track.
      </p>
    </section>
  );
}

function Tile({ label, value, tone, children }: { label: string; value: string; tone?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`rounded-xl border p-3 ${tone ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
      <dt className="text-caption text-slate">{label}</dt>
      <dd className="mt-0.5 text-title text-midnight tabular-nums">{value}</dd>
      {children && <dd className="mt-0.5">{children}</dd>}
    </div>
  );
}

/** A change from last quarter. `bad` when going up is worse (a longer line). */
function Change({ up, bad, text }: { up: boolean; bad?: boolean; text: string }) {
  const good = bad ? !up : up;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-caption font-medium ${good ? "text-teal" : "text-amber"}`}>
      <Icon aria-hidden className="size-3" />
      <span>
        <span className="sr-only">{up ? "Up " : "Down "}</span>
        {text}
      </span>
    </span>
  );
}

function Key({ color, label }: { color: string; label: string }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <span aria-hidden className="size-2.5 rounded-sm" style={{ background: color }} />
      {label}
    </li>
  );
}

const BW = 600;
const BH = 190;
const PAD = { left: 44, right: 8, top: 10, bottom: 24 };

function niceMax(n: number) {
  if (n <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(n));
  return Math.ceil(n / step) * step;
}

/** Per quarter: a filed bar, and beside it a decided bar split into approved and denied. */
function Bars({ quarters }: { quarters: QuarterRow[] }) {
  const top = niceMax(Math.max(...quarters.flatMap((q) => [q.received ?? 0, (q.approved ?? 0) + (q.denied ?? 0)])));
  const y = (n: number) => PAD.top + (1 - n / top) * (BH - PAD.top - PAD.bottom);
  const slot = (BW - PAD.left - PAD.right) / quarters.length;
  const bar = Math.min(28, slot / 3);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg
        viewBox={`0 0 ${BW} ${BH}`}
        className="h-auto w-full min-w-[30rem]"
        role="img"
        aria-label="Filed, approved and denied cases by quarter. The table below has the numbers."
      >
        {[0, 0.5, 1].map((g) => (
          <g key={g}>
            <line x1={PAD.left} x2={BW - PAD.right} y1={y(top * g)} y2={y(top * g)} stroke={C.grid} />
            <text x={PAD.left - 6} y={y(top * g) + 4} textAnchor="end" fontSize={11} fill={C.text}>
              {compact.format(top * g)}
            </text>
          </g>
        ))}
        {quarters.map((q, i) => {
          const cx = PAD.left + slot * i + slot / 2;
          const approved = q.approved ?? 0;
          const denied = q.denied ?? 0;
          return (
            <g key={q.id}>
              {q.received !== null && (
                <rect x={cx - bar - 1} y={y(q.received)} width={bar} height={Math.max(0, y(0) - y(q.received))} rx={3} fill={C.received}>
                  <title>{`${q.label}: ${count.format(q.received)} filed`}</title>
                </rect>
              )}
              <rect x={cx + 1} y={y(approved)} width={bar} height={Math.max(0, y(0) - y(approved))} rx={3} fill={C.approved}>
                <title>{`${q.label}: ${count.format(approved)} approved`}</title>
              </rect>
              {denied > 0 && (
                <rect x={cx + 1} y={y(approved + denied)} width={bar} height={Math.max(0, y(approved) - y(approved + denied) - 2)} rx={3} fill={C.denied}>
                  <title>{`${q.label}: ${count.format(denied)} denied`}</title>
                </rect>
              )}
              <text x={cx} y={BH - 6} textAnchor="middle" fontSize={11} fill={C.text}>
                {q.label.replace(/ \d{2}(\d{2})$/, " ’$1")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const LW = 300;
const LH = 140;
const LP = { left: 40, right: 10, top: 12, bottom: 22 };

function Line({
  quarters,
  value,
  format,
  percent,
}: {
  quarters: QuarterRow[];
  value: (q: QuarterRow) => number | null;
  format: (n: number) => string;
  percent?: boolean;
}) {
  const points = quarters.map((q, i) => ({ q, i, v: value(q) })).filter((p): p is { q: QuarterRow; i: number; v: number } => p.v !== null);
  if (points.length < 2) return <p className="mt-2 text-small text-slate">Not enough quarters yet.</p>;
  const vs = points.map((p) => p.v);
  let lo = Math.min(...vs);
  let hi = Math.max(...vs);
  if (percent) {
    lo = Math.max(0, Math.floor((lo - 0.02) * 20) / 20);
    hi = Math.min(1, Math.ceil((hi + 0.02) * 20) / 20);
  } else {
    lo = 0;
    hi = niceMax(hi);
  }
  const x = (i: number) => LP.left + (i / (quarters.length - 1)) * (LW - LP.left - LP.right);
  const y = (v: number) => LP.top + (1 - (v - lo) / (hi - lo || 1)) * (LH - LP.top - LP.bottom);
  const d = points.map((p, k) => `${k ? "L" : "M"}${x(p.i)},${y(p.v)}`).join(" ");
  const last = points.at(-1)!;
  return (
    <svg
      viewBox={`0 0 ${LW} ${LH}`}
      className="mt-2 h-auto w-full"
      role="img"
      aria-label={`From ${format(points[0].v)} in ${points[0].q.label} to ${format(last.v)} in ${last.q.label}.`}
    >
      {[lo, (lo + hi) / 2, hi].map((g) => (
        <g key={g}>
          <line x1={LP.left} x2={LW - LP.right} y1={y(g)} y2={y(g)} stroke={C.grid} />
          <text x={LP.left - 6} y={y(g) + 4} textAnchor="end" fontSize={10} fill={C.text}>
            {format(g)}
          </text>
        </g>
      ))}
      <path d={d} fill="none" stroke={C.line} strokeWidth={2} strokeLinejoin="round" />
      {points.map((p) => (
        <circle key={p.q.id} cx={x(p.i)} cy={y(p.v)} r={p === last ? 4.5 : 3.5} fill={p === last ? "#10223D" : C.line} stroke="#FFFFFF" strokeWidth={2}>
          <title>{`${p.q.label}: ${format(p.v)}`}</title>
        </circle>
      ))}
      {[0, quarters.length - 1].map((i) => (
        <text key={i} x={x(i)} y={LH - 6} textAnchor={i ? "end" : "start"} fontSize={10} fill={C.text}>
          {quarters[i].label}
        </text>
      ))}
    </svg>
  );
}
