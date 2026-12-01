"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, SearchX } from "lucide-react";
import { LawyerRow, ListingCard, allLanguages } from "@/components/lawyers/LawyerBits";
import { SelectField } from "@/components/ui/SelectField";
import { COMPANY } from "@/lib/company";
import { EOIR_PRO_BONO } from "@/lib/content";
import { PRACTICE_AREAS, US_STATES } from "@/lib/directory";
import type { Listing } from "@/lib/directory-listings";
import { appBtnPrimary, appCard, appField, appFieldLabel, appLink, appPanel, appSectionTitle, btnPrimary, field, fieldLabel, focusRing, textLink } from "@/lib/ui";

const KIND_OPTIONS = [{ value: "", label: "Any case type" }, ...PRACTICE_AREAS.map((p) => ({ value: p.value, label: p.label }))];
const kindLabel = (value: string) => PRACTICE_AREAS.find((p) => p.value === value)?.label;
const stateName = (code: string | null) => US_STATES.find(([c]) => c === code)?.[1] ?? code ?? "";

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** "Houston, TX", "texas" or "new york": every word must start a word of the office's city or state. */
function inPlace(l: Listing, place: string) {
  const wanted = words(place);
  if (wanted.length === 0) return true;
  const have = words(`${l.officeCity} ${l.officeState} ${stateName(l.officeState)}`);
  return wanted.every((w) => have.some((h) => h.startsWith(w)));
}

/** Every language any listed lawyer speaks, spelled the way most of them write it, A to Z. */
function languageOptions(listings: Listing[]) {
  const byKey = new Map<string, string>();
  for (const l of listings) for (const lang of allLanguages(l.languages)) if (!byKey.has(lang.toLowerCase())) byKey.set(lang.toLowerCase(), lang);
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
}

const speaks = (l: Listing, lang: string) => allLanguages(l.languages).some((x) => x.toLowerCase() === lang.toLowerCase());

/** Everything a search can ask for. Empty strings and false mean "any". */
export type LawyerQuery = { location: string; kind: string; lang: string; free: boolean; video: boolean };
const EMPTY: LawyerQuery = { location: "", kind: "", lang: "", free: false, video: false };

