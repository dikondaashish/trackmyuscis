import type { FamilyQueue } from "@/lib/i130-awaiting";
import { ChartCard, Chip, Headline } from "@/components/app/charts/ChartCard";
import { CountUp } from "@/components/app/charts/Pieces";

const count = new Intl.NumberFormat("en-US");

/**
 * Approved family preference I-130s still waiting for a visa number, for this case's category and
 * the relative's country of birth, next to the other countries USCIS counts separately.
 */
export function FamilyQueueCard({ queue }: { queue: FamilyQueue }) {
  const top = Math.max(...queue.countries.map((c) => c.n), 1);
  return (
    <ChartCard
      id="family-queue"
      wide
      title="Approved and waiting for a visa"
      right={<Chip tone="info">As of {queue.asOf}</Chip>}
      headline={queue.yours === null ? undefined : <Headline>{<CountUp value={queue.yours} />}</Headline>}
      sub={`Approved ${queue.code} petitions (${queue.name}) for people born in ${queue.place}, still waiting for a visa number${
        queue.bulletin ? ` under the ${queue.bulletin} visa bulletin` : ""
      }.${queue.total !== null ? ` ${count.format(queue.total)} across every country.` : ""}`}
      note="From USCIS's count of approved family-based petitions awaiting a visa, as published. It counts the relative named on the petition only, not their spouse or children, leaves out people who already got a green card or citizenship, and someone can have more than one petition. It doesn't include petitions USCIS hasn't decided yet."
    >
      <p className="text-small font-semibold text-midnight">{queue.code} line by country of birth</p>
      <ul className="mt-3 flex flex-col gap-2">
        {queue.countries.map((c) => (
          <li key={c.label} className="grid grid-cols-[8.5rem_1fr_5rem] items-center gap-2 text-small sm:grid-cols-[10rem_1fr_6rem]">
            <span className={`truncate ${c.yours ? "font-semibold text-midnight" : "text-slate"}`}>
              {c.label}
              {c.yours && <span className="sr-only"> (your relative)</span>}
            </span>
            <span className="h-2 overflow-hidden rounded-full bg-cloud">
              <span className={`block h-full rounded-full ${c.yours ? "bg-blue" : "bg-slate/40"}`} style={{ width: `${Math.max(1, (c.n / top) * 100)}%` }} />
            </span>
            <span className={`text-right tabular-nums ${c.yours ? "font-semibold text-midnight" : "text-slate"}`}>{count.format(c.n)}</span>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
