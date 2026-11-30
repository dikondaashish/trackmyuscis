import { CalendarCheck, Clock, Hourglass, Lock, RefreshCw, Sparkles, TrendingUp } from "lucide-react";
import { focusRing } from "@/lib/ui";
import { CountUp } from "@/components/app/charts/Pieces";

const ICONS = { clock: Clock, hourglass: Hourglass, calendar: CalendarCheck, chance: TrendingUp, updates: RefreshCw, spark: Sparkles };

export type SummaryTile = {
  key: string;
  icon: keyof typeof ICONS;
  label: string;
  /** A number to count up to, with its unit after it; or plain text such as a date. */
  value: { number: number; unit?: string; percent?: boolean } | { text: string };
  sub?: string;
  /** A paid number this case can show with a plan: the tile becomes an "Unlock" link. */
  locked?: boolean;
  /** The tile to read first (a soft blue tint). */
  accent?: boolean;
};

/**
 * The case at a glance, under its title: up to four numbers (time with USCIS, time in this
 * status, the expected decision and the chance of one soon), each with one short line.
 */
export function CaseSummary({ tiles }: { tiles: SummaryTile[] }) {
  if (!tiles.length) return null;
  return (
    <ul
      aria-label="This case at a glance"
      className={`stagger mt-5 grid grid-cols-2 gap-3 ${tiles.length >= 4 ? "lg:grid-cols-4" : tiles.length === 3 ? "lg:grid-cols-3" : ""}`}
    >
      {tiles.map((t) => {
        const Icon = ICONS[t.icon];
        const body = (
          <>
            <p className="flex items-center gap-2 text-caption font-medium text-slate">
              <span
                aria-hidden
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${t.accent ? "bg-white text-blue" : "bg-ice text-blue"}`}
              >
                <Icon className="size-3.5" />
              </span>
              {t.label}
            </p>
            <p className="mt-2.5 text-h3 text-midnight">
              {t.locked ? (
                <span className="inline-flex items-center gap-1.5 text-body font-semibold text-blue">
                  <Lock aria-hidden className="size-4" />
                  Unlock
                </span>
              ) : "number" in t.value ? (
                <>
                  <CountUp value={t.value.number} format={t.value.percent ? "pct" : "count"} />
                  {t.value.unit && <span className="ml-1 text-small font-normal text-slate">{t.value.unit}</span>}
                </>
              ) : (
                <span className="tabular-nums">{t.value.text}</span>
              )}
            </p>
            {t.sub && <p className="mt-0.5 text-caption text-slate">{t.sub}</p>}
          </>
        );
        const shell = `block h-full rounded-xl border p-3.5 sm:p-4 ${t.accent ? "border-blue/20 bg-ice" : "border-border bg-white"}`;
        return (
          <li key={t.key} className="min-w-0">
            {t.locked ? (
              <a
                href="#alerts-title"
                className={`${shell} transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-blue/40 hover:shadow-[0_10px_30px_-22px_rgb(16_34_61/0.5)] motion-reduce:hover:translate-y-0 ${focusRing}`}
              >
                {body}
              </a>
            ) : (
              <div className={shell}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
