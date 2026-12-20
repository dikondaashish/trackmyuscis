import { ReceiptForm } from "@/components/ReceiptForm";
import { card } from "@/lib/ui";

/** The heading and line for a receipt check beside a form's processing times. */
export const trackTitle = (form: string) => `Track my ${form} case for free`;
export const TRACK_TEXT = "Save your receipt number. We check it with USCIS every day and keep its history.";

/**
 * The receipt check, sized for a side column or the end of a page. The visitor starts
 * tracking right where they are instead of being sent to another page first.
 */
export function TrackCard({
  title = "Track your case",
  text = "Enter your receipt number to see which office has it, then save it to follow its status and see when a decision is likely.",
  stacked = true,
  id,
  note,
  className = "",
}: {
  title?: string;
  text?: string;
  stacked?: boolean;
  /** An anchor, when a link higher up the page jumps here. */
  id?: string;
  /** A quiet line under the form, such as what a paid plan adds. */
  note?: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-label={title} className={`no-print ${card} p-5 sm:p-6 ${className}`}>
      <h2 className="text-title text-midnight">{title}</h2>
      <p className="mt-1 mb-4 text-small text-slate">{text}</p>
      <ReceiptForm stacked={stacked} />
      {note && <div className="mt-5 border-t border-border pt-4">{note}</div>}
    </section>
  );
}