/** Location, kind of case, language and two quick filters. Submits to `base`, so a search can be shared as a link. */
export function LawyerSearch({
  query = EMPTY,
  languages = [],
  base = "/lawyers",
  compact = false,
}: {
  query?: LawyerQuery;
  /** The language choices; the select is left out when there are none. */
  languages?: string[];
  base?: string;
  /** The app's control sizes. */
  compact?: boolean;
}) {
  const { location, kind, lang, free, video } = query;
  const langOptions = [{ value: "", label: "Any language" }, ...languages.map((l) => ({ value: l, label: l }))];
  const check = `flex ${compact ? "min-h-9" : "min-h-11"} cursor-pointer items-center gap-2 text-small text-midnight`;
  return (
    <Form action={base} key={`${location}|${kind}|${lang}|${free}|${video}`}>
      <div className="@container">
        <div className={`grid ${compact ? "gap-3" : "gap-4"} @md:grid-cols-2 ${languages.length > 0 ? (compact ? "@xl:grid-cols-3" : "@3xl:grid-cols-3") : ""}`}>
          <div className="min-w-0">
            <label htmlFor="lw-location" className={compact ? appFieldLabel : fieldLabel}>
              State or city
            </label>
            <input
              id="lw-location"
              name="location"
              defaultValue={location}
              placeholder="e.g. Houston, TX"
              autoComplete="address-level2"
              className={`${compact ? `mt-1.5 ${appField}` : `mt-2 ${field}`}`}
            />
          </div>
          <SelectField id="lw-case" name="case" label="Case type" options={KIND_OPTIONS} defaultValue={kindLabel(kind) ? kind : ""} compact={compact} />
          {languages.length > 0 && (
            <SelectField
              id="lw-lang"
              name="lang"
              label="Language"
              options={langOptions}
              defaultValue={languages.find((l) => l.toLowerCase() === lang.toLowerCase()) ?? ""}
              compact={compact}
            />
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <fieldset className="flex flex-wrap gap-x-6">
            <legend className="sr-only">Show only</legend>
            <label className={check}>
              <input type="checkbox" name="free" value="1" defaultChecked={free} className="size-4 cursor-pointer accent-blue" />
              Free first consultation
            </label>
            <label className={check}>
              <input type="checkbox" name="video" value="1" defaultChecked={video} className="size-4 cursor-pointer accent-blue" />
              Video consultations
            </label>
          </fieldset>
          <button type="submit" className={compact ? appBtnPrimary : btnPrimary}>
            <Search aria-hidden className="size-4" />
            Find lawyers
          </button>
        </div>
      </div>
    </Form>
  );
}

function FreeHelp({ compact }: { compact: boolean }) {
  return (
    <a href={EOIR_PRO_BONO} target="_blank" rel="noopener noreferrer" className={compact ? `mt-1 ${appLink}` : `mt-5 ${btnPrimary}`}>
      See free legal help
      <ArrowUpRight aria-hidden className={compact ? "size-3.5" : "size-4"} />
      <span className="sr-only">(opens justice.gov in a new tab)</span>
    </a>
  );
}

/** Nothing to show: a calm note with the official free-help list. */
function EmptyNote({ title, children, help = true, compact = false }: { title: string; children?: React.ReactNode; help?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <div className={`${appPanel} flex items-start gap-3`}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
          <SearchX aria-hidden className="size-4" />
        </span>
        <div className="min-w-0">
          <p className={appSectionTitle}>{title}</p>
          {children && <p className="mt-0.5 max-w-xl text-small text-slate">{children}</p>}
          {help && <FreeHelp compact />}
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-dashed border-border bg-white p-6 sm:p-8">
      <span className="flex size-11 items-center justify-center rounded-xl bg-ice text-blue">
        <SearchX aria-hidden className="size-5" />
      </span>
      <p className="mt-4 text-title text-midnight">{title}</p>
      {children && <p className="mt-2 max-w-xl text-body text-slate">{children}</p>}
      {help && <FreeHelp compact={false} />}
    </div>
  );
}

function Grid({ listings, base, compact }: { listings: Listing[]; base: string; compact: boolean }) {
  if (compact) {
    return (
      <ul className={`${appCard} stagger mt-2.5 divide-y divide-border overflow-hidden`}>
        {listings.map((l) => (
          <LawyerRow key={l.slug} l={l} base={base} />
        ))}
      </ul>
    );
  }
  return (
    <ul className="mt-5 grid gap-4 md:grid-cols-2">
      {listings.map((l) => (
        <li key={l.slug}>
          <ListingCard l={l} base={base} />
        </li>
      ))}
    </ul>
  );
}

type Where = {
  /** Where the search submits and the cards link ("/lawyers" or "/dashboard/lawyers"). */
  base?: string;
  /** The app's control sizes. */
  compact?: boolean;
};

/** The search and its results. Without a search, every listing shows (this is also the prerendered HTML). */
export function LawyerDirectory({
  listings,
  query = EMPTY,
  base = "/lawyers",
  compact = false,
  showAllHref,
  note,
}: {
  listings: Listing[];
  query?: LawyerQuery;
  /** Where "Show all lawyers" goes. */
  showAllHref?: string;
  /** One line above the results, saying why they were picked (in the dashboard, from the person's case). */
  note?: string;
} & Where) {
  const languages = languageOptions(listings);
  const lang = languages.find((l) => l.toLowerCase() === query.lang.toLowerCase()) ?? "";
  const knownKind = kindLabel(query.kind) ? query.kind : "";
  const location = query.location.trim();
  const { free, video } = query;
  const search = (
    <div className={`rounded-xl border border-border bg-white ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}>
      <LawyerSearch query={{ location, kind: knownKind, lang, free, video }} languages={languages} base={base} compact={compact} />
    </div>
  );

  if (listings.length === 0) {
    return (
      <>
        {search}
        <div aria-live="polite" className={compact ? "mt-4" : "mt-6"}>
          <EmptyNote compact={compact} title={`No listings yet${location ? ` for ${location}` : ""}`}>
            The directory is new and we&apos;re checking the first lawyers now. If you need free or low-cost help today, the Department
            of Justice keeps a list of approved legal service providers.
          </EmptyNote>
        </div>
      </>
    );
  }

  const searched = location !== "" || knownKind !== "" || lang !== "" || free || video;
  const matching = listings.filter(
    (l) =>
      (!knownKind || l.practiceAreas.includes(knownKind)) &&
      (!lang || speaks(l, lang)) &&
      (!free || l.freeConsultation) &&
      (!video || l.consultationModes.includes("video")),
  );
  const near = matching.filter((l) => inPlace(l, location));
  const elsewhere = location ? matching.filter((l) => !inPlace(l, location)) : [];
  const what = [
    location && `in ${location}`,
    knownKind && `for ${kindLabel(knownKind)!.toLowerCase()}`,
    lang && `who speak ${lang}`,
    (free || video) && `with ${[free && "a free first consultation", video && "video consultations"].filter(Boolean).join(" and ")}`,
  ]
    .filter(Boolean)
    .join(" ");
  const count = (n: number) => `${n} ${n === 1 ? "lawyer" : "lawyers"}`;
  const allHref = showAllHref ?? (compact ? base : `${base}#directory`);
  // Without a place, an empty result means the other filters matched no one.
  const emptyTitle =
    elsewhere.length > 0
      ? `No listed lawyer has an office in ${location} yet`
      : `No listed lawyer ${knownKind && !lang && !free && !video ? `takes ${kindLabel(knownKind)!.toLowerCase()} cases` : "matches this search"} yet`;

  return (
    <>
      {search}
      <div aria-live="polite" key={`${location}|${knownKind}|${lang}|${free}|${video}`} className={`swap ${compact ? "mt-6" : "mt-8"}`}>
        {note && searched && <p className="mb-0.5 text-caption text-slate">{note}</p>}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className={compact ? appSectionTitle : "text-body font-semibold text-midnight"}>
            {searched ? `${count(near.length)} ${what}` : `${count(listings.length)} listed`}
          </p>
          {searched && (
            <Link href={allHref} className={compact ? appLink : `text-small ${textLink}`}>
              Show all lawyers
            </Link>
          )}
        </div>

        {near.length > 0 ? (
          <Grid listings={near} base={base} compact={compact} />
        ) : (
          <div className={compact ? "mt-2.5" : "mt-5"}>
            <EmptyNote compact={compact} help={elsewhere.length === 0} title={emptyTitle} />
          </div>
        )}

        {elsewhere.length > 0 && (
          <div className={compact ? "mt-8" : "mt-12"}>
            <h3 className={compact ? appSectionTitle : "text-h3 text-midnight"}>Lawyers in other places</h3>
            <p className={compact ? "mt-0.5 max-w-2xl text-caption text-slate" : "mt-2 max-w-2xl text-body text-slate"}>
              Immigration law is federal, so a lawyer licensed in any U.S. state can take your case wherever you live.
            </p>
            <Grid listings={elsewhere} base={base} compact={compact} />
          </div>
        )}

        <p className={compact ? "mt-6 max-w-3xl text-caption text-slate" : "mt-8 max-w-3xl text-small text-slate"}>
          Profiles are written by the lawyers and may be attorney advertising. Being listed is not a recommendation: ask about fees in
          writing and check the license yourself. To report a profile, email{" "}
          <a href={`mailto:${COMPANY.email.support}`} className={`rounded font-medium text-blue underline-offset-2 hover:underline ${focusRing}`}>
            {COMPANY.email.support}
          </a>
          .
        </p>
      </div>
    </>
  );
}

const SEARCH_KEYS = ["location", "case", "lang", "free", "video", "all"];

/**
 * The directory, reading the search from the URL. Wrap in <Suspense> with <LawyerDirectory listings={…} /> as the fallback.
 * `start` is the search used when the URL has none (the person's own case, in the dashboard); "Show all" then
 * links to `?all=1` so it stays cleared.
 */
export function LawyerDirectoryWithSearch({
  listings,
  start,
  note,
  ...where
}: { listings: Listing[]; start?: Partial<LawyerQuery>; note?: string } & Where) {
  const params = useSearchParams();
  const fromUrl = SEARCH_KEYS.some((k) => params.has(k));
  const query: LawyerQuery =
    start && !fromUrl
      ? { ...EMPTY, ...start }
      : {
          location: params.get("location") ?? "",
          kind: params.get("case") ?? "",
          lang: params.get("lang") ?? "",
          free: params.get("free") === "1",
          video: params.get("video") === "1",
        };
  const base = where.base ?? "/lawyers";
  return (
    <LawyerDirectory
      listings={listings}
      query={query}
      showAllHref={start ? `${base}?all=1` : undefined}
      note={start && !fromUrl ? note : undefined}
      {...where}
    />
  );
}
