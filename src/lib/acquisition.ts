/** Aggregate server-side only. Never return a user identifier or a raw landing URL. */
export type Activity = { user_id: string; created_at: string };
export type Signup = Activity & {
  signup_landing_path: string | null;
  signup_referrer: string | null;
  signup_utm_medium: string | null;
};

export const DAY = 86_400_000;

function source(s: Signup) {
  const medium = s.signup_utm_medium?.toLowerCase();
  if (medium && medium !== "organic") return "Tagged campaign";
  if (!s.signup_referrer) return "Unknown";
  if (s.signup_referrer === "direct") return "Direct";
  return /^(www[.])?google[.](com|[a-z]{2}|co[.][a-z]{2}|com[.][a-z]{2})$/i.test(s.signup_referrer)
    ? "Google referral" : "Other referral";
}

function landing(path: string | null) {
  if (!path) return "Unknown";
  if (path === "/") return "Home";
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

export function acquisition(signups: Signup[], cases: Activity[], checkouts: Activity[], now: number) {
  const saved = firstByUser(cases);
  const purchased = firstByUser(checkouts);
  const rows = new Map<string, { channel: string; landing: string; accounts: number; saved: number; buyers: number; converted: number }>();
  let pending = 0;
  for (const signup of signups) {
    const created = Date.parse(signup.created_at);
    const until = created + 14 * DAY;
    if (until > now) { pending++; continue; }
    const group = landing(signup.signup_landing_path);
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
