import { appCard } from "@/lib/ui";

/**
 * The one frame for every chart on the case page: a title with the legend or a badge on the
 * right, the headline number and one line on what it means, the chart, then a quiet footnote.
 * `wide` spans both columns of the chart grid.
 */
export function ChartCard({
  id,
  title,
  right,
  headline,
  sub,
  note,
  wide,
  className = "",
  children,
}: {
  id: string;
  title: string;
  right?: React.ReactNode;
  headline?: React.ReactNode;
  sub?: React.ReactNode;
  note?: React.ReactNode;
  wide?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`${appCard} flex min-w-0 flex-col p-4 transition-[border-color,box-shadow] duration-200 hover:border-slate/30 hover:shadow-[0_10px_30px_-22px_rgb(16_34_61/0.4)] sm:p-5 ${wide ? "xl:col-span-2" : ""} ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h3 id={`${id}-title`} className="text-small font-semibold text-midnight">
          {title}
        </h3>
        {right}
      </div>
      {headline && <div className="mt-2">{headline}</div>}
      {sub && <p className="mt-1 max-w-prose text-small text-slate">{sub}</p>}
      {children && <div className="mt-4 flex-1">{children}</div>}
      {note && <p className="mt-4 border-t border-border pt-3 text-caption text-slate">{note}</p>}
    </section>
  );
}

/** A big number with a small change chip beside it, for the top of a chart card. */
export function Headline({ children, chip }: { children: React.ReactNode; chip?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <p className="text-h3 text-midnight tabular-nums">{children}</p>
      {chip}
    </div>
  );
}

/** A small rounded chip: teal when the change is good for people waiting, amber when not. */
export function Chip({ tone, children }: { tone: "good" | "bad" | "info"; children: React.ReactNode }) {
  const tones = { good: "bg-teal/10 text-teal", bad: "bg-amber/10 text-amber", info: "bg-ice text-blue" };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 text-caption leading-5 font-medium tabular-nums ${tones[tone]}`}>{children}</span>;
}
