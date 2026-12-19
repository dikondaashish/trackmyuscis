import { createAdminClient } from "@/lib/supabase/admin";
import { acquisition, dailySignups, DAY, type Activity, type Signup } from "@/lib/acquisition";
import { appPanel, appSectionTitle } from "@/lib/ui";

/** Render only under AdminOnly. A family purchase can have five slots. Count each account once. */
async function loadAcquisition() {
  const db = createAdminClient()!;
  const now = Date.now();
  const since = new Date(now - 42 * DAY).toISOString();
  const [signups, cases, checkouts] = await Promise.all([
    db.from("profiles").select("user_id,created_at,signup_referrer,signup_utm_source,signup_utm_medium,signup_landing_path", { count: "exact" })
      .gte("created_at", since).returns<Signup[]>(),
    db.from("cases").select("user_id,created_at", { count: "exact" }).gte("created_at", since).returns<Activity[]>(),
    db.from("alert_plans").select("user_id,created_at", { count: "exact" })
      .gte("created_at", since).eq("slot", 0).not("stripe_session_id", "is", null).returns<Activity[]>(),
  ]);
  // Do not present truncated or failed database reads as conversion rates.
  if ([signups, cases, checkouts].some((r) => r.error || !r.data || r.count !== r.data.length)) {
    return null;
  }
  const args = [signups.data!, cases.data!, checkouts.data!, now] as const;
  return { ...acquisition(...args), daily: dailySignups(signups.data!), weekly: acquisition(...args, true).rows };
}

export async function Acquisition() {
  const report = await loadAcquisition();
  if (!report) return <p className={appPanel}>Signup conversion data is incomplete. Check the reporting window and database row limit.</p>;
  const { rows, pending } = report;
  return (
    <section className={appPanel}>
      <h2 className={appSectionTitle}>From signup to checkout</h2>
      <details className="my-3">
        <summary className="cursor-pointer text-small font-semibold text-blue">Daily signup sources and landing pages</summary>
        <p className="mt-2 text-caption text-slate">Last 42 days, Eastern time. Today and the first day may be partial. No referrer includes private shares. Unknown means the source was unavailable. Share labels identify the link used.</p>
        <div className="mt-2 max-h-80 overflow-auto">
          <table className="w-full text-left text-small whitespace-nowrap tabular-nums">
            <thead className="sticky top-0 bg-white"><tr>{["Date", "Source", "First page", "Signups"].map(h =>
              <th key={h} scope="col" className="border-b border-border py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{report.daily.map(r =>
              <tr key={[r.date,r.channel,r.page].join("|")} className="border-b border-border">
                <td className="py-2 pr-4">{r.date}</td><td className="pr-4">{r.channel}</td><td className="pr-4">{r.page}</td><td>{r.count}</td>
              </tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="mt-1 text-small text-slate">
        Accounts created 14 to 42 days ago, grouped by signup visit. Each account counts once in its first 14 days.
        Another {pending} recent accounts are still in that window.
      </p>
      {rows.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-small whitespace-nowrap tabular-nums">
            <thead><tr>{["Source", "First page", "Signups", "Saved a case", "Checked out", "Saved then checked out"].map((h) =>
              <th key={h} scope="col" className="border-b border-border py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.channel + r.landing} className="border-b border-border">
                  <td className="py-2 pr-4">{r.channel}</td><td className="pr-4">{r.landing}</td>
                  <td>{r.accounts}</td><td>{r.saved}</td><td>{r.buyers}</td>
                  <td>{r.saved ? `${r.converted} of ${r.saved} (${Math.round(100 * r.converted / r.saved)}%)` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details className="mt-4">
        <summary className="cursor-pointer text-small font-semibold text-blue">Selected landing pages by signup week</summary>
        <p className="mt-2 text-caption text-slate">Weeks start Monday UTC. Only accounts aged 14 to 42 days appear, so the first and last weeks can be partial. A checkout is counted once per account.</p>
        {report.weekly.length === 0 ? <p className="mt-2 text-small">No eligible signups from these pages yet.</p> : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-small whitespace-nowrap tabular-nums">
              <thead><tr>{["Week and page", "Source", "Signups", "Saved a case", "Checked out"].map(h =>
                <th key={h} scope="col" className="border-b border-border py-2 pr-4">{h}</th>)}</tr></thead>
              <tbody>{report.weekly.sort((a,b) => b.landing.localeCompare(a.landing)).map(r =>
                <tr key={r.channel + r.landing} className="border-b border-border">
                  <td className="py-2 pr-4">{r.landing}</td><td>{r.channel}</td><td>{r.accounts}</td><td>{r.saved}</td><td>{r.buyers}</td>
                </tr>)}</tbody>
            </table>
          </div>
        )}
      </details>
      <p className="mt-3 text-caption text-slate">
        Removed cases are excluded. Completed Stripe checkouts include discounted and later refunded plans.
        A Google referral may include untagged ads. Unknown means no source was recorded.
      </p>
    </section>
  );
}
