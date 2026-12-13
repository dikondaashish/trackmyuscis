import Link from "next/link";
import { appBtnPrimary, appPanel } from "@/lib/ui";

/** A short panel that opens the I-765 form fill, on the tools whose next step is filing it. */
export function FormFillCallout({ title, text, className = "" }: { title: string; text: string; className?: string }) {
  return (
    <div className={`${appPanel} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div>
        <h2 className="text-small font-semibold text-midnight">{title}</h2>
        <p className="mt-0.5 text-small text-slate">{text}</p>
      </div>
      <Link href="/dashboard/form-fill/i-765" className={`${appBtnPrimary} shrink-0`}>
        Fill in Form I-765
      </Link>
    </div>
  );
}
