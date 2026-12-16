import Link from "next/link";
import { ArrowUpRight, BookOpen, Calendar, CalendarCheck, Clock, FilePen, FileText, GraduationCap, ListChecks, Scale } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FORMS } from "@/lib/content";
import { STATUS_DETAIL_PAGES } from "@/lib/statuses";
import { getPtForm, inMonths, PT_CHECKED } from "@/lib/processing-times";
import { CIVICS_CHECKED, poolFor, rulesFor } from "@/lib/civics";
import { OPT_RULES } from "@/lib/opt-dates";
import { EARLY_DAYS, PATHS } from "@/lib/naturalization";
import { cutoffAt, cutoffText, getLine, lineName, monthName, VB_LATEST } from "@/lib/visa-bulletin";
import { longDate } from "@/lib/seo";
import { btnSecondary, card, cardArrow, cardLift } from "@/lib/ui";
import { PUBLIC_TOOLS } from "@/lib/public-tools";
import { CountUp, InView } from "@/components/home/motion";
import { delay } from "@/components/home/delay";

/*
 * The free tools, one card each, with a small picture built from the tool's own live data
 * (processing times, Visa Bulletin dates, civics rules), so every number on a card is real.
 */

/** The shortest and longest office time for a form's first category, in whole months. */
function timeRange(slug: string) {
  const pt = getPtForm(slug);
  const offices = pt?.categories[0]?.offices ?? [];
  if (!pt || !offices.length) return null;
  const months = offices.map(inMonths);
  return { form: pt.form.form, min: Math.max(1, Math.round(Math.min(...months))), max: Math.max(1, Math.round(Math.max(...months))) };
}

function TimesPicture() {
  const rows = ["n-400", "i-485", "i-765"].flatMap((s) => timeRange(s) ?? []);
  const top = Math.max(...rows.map((r) => r.max), 1);
  return (
    <div className="space-y-2.5">
      {rows.map((r) => (
        <div key={r.form} className="grid grid-cols-[3.25rem_1fr_auto] items-center gap-3 text-caption">
          <span className="font-semibold text-midnight">{r.form}</span>
          <span className="relative h-1.5 rounded-full bg-border">
            <span
              className="mo-grow-x absolute inset-y-0 rounded-full bg-blue"
              style={{ left: `${(r.min / top) * 100}%`, width: `${Math.max(4, ((r.max - r.min) / top) * 100)}%`, ...delay(200 + rows.indexOf(r) * 150) }}
            />
          </span>
          <span className="text-slate tabular-nums">
            {r.min === r.max ? r.min : `${r.min}–${r.max}`} mo
          </span>
        </div>
      ))}
    </div>
  );
}

function StatusesPicture() {
  return (
    <div className="flex flex-wrap gap-1.5">
      {(
        [
          ["info", "Case Was Received"],
          ["warning", "Request for Evidence"],
          ["success", "Case Was Approved"],
        ] as const
      ).map(([tone, label], i) => (
        <span key={label} className="mo-pop" style={delay(200 + i * 160)}>
          <StatusBadge tone={tone}>{label}</StatusBadge>
        </span>
      ))}
    </div>
  );
}

function BulletinPicture() {
  const lines = ["eb2-india", "eb3-india", "eb2-china"].flatMap((s) => getLine(s) ?? []);
  return (
    <dl className="divide-y divide-border rounded-lg border border-border bg-cloud text-caption">
      {lines.map((l, i) => (
        <div key={l.slug} className="mo-rise flex justify-between gap-3 px-3 py-1.5" style={delay(200 + i * 120)}>
          <dt className="text-slate">{lineName(l.category, l.country)}</dt>
          <dd className="font-semibold text-midnight tabular-nums">{cutoffText(cutoffAt("final", l.category.id, l.country.id))}</dd>
        </div>
      ))}
    </dl>
  );
}

function Window({ from, to, label }: { from: string; to: string; label: string }) {
  return (
    <div>
      <div className="flex h-7 items-center overflow-hidden rounded-lg border border-border bg-cloud text-caption">
        <span className="mo-grow-x flex h-full flex-1 items-center bg-teal/10 px-2 font-semibold text-teal" style={delay(250)}>
          {from}
        </span>
        <span className="flex h-full flex-1 items-center justify-end px-2 text-slate">{to}</span>
      </div>
      <p className="mt-1.5 text-caption text-slate">{label}</p>
    </div>
  );
}

const civics = rulesFor("2025");

type Tool = {
  href: string;
  title: string;
  line: string;
  icon: React.ComponentType<{ className?: string }>;
  picture: React.ReactNode;
};

