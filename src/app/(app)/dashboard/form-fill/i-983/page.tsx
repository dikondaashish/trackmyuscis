import { I983Fill } from "@/components/app/form-fill/I983Fill";
import { pageMetadata } from "@/lib/seo";
import { appPage, appTitle } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "Fill in Form I-983 (STEM OPT training plan)",
  description: "Answer plain questions and download the official Form I-983 filled in, ready for your employer to check and sign.",
  path: "/dashboard/form-fill/i-983",
  noindex: true,
});

export default function I983FillPage() {
  return (
    <div className={appPage}>
      <div className="enter">
        <h1 className={appTitle}>Fill in Form I-983</h1>
        <p className="mt-0.5 max-w-2xl text-small text-slate">Your STEM OPT training plan, filled in step by step.</p>
      </div>
      <I983Fill />
    </div>
  );
}
