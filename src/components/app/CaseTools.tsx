"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronRight, LifeBuoy } from "lucide-react";
import { CASE_TOOLS, type CaseTool } from "@/lib/case-tools";
import { Dialog } from "@/components/app/Dialog";
import { focusRing } from "@/lib/ui";

/** "Need help with your case?": a card that opens the list of official tools, the ones that fit this case first. */
export function CaseTools({ receipt, first }: { receipt: string; first: string[] }) {
  const [open, setOpen] = useState(false);
  const fitting = first.map((id) => CASE_TOOLS.find((t) => t.id === id)).filter((t): t is CaseTool => Boolean(t));
  const rest = CASE_TOOLS.filter((t) => !first.includes(t.id));
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center gap-3 rounded-xl border border-border bg-white p-4 text-left hover:border-slate/40 hover:bg-cloud ${focusRing}`}
      >
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
          <LifeBuoy className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-small font-semibold text-midnight">Need help with your case?</span>
          <span className="block text-small text-slate">Official USCIS tools for delays, appointments and requests</span>
        </span>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-slate" />
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Case tools"
        description={`Each link opens an official government page. Have your receipt number ready: ${receipt}`}
      >
        {fitting.length > 0 && <Group title="For this status" tools={fitting} />}
        <Group title={fitting.length ? "More tools" : "All tools"} tools={rest} />
      </Dialog>
    </>
  );
}

function Group({ title, tools }: { title: string; tools: CaseTool[] }) {
  return (
    <section className="mt-4 first:mt-0">
      <h3 className="text-caption font-medium text-slate">{title}</h3>
      <ul className="mt-1.5 divide-y divide-border overflow-hidden rounded-xl border border-border">
        {tools.map((t) => (
          <li key={t.id}>
            <a href={t.href} target="_blank" rel="noopener noreferrer" className={`flex items-start gap-3 bg-white p-3 hover:bg-cloud ${focusRing}`}>
              <span className="min-w-0 flex-1">
                <span className="block text-small font-semibold text-midnight">{t.name}</span>
                <span className="block text-small text-slate">{t.what}</span>
                {t.note && <span className="mt-0.5 block text-caption text-slate">{t.note}</span>}
                <span className="sr-only">(opens in a new tab)</span>
              </span>
              <ArrowUpRight aria-hidden className="mt-0.5 size-4 shrink-0 text-slate" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
