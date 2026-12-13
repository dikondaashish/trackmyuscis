import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { I765Fill } from "@/components/app/form-fill/I765Fill";
import { pageMetadata } from "@/lib/seo";
import { appPage, appTitle, focusRing } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "Fill in Form I-765 (work permit)",
  description: "Answer plain questions and download the official Form I-765 filled in, ready to sign and mail.",
  path: "/dashboard/form-fill/i-765",
  noindex: true,
});

export default function I765FillPage() {
  return (
    <div className={appPage}>
      <Link
        href="/dashboard/forms/i-765"
        className={`-ml-1 mb-3 inline-flex min-h-8 items-center gap-1 rounded px-1 text-small font-medium text-slate hover:text-midnight ${focusRing}`}
      >
        <ArrowLeft aria-hidden className="size-3.5" />
        Form I-765
      </Link>
      <div className="enter">
        <h1 className={appTitle}>Fill in Form I-765</h1>
        <p className="mt-0.5 max-w-2xl text-small text-slate">
          For OPT, STEM OPT, a pending green card application (c)(9) or an H-4 spouse (c)(26). Answer plain questions and download the official
          form with your answers typed in, ready to sign and mail. We don&apos;t give legal advice and we don&apos;t file anything for you.
        </p>
      </div>
      <I765Fill />
    </div>
  );
}
