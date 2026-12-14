import Link from "next/link";
import { appBtnPrimary, appPanel } from "@/lib/ui";

/** A short panel that opens a form fill, on the tools whose next step is filing that form. */
export function FormFillCallout({
  title,
  text,
  href = "/dashboard/form-fill/i-765",
  cta = "Fill in Form I-765",
  className = "",
}: {
  title: string;
  text: string;
  href?: string;
  cta?: string;
  className?: string;
}) {
  return (
    <div className={`${appPanel} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div>
        <h2 className="text-small font-semibold text-midnight">{title}</h2>
        <p className="mt-0.5 text-small text-slate">{text}</p>
      </div>
      <Link href={href} className={`${appBtnPrimary} shrink-0`}>
        {cta}
      </Link>
    </div>
  );
}
