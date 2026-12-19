/** Aggregate server-side only. Never return a user identifier or a raw landing URL. */
export type Activity = { user_id: string; created_at: string };
export type Signup = Activity & {
  signup_landing_path: string | null;
  signup_referrer: string | null;
  signup_utm_medium: string | null;
  signup_utm_source?: string | null;
};

export const DAY = 86_400_000;

// Never display raw tags or referring hosts. Share tags describe the button used,
// not necessarily the app where the recipient ultimately opened the link.
const channels = new Map([
  ["whatsapp", "WhatsApp"], ["facebook", "Facebook"], ["linkedin", "LinkedIn"],
  ["x", "X"], ["email", "Email"], ["copy", "Copied link"], ["native", "Device share"],
  ["reddit", "Reddit"], ["telegram", "Telegram"], ["youtube", "YouTube"], ["instagram", "Instagram"],
]);

const platforms = new Map([
  ["chatgpt.com", "ChatGPT"], ["chat.openai.com", "ChatGPT"], ["perplexity.ai", "Perplexity"],
  ["claude.ai", "Claude"], ["gemini.google.com", "Gemini"], ["copilot.microsoft.com", "Copilot"],
  ["google.com", "Google"], ["bing.com", "Bing"], ["reddit.com", "Reddit"], ["facebook.com", "Facebook"],
  ["youtube.com", "YouTube"], ["instagram.com", "Instagram"], ["linkedin.com", "LinkedIn"],
  ["x.com", "X"], ["t.co", "X"], ["whatsapp.com", "WhatsApp"], ["t.me", "Telegram"],
]);

function platform(host: string) {
  for (const [domain, label] of platforms) {
    if (host === domain || host.endsWith("." + domain)) return label;
  }
  return null;
}

function source(s: Signup) {
  const medium = s.signup_utm_medium?.toLowerCase();
  const tag = s.signup_utm_source?.trim().toLowerCase();
  const host = s.signup_referrer?.toLowerCase() ?? "";
  if (tag || (medium && medium !== "organic")) {
    const label = tag && (channels.get(tag) ?? platform(tag) ?? platforms.get(tag + ".com") ?? platforms.get(tag + ".ai"));
    if (label) return (medium === "share" ? "Share · " : "Tagged · ") + label;
    if (!tag) return "Tagged campaign";
    // A known referrer doesn't prove who created the tag.
    const ref = platform(host);
    return ref ? "Tagged via " + ref : "Tagged campaign";
  }
  if (!host) return "Unknown";
  if (host === "direct") return "No referrer";
  const ref = platform(host);
  if (ref && ref !== "Google") return ref;
  return /^(www[.])?google[.](com|[a-z]{2}|co[.][a-z]{2}|com[.][a-z]{2})$/.test(host)
    ? "Google referral" : "Other referral";
}

function landing(path: string | null) {
  if (!path) return "Unknown";
  if (path === "/") return "Home";
  if (path === "/sign-up") return "Signup";
  if (path.startsWith("/processing-times/") && path.split("/").length === 3) return "Processing times";
  if (path.startsWith("/visa-bulletin") || path.endsWith("-visa-bulletin")) return "Visa Bulletin";
  if (/^[/]processing-times[/](n-400|i-485)[/]/.test(path)) return "Field offices";
  if (path.startsWith("/blog/") && /opt|ead-|i-765/.test(path)) return "OPT & work permits";
  if (path.startsWith("/blog/")) return "Other articles";
  if (path === "/pricing" || path === "/alerts") return "Plans";
  return "Other pages";
}

function firstByUser(events: Activity[]) {
  const first = new Map<string, number>();
  for (const e of events) {
    first.set(e.user_id, Math.min(first.get(e.user_id) ?? Infinity, Date.parse(e.created_at)));
  }
  return first;
}

// Only labels defined here can appear in the weekly breakdown, never an arbitrary landing URL.
const topics = new Map([
  ["/blog/i-130-approved-i-485-still-pending", "I-130 approved"],
  ["/blog/i-765-approved-i-485-still-pending", "I-765 approved"],
  ["/blog/opt-premium-processing-2026", "OPT premium"],
  ["/blog/stem-opt-pending-180-days", "STEM countdown"],
  ["/blog/opt-biometrics", "OPT biometrics"],
  ["/blog/opt-processing-time-2026", "OPT timing"],
  ["/blog/i-140-status-check", "I-140 status"],
  ["/blog/i-131-status-check", "I-131 status"],
  ["/blog/ead-status-check", "EAD status"],
  ["/blog/uscis-phone-number-live-person", "Contact hours"],
  ["/blog/january-2027-visa-bulletin", "January bulletin"],
  ["/blog/february-2027-visa-bulletin", "February bulletin"],
  ["/blog/march-2027-visa-bulletin", "March bulletin"],
  ["/visa-bulletin", "Bulletin checker"],
  ["/processing-times/n-400/columbus-oh", "N-400 Columbus"],
  ["/processing-times/n-400/raleigh-nc", "N-400 Raleigh"],
  ["/processing-times/i-130", "I-130 times"],
  ["/processing-times/i-485", "I-485 times"],
  ["/processing-times/i-765", "I-765 times"],
]);

function weekOf(ms: number) {
  const date = new Date(ms);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

export function acquisition(signups: Signup[], cases: Activity[], checkouts: Activity[], now: number, weekly = false) {
  const saved = firstByUser(cases);
  const purchased = firstByUser(checkouts);
  const rows = new Map<string, { channel: string; landing: string; accounts: number; saved: number; buyers: number; converted: number }>();
  let pending = 0;
  for (const signup of signups) {
    const created = Date.parse(signup.created_at);
    const until = created + 14 * DAY;
    if (until > now) { pending++; continue; }
    const topic = topics.get(signup.signup_landing_path ?? "");
    if (weekly && !topic) continue;
    const group = weekly ? weekOf(created) + " · " + topic : landing(signup.signup_landing_path);
    const channel = source(signup);
    const key = channel + "/" + group;
    const row = rows.get(key) ?? { channel, landing: group, accounts: 0, saved: 0, buyers: 0, converted: 0 };
    row.accounts++;
    const save = saved.get(signup.user_id) ?? Infinity;
    const buy = purchased.get(signup.user_id) ?? Infinity;
    if (save >= created && save < until) row.saved++;
    if (buy >= created && buy < until) {
      row.buyers++;
      if (save >= created && save <= buy) row.converted++;
    }
    rows.set(key, row);
  }
  return { pending, rows: [...rows.values()].sort((a, b) => b.buyers - a.buyers || b.accounts - a.accounts) };
}

/** Immediate acquisition counts only. Leave conversions in the mature 14-day view. */
export function dailySignups(signups: Signup[]) {
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/New_York" });
  const groups = new Map<string, { date: string; channel: string; page: string; count: number }>();
  for (const signup of signups) {
    const date = day.format(new Date(signup.created_at));
    const channel = source(signup);
    const page = topics.get(signup.signup_landing_path ?? "") ?? landing(signup.signup_landing_path);
    const key = [date, channel, page].join("|");
    const row = groups.get(key) ?? { date, channel, page, count: 0 };
    row.count++;
    groups.set(key, row);
  }
  return [...groups.values()].sort((a,b) => b.date.localeCompare(a.date) || b.count - a.count);
}
