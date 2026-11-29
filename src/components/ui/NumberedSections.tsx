import { card } from "@/lib/ui";

/**
 * The body of a guide or answer: one white panel, each section numbered, with an anchor id
 * so a contents list can link to it.
 */
export function NumberedSections({ sections }: { sections: { id: string; heading: string; body: React.ReactNode }[] }) {
  return (
    <ol className={`${card} divide-y divide-border`}>
      {sections.map((s, i) => (
        <li key={s.id} id={s.id} className="jump-target reveal flex scroll-mt-24 gap-4 p-5 sm:gap-5 sm:p-8">
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ice text-small font-semibold text-blue tabular-nums">
            {i + 1}
          </span>
          <div className="min-w-0">
            <h2 className="pt-1 text-h3 font-semibold text-midnight">{s.heading}</h2>
            <div className="mt-3">{s.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
