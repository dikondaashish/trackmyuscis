import { I983Employer } from "@/components/app/form-fill/I983Employer";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { docContainer, section, textLink } from "@/lib/ui";

// Opened from a student's link; never indexed or listed.
export const metadata = pageMetadata({
  title: "Complete your part of a STEM OPT training plan",
  description: "An employer's part of a student's Form I-983, the STEM OPT training plan.",
  path: "/forms/i-983/employer",
  noindex: true,
});

export default function I983EmployerPage() {
  return (
    <section className={`${section} bg-cloud`}>
      <div className={docContainer}>
        <h1 className="text-h2 text-midnight">Your part of a STEM OPT training plan</h1>
        <p className="mt-2 max-w-2xl text-body text-slate">Form I-983, for a student on your team.</p>
        <I983Employer />
        <p className="mt-6 text-small text-slate">
          More than one student?{" "}
          <Link href="/sign-in?next=/dashboard/employer" className={textLink}>
            Sign in with your work email
          </Link>{" "}
          to see all their forms in one place.
        </p>
      </div>
    </section>
  );
}
