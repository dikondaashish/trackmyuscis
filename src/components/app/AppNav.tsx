"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRightLeft,
  BookOpen,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  CalendarSearch,
  CalendarX,
  ClipboardCheck,
  ClipboardPen,
  Clock,
  FileSearch,
  FilePen,
  FileText,
  FolderLock,
  Gauge,
  GraduationCap,
  Hourglass,
  LayoutList,
  Luggage,
  Plane,
  Receipt,
  RefreshCw,
  Scale,
  Shuffle,
  Users,
  UsersRound,
} from "lucide-react";
import { focusRing } from "@/lib/ui";
import { VISA_STATUSES, type VisaStatus } from "@/lib/visa-status";

const MAIN = [
  { href: "/dashboard", label: "Cases", icon: LayoutList, match: (p: string) => p === "/dashboard" || p.startsWith("/dashboard/cases") },
  { href: "/dashboard/documents", label: "Documents", icon: FolderLock, match: (p: string) => p.startsWith("/dashboard/documents") },
  { href: "/dashboard/lawyers", label: "Find a lawyer", icon: Scale, match: (p: string) => p.startsWith("/dashboard/lawyers") },
];

const under = (base: string) => (p: string) => p === base || p.startsWith(`${base}/`);

// Calculators and checkers, each a dashboard page. `for` lists the statuses it suits: the
// sidebar shows only those (H-4 spouses share the H-1B worker's green card priority date).
const ALL: VisaStatus[] = VISA_STATUSES.map((s) => s.value);
const tool = (slug: string, label: string, icon: NavLink["icon"], forStatuses: VisaStatus[]) => ({
  href: `/dashboard/${slug}`,
  label,
  icon,
  match: under(`/dashboard/${slug}`),
  for: forStatuses,
});

const TOOLS = [
  tool("opt-dates", "OPT dates", CalendarClock, ["f1", "f1-opt", "f1-stem-opt"]),
  tool("stem-check", "STEM degree check", GraduationCap, ["f1", "f1-opt"]),
  tool("cpt", "CPT counter", BookOpenCheck, ["f1"]),
  tool("opt-unemployment", "Unemployment days", CalendarX, ["f1-opt", "f1-stem-opt"]),
  tool("cap-gap", "Cap-gap dates", ArrowRightLeft, ["f1-opt", "f1-stem-opt"]),
  tool("h1b-six-years", "H-1B 6-year limit", CalendarRange, ["h1b"]),
  tool("l1-limit", "L-1 time limit", CalendarDays, ["l1"]),
  tool("h4-ead", "H-4 EAD", BriefcaseBusiness, ["h4"]),
  tool("grace-period", "60-day grace period", Hourglass, ["h1b", "h4", "l1", "o1"]),
  tool("visa-bulletin", "Priority date", CalendarSearch, ["h1b", "h4", "l1", "o1", "gc-pending"]),
  tool("green-card-wait", "Green card wait", Gauge, ["h1b", "h4", "l1", "o1", "gc-pending"]),
  tool("ead-renewal", "Work & travel permits", Plane, ["gc-pending"]),
  tool("job-change", "Job change check", Shuffle, ["h1b", "gc-pending"]),
  tool("cspa", "Child age-out", Users, ["h1b", "h4", "gc-pending"]),
  tool("green-card-renewal", "Green card renewal", RefreshCw, ["gc-holder"]),
  tool("travel-check", "Travel abroad check", Luggage, ["gc-holder"]),
  tool("family-category", "Family category", UsersRound, ["gc-holder", "other"]),
  tool("citizenship-date", "Citizenship date", CalendarCheck, ["gc-holder"]),
  tool("citizenship-test", "Citizenship test", ClipboardCheck, ["gc-holder"]),
  tool("form-fill/i-765", "Fill in Form I-765", FilePen, ["f1", "f1-opt", "f1-stem-opt", "h4", "gc-pending"]),
  tool("form-fill/i-983", "STEM OPT training plan", ClipboardPen, ["f1-opt", "f1-stem-opt"]),
  tool("fees", "Fee calculator", Receipt, ALL),
];

/** Only the tools that suit this status; none for a status no tool fits yet. */
function toolsFor(status: VisaStatus | null | undefined): NavLink[] {
  return status ? TOOLS.filter((t) => t.for.includes(status)) : [];
}

// Reference pages open inside the dashboard (copies of the public pages).
const GUIDES = [
  { href: "/dashboard/statuses", label: "Case statuses", icon: BookOpen, match: under("/dashboard/statuses") },
  { href: "/dashboard/processing-times", label: "Processing times", icon: Clock, match: under("/dashboard/processing-times") },
  { href: "/dashboard/answers", label: "Common questions", icon: FileSearch, match: under("/dashboard/answers") },
  { href: "/dashboard/forms", label: "USCIS forms", icon: FileText, match: under("/dashboard/forms") },
];

type NavLink = { href: string; label: string; icon: typeof LayoutList; match: (p: string) => boolean };

function NavList({ links, pathname, onNavigate }: { links: NavLink[]; pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {links.map(({ href, label, icon: Icon, match }) => {
        const active = match(pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`${item} ${active ? "bg-ice text-midnight" : "text-slate hover:bg-cloud hover:text-midnight"}`}
            >
              <Icon aria-hidden className={`size-4 ${active ? "text-blue" : ""}`} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const item = `flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-small font-medium transition-colors duration-200 ${focusRing}`;

/** The app's navigation, with the current page highlighted. */
export function AppNav({ status, onNavigate }: { status?: VisaStatus | null; onNavigate?: () => void }) {
  return <AppNavView pathname={usePathname()} status={status} onNavigate={onNavigate} />;
}

/** The app's navigation: the account pages, then the site's reference pages. */
export function AppNavView({ pathname, status, onNavigate }: { pathname: string; status?: VisaStatus | null; onNavigate?: () => void }) {
  const tools = toolsFor(status);
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-5">
      <NavList links={MAIN} pathname={pathname} onNavigate={onNavigate} />
      {/* Only when the status (from a case, or picked under the logo) has tools. */}
      {tools.length > 0 && (
        <div>
          <p className="px-2.5 text-caption font-medium text-slate">Tools</p>
          <div className="mt-1">
            <NavList links={tools} pathname={pathname} onNavigate={onNavigate} />
          </div>
        </div>
      )}
      <div>
        <p className="px-2.5 text-caption font-medium text-slate">Guides</p>
        <div className="mt-1">
          <NavList links={GUIDES} pathname={pathname} onNavigate={onNavigate} />
        </div>
      </div>
    </nav>
  );
}

