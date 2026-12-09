import { SHOWN, type DecisionRow, type Prediction, type Recent } from "@/lib/community-timelines/recent";
import { dayOf, timeOfDay } from "@/lib/community-timelines/days";
import { appPanel } from "@/lib/ui";
import { Ghost, Locked } from "@/components/app/Locked";

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
/** "Nov 20, 2026" for "2026-11-20". */
const day = (iso: string) => {
  const n = dayOf(iso);
  return n === null ? iso : dayFormat.format(timeOfDay(n));
};
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
// What people see. Where a shared timeline was posted is never named to them.
const SOURCE = { platform: "Platform-tracked", reddit: "Community-reported" } as const;

export type YourCase = { kind: "pending"; days: number } | { kind: "decided"; days: number } | null;

function Outcome({ outcome }: { outcome: "approved" | "denied" }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 text-caption leading-5 font-medium ${outcome === "approved" ? "bg-teal/10 text-teal" : "bg-red/10 text-red"}`}
    >
      {outcome === "approved" ? "Approved" : "Denied"}
    </span>
  );
}

const TITLE = "Recent decisions for cases like yours";

/**
 * For a case without a plan: the card with its title, the newest decision shown in full as a free
 * sample, and the rest of the list blurred out. Only that one row is in the page; with a single
 * match there is no sample, because it would be the whole list.
 */
export function RecentDecisionsLocked({ matches, sample = null }: { matches: number; sample?: DecisionRow | null }) {
  const shown = Math.min(matches, SHOWN);
  const rest = shown - 1;
  return (
    <section aria-labelledby="recent-decisions-title" className={appPanel}>
      <h3 id="recent-decisions-title" className="text-small font-semibold text-midnight">
        {TITLE}
      </h3>
      <p className="mt-0.5 max-w-prose text-small text-slate">
        {matches === 1 ? "The one decided case" : `The ${shown} most recent decided cases`} of the same form and kind as yours, next to your own days waiting.
      </p>
      {sample && (
        <div className="mt-3 rounded-lg bg-ice px-3 py-2.5">
          <p className="text-caption text-slate">The most recent one, free to see</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-small">
            <span className="font-semibold text-midnight tabular-nums">{days(sample.days)}</span>
            <Outcome outcome={sample.outcome} />
            <span className="text-slate tabular-nums">
              Received {day(sample.receivedOn)}, decided {day(sample.decidedOn)}
            </span>
          </p>
          <p className="mt-1 text-caption text-slate">
            {SOURCE[sample.source]}. Days run from the day USCIS received the case to its first approval or denial. One case, not a promise about yours.
          </p>
        </div>
      )}
      <Locked
        what={TITLE}
        text={
          sample
            ? `See the other ${rest === 1 ? "decision" : `${rest} decisions`}: when USCIS received and decided each one, how many days it took and how it ended.`
            : "See when USCIS received and decided each one, how many days it took and how it ended."
        }
        className="mt-3"
      >
        <Ghost shape="rows" n={Math.max(4, Math.min(sample ? rest : shown, 5))} />
      </Locked>
    </section>
  );
}

/**
 * The newest decided cases of the same form and kind as this one, from cases tracked here (ours and
 * the case engine's) and
 * timelines people shared publicly, in decision-date order, with this case's own days beside
 * them. For a case still waiting it also states our prediction and exactly how it is worked out,
 * including the extra days added on top.
 */
export function RecentDecisionsCard({
  recent,
  prediction,
  yours,
  form,
  uscisTime,
  officeGiven,
}: {
  recent: Recent;
  /** Our predicted decision date for this case, when it is still waiting on regular processing. */
  prediction: Prediction | null;
  yours: YourCase;
  form: string;
  /** USCIS's posted processing time for this kind of case, when it posts one ("8 months"). */
  uscisTime: string | null;
  /** The owner told us the case's field office, so other offices' decisions are left out. */
  officeGiven: boolean;
}) {
  const yourLine = yours ? (
    <p className="text-small text-slate">
      Your case:{" "}
      <strong className="font-semibold text-midnight tabular-nums">
        {days(yours.days)} {yours.kind === "pending" ? "pending" : "to a decision"}
      </strong>
    </p>
  ) : null;
  const head = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 id="recent-decisions-title" className="text-small font-semibold text-midnight">
        {TITLE}
      </h3>
      {yourLine}
    </div>
  );
  const posted = uscisTime ? (
    <p className="mt-2 text-small text-slate">
      USCIS&apos;s posted processing time for this kind of case is <strong className="font-semibold text-midnight">{uscisTime}</strong>.
    </p>
  ) : null;

  if (recent.state === "error")
    return (
      <section aria-labelledby="recent-decisions-title" className={appPanel}>
        {head}
        <p role="status" className="mt-3 text-small text-slate">
          We couldn&apos;t load recent decisions just now. That is a problem on our side, not a sign that there are none. Reload the page in a minute.
        </p>
      </section>
    );

  if (recent.state === "needs_category")
    return (
      <section aria-labelledby="recent-decisions-title" className={appPanel}>
        {head}
        <p className="mt-3 text-small text-slate">
          Tell us what kind of Form {form} case this is (the question on this page) and we&apos;ll list decisions for cases of the same kind. We don&apos;t mix
          different kinds together.
        </p>
      </section>
    );

  const { rows, matches, median, from, to, setAside } = recent;
  const notes = [
    setAside.premiumUnknown > 0 &&
      `${setAside.premiumUnknown} more shared ${setAside.premiumUnknown === 1 ? "timeline doesn't" : "timelines don't"} say whether premium processing was used, so ${setAside.premiumUnknown === 1 ? "it isn't" : "they aren't"} counted.`,
    officeGiven && setAside.otherOffice > 0 && `${setAside.otherOffice} at other field offices ${setAside.otherOffice === 1 ? "is" : "are"} left out.`,
    officeGiven && rows.some((r) => !r.office) && "Decisions that don't name a field office are included.",
  ].filter((x): x is string => Boolean(x));

  if (!rows.length)
    return (
      <section aria-labelledby="recent-decisions-title" className={appPanel}>
        {head}
        <p className="mt-3 text-small text-slate">
          No decided cases like yours yet: none tracked here and none shared publicly with the same form, kind and processing. We add new ones every day.
        </p>
        {posted}
        {notes.length > 0 && <p className="mt-2 text-caption text-slate">{notes.join(" ")}</p>}
      </section>
    );

  const span = from && to ? (from === to ? `decided ${day(from)}` : `decided ${day(from)} to ${day(to)}`) : "";
  return (
    <section aria-labelledby="recent-decisions-title" className={appPanel}>
      {head}
      {prediction && (
        <div className="mt-3 rounded-lg bg-ice px-3 py-2.5">
          <p className="text-small text-slate">
            Our prediction:{" "}
            <strong className="text-title text-midnight">
              {prediction.kind === "date" ? day(prediction.on) : prediction.kind === "soon" ? "any day now" : "taking longer than these cases"}
            </strong>
          </p>
          <p className="mt-1 text-small text-slate">
            {prediction.cases === 1 ? "The one decided case like yours took" : `The ${prediction.cases} most recent decided cases like yours took`}{" "}
            {prediction.shortest === prediction.longest ? days(prediction.shortest) : `${prediction.shortest} to ${days(prediction.longest)}`}
            {prediction.cases > 1 ? `, with a median of ${days(prediction.typical)}` : ""}. We add{" "}
            <strong className="font-semibold text-midnight">{days(prediction.margin)} extra</strong> on top to be on the safe side, which makes{" "}
            {days(prediction.total)} from the day USCIS received your case
            {prediction.kind === "date" ? "." : `: ${day(prediction.on)}.`}{" "}
            {prediction.kind === "soon" && "That day has passed, but cases like yours have taken longer, so a decision could come any day."}
            {prediction.kind === "late" && "Your case has now waited longer than every one of them."}
            {prediction.cases < 5 && ` With only ${prediction.cases === 1 ? "one case" : `${prediction.cases} cases`} to go on, treat it as a rough guide.`}
          </p>
        </div>
      )}
      {median !== null ? (
        <p className="mt-3 text-small text-slate">
          <span className="text-h3 text-midnight tabular-nums">{days(Math.round(median))}</span>{" "}
          <span>
            is the median wait of the {rows.length} most recent decisions ({span}).
          </span>
        </p>
      ) : (
        <p className="mt-3 text-small text-slate">
          {rows.length === 1 ? "1 matching decision" : `${rows.length} matching decisions`} so far ({span}).{" "}
          {rows.length === 1 ? "Here it is." : "Here they are."}
        </p>
      )}

      {/* From 640px: a table. */}
      <div className="mt-3 hidden sm:block">
        <table className="w-full border-collapse text-left text-small">
          <caption className="sr-only">The {rows.length} most recent decided cases like yours, newest decision first</caption>
          <thead>
            <tr className="border-b border-border text-caption text-slate">
              <th scope="col" className="py-2 pr-3 font-medium">
                Received
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Decided
              </th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">
                Days
              </th>
              <th scope="col" className="py-2 pr-3 pl-4 font-medium">
                Outcome
              </th>
              <th scope="col" className="py-2 font-medium">
                Source
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 text-slate">{day(r.receivedOn)}</td>
                <td className="py-2 pr-3 text-midnight">{day(r.decidedOn)}</td>
                <td className="py-2 pr-3 text-right font-medium text-midnight">{r.days}</td>
                <td className="py-2 pr-3 pl-4">
                  <Outcome outcome={r.outcome} />
                </td>
                <td className="py-2 text-slate">{SOURCE[r.source]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* On phones: the same rows, two lines each. */}
      <ul className="mt-3 divide-y divide-border sm:hidden">
        {rows.map((r, i) => (
          <li key={i} className="py-2.5">
            <p className="flex items-center justify-between gap-3 text-small">
              <span className="font-medium text-midnight tabular-nums">{days(r.days)}</span>
              <Outcome outcome={r.outcome} />
            </p>
            <p className="mt-0.5 text-caption text-slate tabular-nums">
              Received {day(r.receivedOn)}, decided {day(r.decidedOn)}
            </p>
            <p className="text-caption text-slate">{SOURCE[r.source]}</p>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-caption text-slate">
        Days run from the day USCIS received a case to its first approval or denial.{" "}
        {matches > rows.length ? `These are the newest ${rows.length} of ${matches} matches. ` : ""}
        {rows.some((r) => r.source === "reddit") ? "Community-reported timelines are shared publicly by applicants and are not checked against USCIS. " : ""}
        {notes.join(" ")}{" "}
        {prediction ? "A prediction from other people's cases, not a promise from USCIS." : "What happened to other cases, not a promise about yours."}
      </p>
    </section>
  );
}
