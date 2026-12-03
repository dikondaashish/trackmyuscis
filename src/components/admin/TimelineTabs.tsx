import Link from "next/link";
import { focusRing } from "@/lib/ui";

/** The two timeline pages: what the daily run does, and the queue that waits for an admin. */
export function TimelineTabs({ current, waiting }: { current: "overview" | "review"; waiting: number }) {
  const tabs = [
    { id: "overview", href: "/admin/timelines", label: "How it's running" },
    { id: "review", href: "/admin/timelines/review", label: "Review queue", count: waiting },
  ] as const;
  return (
    <nav aria-label="Timelines" className="flex gap-1 border-b border-border">
      {tabs.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          aria-current={t.id === current ? "page" : undefined}
          className={`-mb-px inline-flex h-10 items-center gap-2 rounded-t-md border-b-2 px-3 text-small font-medium transition-colors duration-200 ${t.id === current ? "border-blue text-blue" : "border-transparent text-slate hover:text-midnight"} ${focusRing}`}
        >
          {t.label}
          {"count" in t && t.count > 0 && (
            <span className="rounded-full bg-amber/10 px-2 py-0.5 text-caption font-semibold text-amber tabular-nums">{t.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