const TOOLS: Tool[] = [
  {
    href: "/processing-times",
    title: "USCIS processing times",
    line: `How long each form takes at every office, from USCIS's own numbers. Updated ${longDate(PT_CHECKED)}.`,
    icon: Clock,
    picture: <TimesPicture />,
  },
  {
    href: "/status-explained",
    title: "What your case status means",
    line: `${STATUS_DETAIL_PAGES.length} USCIS statuses in plain English, with what to do and what usually comes next.`,
    icon: BookOpen,
    picture: <StatusesPicture />,
  },
  {
    href: "/visa-bulletin",
    title: "Priority date checker",
    line: `See if your green card date is current in the ${monthName(VB_LATEST)} Visa Bulletin.`,
    icon: CalendarCheck,
    picture: <BulletinPicture />,
  },
  {
    href: "/opt-date-calculator",
    title: "OPT date calculator",
    line: `Your filing window, OPT dates and every STEM OPT deadline from your program end date.`,
    icon: Calendar,
    picture: <Window from={`${OPT_RULES.fileBefore} days before`} to={`${OPT_RULES.fileAfter} days after`} label="When you can file, around your program end date" />,
  },
  {
    href: "/citizenship-date-calculator",
    title: "Citizenship date calculator",
    line: `The first day you can send Form N‑400, with trips abroad counted the way USCIS counts them.`,
    icon: ListChecks,
    picture: (
      <Window
        from={`${EARLY_DAYS} days early`}
        to={`${PATHS["5"].years} or ${PATHS["3"].years} years`}
        label={`File up to ${EARLY_DAYS} days before you reach ${PATHS["5"].years} years (${PATHS["3"].years} if married to a citizen)`}
      />
    ),
  },
  {
    href: "/citizenship-test",
    title: "Citizenship test practice",
    line: `All ${poolFor("2025").length} civics questions, with current officials checked ${longDate(CIVICS_CHECKED)}.`,
    icon: GraduationCap,
    picture: (
      <div className="flex items-center gap-3">
        <span className="relative flex size-12 shrink-0 items-center justify-center text-small font-semibold text-teal tabular-nums">
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden>
            <circle cx="24" cy="24" r="20" fill="none" stroke="var(--border)" strokeWidth="4" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="var(--brand-teal)"
              strokeWidth="4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${civics.pass / civics.asked} 1`}
              className="mo-fade"
              style={delay(300)}
            />
          </svg>
          <CountUp value={civics.pass} delay={300} />/{civics.asked}
        </span>
        <span className="text-caption text-slate">
          {civics.asked} questions asked, {civics.pass} right to pass, like the real interview
        </span>
      </div>
    ),
  },
  {
    href: "/forms",
    title: "USCIS form guides",
    line: `${FORMS.length} forms with fees, who files, what to send and the steps from receipt to decision.`,
    icon: FileText,
    picture: (
      <div className="flex flex-wrap gap-1.5">
        {FORMS.slice(0, 6).map((f, i) => (
          <span key={f.slug} className="mo-pop rounded-md border border-border bg-cloud px-2 py-1 text-caption font-semibold text-midnight transition-colors group-hover:border-blue/30" style={delay(150 + i * 70)}>
            {f.form}
          </span>
        ))}
      </div>
    ),
  },
  {
    href: "/lawyers",
    title: "Find an immigration lawyer",
    line: "Licensed lawyers and accredited representatives, each license checked by a person before listing.",
    icon: Scale,
    picture: (
      <div className="flex items-center gap-2 text-caption text-slate">
        <span className="flex size-7 items-center justify-center rounded-full bg-ice text-blue">
          <Scale className="size-3.5" />
        </span>
        License checked by hand
      </div>
    ),
  },
];

export function ToolGrid() {
  return (
    <>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <InView as="li" key={t.href}>
            <Link href={t.href} className={`flex h-full flex-col p-5 sm:p-6 ${cardLift}`}>
              <div className="flex items-start justify-between gap-4">
                <span aria-hidden className="flex size-11 items-center justify-center rounded-xl bg-ice text-blue transition-[background-color,color,rotate] duration-300 group-hover:-rotate-6 group-hover:bg-blue group-hover:text-white">
                  <t.icon className="size-5" />
                </span>
                <span aria-hidden className={cardArrow}>
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
              <h3 className="mt-5 text-title text-midnight transition-colors duration-200 group-hover:text-blue">{t.title}</h3>
              <p className="mt-1.5 text-small text-slate">{t.line}</p>
              <div className="mt-auto pt-5">{t.picture}</div>
            </Link>
          </InView>
        ))}
      </ul>
      <FormFillBand />
    </>
  );
}

/** The form fill, under the grid: it needs an account, unlike the tools above, and covers two forms. */
function FormFillBand() {
  return (
    <InView className={`${card} mt-4 flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between`}>
      <div className="flex items-start gap-4">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ice text-blue">
          <FilePen className="size-5" />
        </span>
        <div>
          <h3 className="text-title text-midnight">Fill in your form online</h3>
          <p className="mt-1.5 text-small text-slate">Answer plain questions and download the official form filled in. Free with an account.</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
        <Link href={PUBLIC_TOOLS.formFill.path} className={btnSecondary}>
          Form I-765 (work permit)
        </Link>
        <Link href={PUBLIC_TOOLS.i983Fill.path} className={btnSecondary}>
          Form I-983 (STEM OPT)
        </Link>
      </div>
    </InView>
  );
}
