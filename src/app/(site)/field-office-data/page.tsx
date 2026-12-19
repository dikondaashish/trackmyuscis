import Link from "next/link";
import { officeData } from "@/lib/office-data";
import { formatTime, PT_OFFICE_FORMS, PT_LATEST } from "@/lib/processing-times";
import { USCIS_PROCESSING_TIMES } from "@/lib/content";
import { COMPANY } from "@/lib/company";
import { longDate, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { container, section } from "@/lib/ui";

const title = "USCIS field office data for N-400 and I-485";
const description = "Compare USCIS processing times and case inquiry dates by office for naturalization and family-based adjustment. Download the free CSV with dated checks.";
const path = "/field-office-data";
export const metadata = pageMetadata({ title, description, path });

export default function OfficeDataPage() {
  return <div className={section}><div className={container}>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Dataset", name: title, description,
      url: COMPANY.siteUrl + path, isBasedOn: USCIS_PROCESSING_TIMES, isAccessibleForFree: true,
      creator: { "@type": "Organization", name: "TrackMyUSCIS" },
      distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: COMPANY.siteUrl + path + ".csv" } }} />
    <h1 className="text-h1 text-midnight">{title}</h1>
    <p className="mt-4 max-w-2xl">{description} Select your office to check your receipt date and save a case for free.</p>
    <div className="my-6 flex flex-wrap gap-4">
      <a className="rounded-lg bg-blue px-5 py-3 font-semibold text-white" href="/field-office-data.csv" download>Download CSV · {officeData.length} rows</a>
      {PT_OFFICE_FORMS.map(({form}) => <a className="py-3 text-blue underline" key={form.slug} href={"#" + form.slug}>Jump to {form.form}</a>)}
    </div>
    <div className="max-w-3xl space-y-3 text-slate">
      <p>Source • <a className="text-blue underline" href={USCIS_PROCESSING_TIMES}>USCIS processing times</a> · Checked {longDate(PT_LATEST.checked)} · Published {PT_LATEST.published} · Cases completed {PT_LATEST.period}.</p>
      <p>The time column shows how long USCIS took to complete 80% of cases in that group. The inquiry date is a separate cutoff. A positive shift means the cutoff moved to a later date. It can move even when the published processing time stays the same. Neither figure predicts an individual decision.</p>
      <p>We match records by form, category and office code. Missing comparisons appear as a dash. To cite this table, use TrackMyUSCIS, “{title}”, checked {longDate(PT_LATEST.checked)}, and link to this page. The download contains public office statistics only.</p>
    </div>
    {PT_OFFICE_FORMS.map(({form}) => {
      const rows = officeData.filter(r => r.page.p.form.slug === form.slug);
      const prior = rows.find(r => r.prior)?.prior;
      const shifts = rows.flatMap(r => r.days === undefined ? [] : [r.days]);
      return <section className="mt-12 scroll-mt-24" key={form.slug} id={form.slug}>
        <h2 className="text-h2 text-midnight">{form.form} · {rows[0].page.category.name}</h2>
        {prior && <p className="my-4">Since {longDate(prior.checked)}, the inquiry cutoff moved later for {shifts.filter(n => n > 0).length} of {shifts.length} matched offices, earlier for {shifts.filter(n => n < 0).length} and stayed the same for {shifts.filter(n => !n).length}.</p>}
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-small tabular-nums">
            <caption className="sr-only">{form.form} processing times and inquiry dates in year-month-day format</caption>
            <thead className="bg-slate-50"><tr>{["Office","Time (80%)","Prior cutoff","Latest cutoff","Shift (days)"].map(h => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>{rows.map(({page, path, prior, days}) => <tr key={path} className="border-t border-border hover:bg-slate-50">
              <th scope="row" className="sticky left-0 bg-white p-3"><Link className="text-blue underline" href={path}>{page.name}</Link></th>
              {[formatTime(page.office), prior?.office.inquiry, page.office.inquiry, days].map((v,i) => <td key={i} className="whitespace-nowrap p-3">{v ?? "—"}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </section>;
    })}
  </div></div>;
}
