import { PT_OFFICE_PAGES, recentOfficeChecks } from "@/lib/processing-times";

export const officeData = PT_OFFICE_PAGES.map(page => {
  const [current, prior] = recentOfficeChecks(page);
  const date = current.office.inquiry;
  const before = prior?.office.inquiry;
  const days = date && before ? (Date.parse(date) - Date.parse(before)) / 86400000 : undefined;
  return { page, current, prior, days, path: `/processing-times/${page.p.form.slug}/${page.slug}` };
});
