import { CalendarCheck, CalendarClock, Clock, Hourglass, Lock, RefreshCw, TrendingUp } from "lucide-react";
import { focusRing } from "@/lib/ui";
import { CountUp } from "@/components/app/charts/Pieces";
import { UnlockButton } from "@/components/app/Upgrade";

const ICONS = { clock: Clock, hourglass: Hourglass, calendar: CalendarCheck, chance: TrendingUp, updates: RefreshCw, forecast: CalendarClock };

export type SummaryTile = {
  key: string;
  icon: keyof typeof ICONS;
  label: string;
  /** A number to count up to, with its unit after it; or plain text such as a date. */
  value: { number: number; unit?: string; percent?: boolean } | { text: string };
  sub?: string;
  /** A paid number this case can show with a plan: its value is blurred out and the tile opens the plans. */
  locked?: boolean;
  /** What the plans pop-up calls a locked tile, when its label alone would read oddly there. */
  what?: string;
  /** The tile to read first (a soft blue tint). */
  accent?: boolean;
};

/**
 * The case at a glance, under its status: up to four numbers (the expected decision first, then
 * USCIS's own date, the time with USCIS and the chance of a decision soon), each with one short
 * line. All in one row when there is room, two to a row below that; on a phone the one to read
 * first takes a full row, and a tile left alone on its row fills it.
 */
export function CaseSummary({ tiles }: { tiles: SummaryTile[] }) {
  if (!tiles.length) return null;
  const n = tiles.length;
  const lead = Boolean(tiles[0].accent) && n >= 3;
  const cols = n >= 4 ? "xl:grid-cols-4" : n === 3 ? "xl:grid-cols-3" : "";
  const span = (i: number) => {
    if (n < 3) return "";
    const last = i === n - 1;
    const phone = lead ? i === 0 || (last && n % 2 === 0) : last && n % 2 === 1;
    const tablet = n % 2 === 1 && (lead ? i === 0 : last);
    return `${phone ? "max-sm:col-span-2" : ""} ${tablet ? "sm:max-xl:col-span-2" : ""}`;
  };
  return (
    <ul aria-label="This case at a glance" className={`stagger mt-3 grid grid-cols-2 gap-3 ${cols}`} style={{ "--stagger-base": "160ms" } as React.CSSProperties}>
      {tiles.map((t, i) => {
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
            <p className={`mt-2.5 text-h3 text-midnight ${t.locked ? "flex flex-wrap items-center gap-x-3 gap-y-1" : ""}`}>
              {t.locked ? (
                <>
                  {/* A plain shape, not the number: nothing of the paid value is in the page. */}
                  <span aria-hidden className="inline-block h-6 w-24 rounded-md bg-midnight/30 blur-[4px]" />
                  <span className="inline-flex items-center gap-1 text-small font-semibold text-blue">
                    <Lock aria-hidden className="size-3.5" />
                    Unlock
                  </span>
                </>
              ) : "number" in t.value ? (
                <>
                  <CountUp value={t.value.number} format={t.value.percent ? "pct" : "count"} />
                  {t.value.unit && <span className="ml-1 text-small font-normal text-slate">{t.value.unit}</span>}
                </>
              ) : (
                <span className="tabular-nums">{t.value.text}</span>
              )}
            </p>
            {t.sub && <p className="mt-1 max-w-prose text-caption text-slate">{t.sub}</p>}
          </>
        );
        const shell = `block h-full rounded-xl border p-3.5 sm:p-4 ${t.accent ? "border-blue/20 bg-ice" : "border-border bg-white"}`;
        return (
          <li key={t.key} className={`min-w-0 ${span(i)}`}>
            {t.locked ? (
              <UnlockButton
                what={t.what ?? t.label}
                className={`${shell} w-full cursor-pointer text-left transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-blue/40 hover:shadow-[0_10px_30px_-22px_rgb(16_34_61/0.5)] motion-reduce:hover:translate-y-0 ${focusRing}`}
              >
                {body}
              </UnlockButton>
            ) : (
              <div className={shell}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
