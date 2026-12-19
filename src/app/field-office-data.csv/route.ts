import { officeData } from "@/lib/office-data";
import { USCIS_PROCESSING_TIMES } from "@/lib/content";
import { COMPANY } from "@/lib/company";

export const dynamic = "force-static";

export function GET() {
  const rows = officeData.map(({ page, current, prior, days, path }) => [
    page.p.form.form, page.category.name, page.name, page.office.code,
    current.published, current.checked, current.office.value, current.office.unit,
    current.office.inquiry, prior?.checked, prior?.office.inquiry, days,
    USCIS_PROCESSING_TIMES, COMPANY.siteUrl + path,
  ]);
  const head = "form,category,office,office_code,publication,checked,time_80_percent,unit,inquiry_date,previous_check,previous_inquiry_date,cutoff_shift_days,source,office_page";
  const csv = rows.map(row => row.map(v => '"' + String(v ?? "").replaceAll('"', '""') + '"').join(","));
  return new Response([head, ...csv, ""].join("\r\n"), { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="trackmyuscis-field-offices.csv"',
    "X-Robots-Tag": "noindex",
  } });
}
