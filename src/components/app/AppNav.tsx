"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightLeft, BookOpen, BriefcaseBusiness, CalendarCheck, CalendarClock, CalendarRange, CalendarSearch, ClipboardCheck, Clock, FileSearch, FileText, FolderLock, Hourglass, LayoutList, Scale } from "lucide-react";
import { focusRing } from "@/lib/ui";
import type { VisaStatus } from "@/lib/visa-status";

const MAIN = [
  { href: "/dashboard", label: "Cases", icon: LayoutList, match: (p: string) => p === "/dashboard" || p.startsWith("/dashboard/cases") },
  { href: "/dashboard/documents", label: "Documents", icon: FolderLock, match: (p: string) => p.startsWith("/dashboard/documents") },
  { href: "/dashboard/lawyers", label: "Find a lawyer", icon: Scale, match: (p: string) => p.startsWith("/dashboard/lawyers") },
];

const under = (base: string) => (p: string) => p === base || p.startsWith(`${base}/`);

// Calculators and checkers, each a dashboard page. `for` lists the statuses it suits: the
// sidebar shows only those (H-4 spouses share the H-1B worker's green card priority date).
const TOOLS = [
  { href: "/dashboard/opt-dates", label: "OPT dates", icon: CalendarClock, match: under("/dashboard/opt-dates"), for: ["f1", "f1-opt", "f1-stem-opt"] },
  { href: "/dashboard/cap-gap", label: "Cap-gap dates", icon: ArrowRightLeft, match: under("/dashboard/cap-gap"), for: ["f1-opt", "f1-stem-opt"] },
  { href: "/dashboard/h1b-six-years", label: "H-1B 6-year limit", icon: CalendarRange, match: under("/dashboard/h1b-six-years"), for: ["h1b"] },
  { href: "/dashboard/h4-ead", label: "H-4 EAD", icon: BriefcaseBusiness, match: under("/dashboard/h4-ead"), for: ["h4"] },
  { href: "/dashboard/grace-period", label: "60-day grace period", icon: Hourglass, match: under("/dashboard/grace-period"), for: ["h1b", "h4", "l1", "o1"] },
  { href: "/dashboard/visa-bulletin", label: "Priority date", icon: CalendarSearch, match: under("/dashboard/visa-bulletin"), for: ["h1b", "h4", "l1", "o1", "gc-pending"] },
  { href: "/dashboard/citizenship-date", label: "Citizenship date", icon: CalendarCheck, match: under("/dashboard/citizenship-date"), for: ["gc-holder"] },
  { href: "/dashboard/citizenship-test", label: "Citizenship test", icon: ClipboardCheck, match: under("/dashboard/citizenship-test"), for: ["gc-holder"] },
] satisfies (NavLink & { for: VisaStatus[] })[];

/** Only the tools that suit this status; none for a status no tool fits yet. */
function toolsFor(status: VisaStatus | null | undefined): NavLink[] {
  return status ? TOOLS.filter((t) => (t.for as VisaStatus[]).includes(status)) : [];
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

