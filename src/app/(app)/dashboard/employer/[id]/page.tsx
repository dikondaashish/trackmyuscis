import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { I983Employer } from "@/components/app/form-fill/I983Employer";
import { Skeleton } from "@/components/ui/Skeleton";
import { pageMetadata } from "@/lib/seo";
import { appLink, appPage, appTitle } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "A student's Form I-983",
  description: "Your part of a student's STEM OPT training plan.",
  path: "/dashboard/employer",
  noindex: true,
});

export default function EmployerFormPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className={appPage}>
      <Link href="/dashboard/employer" className={appLink}>
        <ArrowLeft aria-hidden className="size-4" />
        All your students
      </Link>
      <h1 className={`mt-2 ${appTitle}`}>Your part of a STEM OPT training plan</h1>
      <Suspense fallback={<Skeleton className="mt-6 h-72 w-full" />}>
        <Form params={params} />
      </Suspense>
    </div>
  );
}

async function Form({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <I983Employer shareId={id} />;
}
