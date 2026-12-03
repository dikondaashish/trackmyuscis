import { Lock } from "lucide-react";
import { ChartCard } from "@/components/app/charts/ChartCard";
import { UnlockButton } from "./Upgrade";

/** The outline drawn behind the blur: the kind of content the real part holds. */
export type GhostShape = "bars" | "line" | "rows" | "tiles" | "steps" | "ring" | "cards";

const BAR_HEIGHTS = [34, 48, 62, 86, 70, 96, 58, 44, 68, 52, 36, 46];
const ROW_WIDTHS = ["w-24", "w-20", "w-14", "w-16"];

/**
 * A stand-in drawn from plain shapes, never from the case's data: nothing of the paid part is in
 * the page, so there is nothing to read behind the blur.
 */
export function Ghost({ shape, n = 4 }: { shape: GhostShape; n?: number }) {
  const list = Array.from({ length: Math.max(1, Math.min(n, 6)) }, (_, i) => i);
  if (shape === "bars") {
    return (
      <div className="flex h-40 items-end gap-1.5 border-b border-border px-1 sm:gap-2">
        {BAR_HEIGHTS.map((h, i) => (
          <span key={i} className={`flex-1 rounded-t ${i === 5 ? "bg-blue/70" : i % 3 === 1 ? "bg-teal/40" : "bg-blue/30"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
    );
  }
  if (shape === "line") {
    return (
      <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="h-40 w-full">
        <path d="M0 104 C40 100 60 84 100 72 S160 50 200 38 S270 18 300 12 V120 H0 Z" className="fill-blue/15" />
        <path d="M0 104 C40 100 60 84 100 72 S160 50 200 38 S270 18 300 12" className="fill-none stroke-blue/70" strokeWidth="3" />
      </svg>
    );
  }
  if (shape === "tiles" || shape === "cards") {
    return (
      <div className={`grid gap-3 ${list.length > 1 ? "grid-cols-2" : ""} ${shape === "cards" && list.length > 2 ? "md:grid-cols-3" : ""}`}>
        {list.map((i) => (
          <div key={i} className={`rounded-xl border p-3 sm:p-4 ${i === 0 ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
            <span className="block h-3 w-24 max-w-full rounded bg-slate/40" />
            <span className="mt-3 block h-7 w-16 rounded-md bg-midnight/30" />
            {shape === "cards" && <span className="mt-3 block h-1.5 w-full rounded-full bg-blue/30" />}
            <span className="mt-3 block h-3 w-28 max-w-full rounded bg-slate/30" />
          </div>
        ))}
      </div>
    );
  }
  if (shape === "steps") {
    return (
      <div className="flex flex-col gap-2">
        {list.map((i) => (
          <div key={i} className="flex h-10 items-center gap-3 rounded-lg border border-border bg-white px-3">
            <span className="size-6 shrink-0 rounded-full bg-blue/30" />
            <span className={`h-3 rounded bg-midnight/35 ${i % 2 ? "w-1/2" : "w-2/3"}`} />
          </div>
        ))}
      </div>
    );
  }
  if (shape === "ring") {
    return (
      <div className="flex items-center gap-5">
        <span className="size-28 shrink-0 rounded-full border-[14px] border-blue/40 border-t-teal/50 border-r-blue/70" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {list.slice(0, 4).map((i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <span className={`h-3 rounded bg-midnight/35 ${i % 2 ? "w-2/5" : "w-3/5"}`} />
              <span className="h-3 w-10 rounded bg-slate/40" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="divide-y divide-border">
      {list.map((i) => (
        <div key={i} className="flex h-11 items-center justify-between gap-3">
          {ROW_WIDTHS.map((w, j) => (
            <span key={w} className={`h-3 rounded ${j === 3 ? "rounded-full bg-teal/40" : "bg-midnight/35"} ${w} ${j === 1 ? "max-sm:hidden" : ""}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * A paid part of the case page, for a case with no plan: the outline of what it holds, blurred,
 * with one line on what is inside and the button that opens the plans. The part's own title
 * stays readable above it; only the data is covered.
 */
export function Locked({
  what,
  text,
  children,
  className = "",
}: {
  /** The part's title, passed on to the pop-up. */
  what: string;
  /** One line on what the person will see once it's unlocked. */
  text: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative isolate min-h-48 overflow-hidden rounded-lg sm:min-h-40 ${className}`}>
      <div aria-hidden className="pointer-events-none opacity-80 blur-[5px] select-none">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center p-2">
        <div className="flex max-w-xs flex-col items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 text-center shadow-[0_12px_32px_-18px_rgb(16_34_61/0.45)]">
          <span aria-hidden className="flex size-7 items-center justify-center rounded-lg bg-ice text-blue">
            <Lock className="size-3.5" />
          </span>
          <p className="text-small text-midnight">{text}</p>
          <UnlockButton what={what}>
            Unlock<span className="sr-only">: {what}</span>
          </UnlockButton>
        </div>
      </div>
    </div>
  );
}

/** A whole chart card, locked: its real title and one line on what it shows, over a blurred outline. */
export function LockedChart({
  id,
  title,
  sub,
  text,
  shape,
  n,
  wide,
}: {
  id: string;
  title: string;
  sub?: React.ReactNode;
  text: string;
  shape: GhostShape;
  n?: number;
  wide?: boolean;
}) {
  return (
    <ChartCard id={id} title={title} sub={sub} wide={wide}>
      <Locked what={title} text={text}>
        <Ghost shape={shape} n={n} />
      </Locked>
    </ChartCard>
  );
}
