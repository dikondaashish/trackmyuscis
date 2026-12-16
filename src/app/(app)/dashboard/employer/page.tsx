import { EmployerList } from "@/components/app/form-fill/EmployerList";
import { pageMetadata } from "@/lib/seo";
import { appPage, appTitle } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "Your students' Form I-983s",
  description: "Every STEM OPT training plan and evaluation students sent you, in one place.",
  path: "/dashboard/employer",
  noindex: true,
});

export default function EmployerPage() {
  return (
    <div className={appPage}>
      <div className="enter">
        <h1 className={appTitle}>Your students&apos; Form I-983s</h1>
        <p className="mt-0.5 max-w-2xl text-small text-slate">Every training plan and evaluation sent to your work email, in one place.</p>
      </div>
      <EmployerList />
    </div>
  );
}
