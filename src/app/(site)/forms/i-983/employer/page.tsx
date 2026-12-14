import { I983Employer } from "@/components/app/form-fill/I983Employer";
import { pageMetadata } from "@/lib/seo";
import { docContainer, section } from "@/lib/ui";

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
        <h1 className="text-h2 text-midnight">Form I-983: your part of the training plan</h1>
        <p className="mt-2 max-w-2xl text-body text-slate">
          The STEM OPT training plan a student&apos;s school asks for. You complete the employer&apos;s sections here, then sign the printed form.
        </p>
        <I983Employer />
      </div>
    </section>
  );
}
