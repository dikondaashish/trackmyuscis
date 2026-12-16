"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EVAL_TITLES } from "@/lib/form-fill/i983";
import type { EmployerListItem } from "@/lib/form-fill/employer-server";
import { appCard, appPanel, focusRing } from "@/lib/ui";

const WHAT = { plan: "Training plan", mid: EVAL_TITLES.mid, final: EVAL_TITLES.final } as const;
const STATE = {
  open: { tone: "info", label: "Waiting for you" },
  sent: { tone: "success", label: "Sent back" },
  signed: { tone: "success", label: "Signed" },
  expired: { tone: "warning", label: "Link expired" },
} as const;

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Every I-983 students sent to the signed-in employer's email, in one list. */
export function EmployerList() {
  const [data, setData] = useState<{ email: string; items: EmployerListItem[] } | { error: string } | null>(null);

  useEffect(() => {
    void fetch("/api/forms/i-983/employer/list", { cache: "no-store" })
      .then(async (r) => ((await r.json().catch(() => ({}))) as { email?: string; items?: EmployerListItem[]; error?: string }))
      .then((d) => setData(d.items && d.email ? { email: d.email, items: d.items } : { error: d.error ?? "We couldn't load your students. Please try again." }))
      .catch(() => setData({ error: "Check your connection and try again." }));
  }, []);

  if (!data) return <Skeleton className="mt-5 h-40 w-full" />;
  if ("error" in data) {
    return (
      <div className={`${appPanel} mt-5`}>
        <FormMessage tone="error">{data.error}</FormMessage>
      </div>
    );
  }
  if (!data.items.length) {
    return (
      <div className={`${appPanel} mt-5`}>
        <p className="text-small font-semibold text-midnight">No forms yet</p>
        <p className="mt-0.5 text-small text-slate">When a student invites {data.email}, their Form I-983 shows here.</p>
      </div>
    );
  }

  const waiting = data.items.filter((i) => i.state === "open").length;
  return (
    <>
      <p className="mt-4 text-small text-slate">
        Sent to {data.email}. {waiting ? `${waiting} waiting for you.` : "Nothing waiting for you."}
      </p>
      <ul className={`${appCard} mt-3 divide-y divide-border`}>
        {data.items.map((i) => {
          const s = STATE[i.state];
          const body = (
            <>
              <span className="min-w-0">
                <span className="block truncate text-small font-semibold text-midnight">{i.studentName}</span>
                <span className="block text-caption text-slate">
                  {WHAT[i.purpose]} ·{" "}
                  {i.state === "signed" && i.signedAt
                    ? `Signed ${shortDate(i.signedAt)}`
                    : i.state === "sent" && i.finishedAt
                      ? `Sent back ${shortDate(i.finishedAt)}`
                      : i.state === "open"
                        ? `Open until ${shortDate(i.expiresAt)}`
                        : "Ask the student for a new link"}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                {i.state !== "expired" && <ArrowRight aria-hidden className="size-4 text-slate" />}
              </span>
            </>
          );
          return (
            <li key={i.id}>
              {i.state === "expired" ? (
                <div className="flex items-center justify-between gap-3 px-4 py-3">{body}</div>
              ) : (
                <Link href={`/dashboard/employer/${i.id}`} className={`flex min-h-14 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-cloud ${focusRing}`}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
