import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage, guideSectionTitle } from "@/components/app/Guide";
import { OfficeTimes } from "@/components/OfficeTimes";
import { TimeCheck } from "@/components/TimeCheck";
import { formatTime, getPtForm, officeLabel, PT_CHECKED, PT_FORMS, timeCheckForm } from "@/lib/processing-times";
import { longDate, pageMetadata } from "@/lib/seo";

/** Every form is prerendered; unknown ones return a real 404. */
export const instant = false;

export function generateStaticParams() {
  return PT_FORMS.map((p) => ({ slug: p.form.slug }));
}

// The public /processing-times/<slug> page is the indexed one.
export async function generateMetadata({ params }: PageProps<"/dashboard/processing-times/[slug]">): Promise<Metadata> {
  const p = getPtForm((await params).slug);
  return p
    ? pageMetadata({
        title: `Form ${p.form.form} processing time`,
        description: `Is your Form ${p.form.form} case late? Check your date against USCIS's posted time and case inquiry date.`,
        path: `/processing-times/${p.form.slug}`,
        noindex: true,
      })
    : {};
}

/** "2024-01-21" → "Jan 21, 2024"; no date → a dash. */
const shortDate = (iso?: string) =>
  iso
    ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "–";

/** One form's processing time inside the dashboard: the "is my case late?" check, then every office. */
export default async function DashboardFormTimePage({ params }: PageProps<"/dashboard/processing-times/[slug]">) {
  const p = getPtForm((await params).slug);
  if (!p) notFound();
  const f = p.form;

  return (
    <GuidePage
      title={`Form ${f.form} processing time`}
      description="Is your case late? Pick your category and office, add the date USCIS received your case, and compare it with USCIS's posted time."
      back={{ href: "/dashboard/processing-times", label: "All forms" }}
    >
      <TimeCheck forms={[timeCheckForm(p)]} checked={longDate(PT_CHECKED)} link="none" inApp />

      {p.categories.map((c) => (
        <section key={c.code} className="mt-8">
          <h2 className={guideSectionTitle}>{c.name}</h2>
          <div className="mt-2.5">
            <OfficeTimes
              filter={c.offices.length > 8}
              caption={c.offices.length > 1 ? `${c.offices.length} offices` : officeLabel(c.offices[0])}
              head={["Office", "80% done within", "Case inquiry date"]}
              rows={[...c.offices]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((o) => ({ key: o.code, label: officeLabel(o), cells: [formatTime(o), shortDate(o.inquiry)] }))}
            />
          </div>
        </section>
      ))}

      <p className="mt-6 text-small text-slate">Read from the USCIS processing times tool for every office on {longDate(PT_CHECKED)}.</p>
    </GuidePage>
  );
}
