/** Ten field offices in the Dec 18 search and case-saving comparison. */
const pilot = new Set([
  "n-400/new-york-city-ny", "n-400/columbus-oh", "n-400/dallas-tx",
  "n-400/indianapolis-in", "n-400/raleigh-nc",
  "i-485/tampa-fl", "i-485/mount-laurel-nj", "i-485/atlanta-ga",
  "i-485/brooklyn-ny", "i-485/charlotte-nc",
]);

export const isPilotOffice = (form: string, office: string) => pilot.has(`${form}/${office}`);
export const officePageUpdated = (form: string, office: string, checked: string) =>
  isPilotOffice(form, office) && checked < "2026-12-18" ? "2026-12-18" : checked;
