import { COMPANY } from "@/lib/company";
import { PASS_MONTHS, PLAN_ADDS, PLANS, REFUND_DAYS, type PlanId } from "@/lib/billing/plans";
import { C, escape, maskReceipt } from "@/lib/email/case-status-email";
import { siteUrl } from "@/lib/email/unsubscribe";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const on = (iso: string | null) => (iso ? day.format(new Date(iso)) : null);
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export type PlanEmailInput = {
  firstName: string | null;
  plan: PlanId;
  /** What Stripe charged, in cents (0 with a full discount). */
  paidCents: number;
  /** The case the plan is on; null when it was removed while the person was paying. */
  onCase: { id: string; title: string; receiptNumber: string } | null;
  /** Passes: the last day covered. Monthly: when it renews. */
  coveredUntil: string | null;
  renewsOn: string | null;
  /** Case emails are switched off in Settings, so the plan would send nothing. */
  emailsOff: boolean;
  /** Family Pass: cases not yet used. Left out, it is worked out from onCase. */
  casesLeft?: number;
};

/** Sent once when a plan is bought: what was bought, what it covers and where to manage it. */
export function planEmail(input: PlanEmailInput) {
  const site = siteUrl();
  const billingUrl = `${site}/dashboard/settings/subscription`;
  const settingsUrl = `${site}/dashboard/settings/preferences`;
  const caseUrl = input.onCase ? `${site}/dashboard/cases/${input.onCase.id}` : `${site}/dashboard`;
  const greeting = input.firstName ? `Hi ${input.firstName},` : "Hi,";
  const name = PLANS[input.plan].name;
  const receipt = input.onCase ? maskReceipt(input.onCase.receiptNumber) : null;
  const monthly = input.plan === "monthly";
  const family = input.plan === "family";

  const subject = input.onCase ? `Email alerts are on for your ${input.onCase.title}` : `Your ${COMPANY.product} ${name} is ready`;
  const intro = input.onCase
    ? `Thank you. Email alerts are on for your case "${input.onCase.title}" (${receipt}).`
    : `Thank you. Your ${name} is ready. Open a case and choose "Turn on alerts" to use it.`;
  // What the plan turns on, in the homepage's "Every plan adds" words (PLAN_ADDS), so what
  // people read before and after paying matches. The estimate is scoped like everywhere else.
  const addsTitle = input.onCase ? "Now on for this case" : "What each case gets";
  const next = "We check USCIS for you about once a day. There is nothing else to set up.";

  const covers = monthly
    ? input.coveredUntil
      ? `Your paid month ends on ${on(input.coveredUntil)}. Your plan will not renew.`
      : `Renews every month${on(input.renewsOn) ? `, next on ${on(input.renewsOn)}` : ""}. Stops by itself once USCIS decides the case.`
    : `Until USCIS decides ${family ? "each case" : "the case"}${on(input.coveredUntil) ? `, up to ${on(input.coveredUntil)}` : `, up to ${PASS_MONTHS} months`}.`;
  const rows: [string, string][] = [
    ["Plan", name],
    ["Paid", `${money(input.paidCents)}${monthly ? " for the first month" : ", one payment"}`],
    ["Covers", covers],
  ];
  if (family) {
    const left = input.casesLeft ?? PLANS.family.cases - (input.onCase ? 1 : 0);
    rows.push(["Cases", `${PLANS.family.cases} in total, ${left} still to use. Turn on alerts from any case page.`]);
  }

  const terms = monthly
    ? "Cancel any time from your case page or from Plans and billing. It then ends when the month you paid for ends."
    : `Full refund if you ask within ${REFUND_DAYS} days of paying. Write to ${COMPANY.email.support}.`;
  const offNote = input.emailsOff ? "Case emails are turned off in your settings, so nothing will be sent until you turn them on." : null;
  const disclaimer = `${COMPANY.product} is an independent immigration tracking platform. Not affiliated with USCIS or the U.S. government. A plan pays for decision estimates and emails about status changes; it does not speed up a case.`;

  const text = [
    greeting,
    "",
    intro,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `${addsTitle}:`,
    ...PLAN_ADDS.map((a) => `- ${a}`),
    "",
    next,
    offNote ? `\n${offNote} Turn them on: ${settingsUrl}` : null,
    "",
    `${input.onCase ? "See your case" : "Open your cases"}: ${caseUrl}`,
    `Plans, payment method and receipts: ${billingUrl}`,
    "",
    terms,
    "",
    disclaimer,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:0;background:${C.cloud};font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${C.midnight};">
<div style="display:none;max-height:0;overflow:hidden;">${escape(name)}: ${escape(covers)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cloud};padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
<tr><td style="padding:0 4px 20px;"><img src="${site}/brand/logo-primary.png" width="168" alt="TrackMyUSCIS" style="display:block;height:auto;border:0;"></td></tr>
<tr><td style="background:#FFFFFF;border:1px solid ${C.border};border-radius:12px;padding:28px 24px;">
<p style="margin:0 0 12px;font-size:15px;line-height:22px;">${escape(greeting)}</p>
<p style="margin:0 0 20px;font-size:15px;line-height:22px;">${
    input.onCase
      ? `Thank you. Email alerts are on for your case <strong>${escape(input.onCase.title)}</strong> <span style="color:${C.slate};white-space:nowrap;">(${escape(receipt ?? "")})</span>.`
      : escape(intro)
  }</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ice};border-radius:10px;">
<tr><td style="padding:6px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows
  .map(
    ([label, value], i) =>
      `<tr><td valign="top" width="72" style="padding:10px 12px 10px 0;font-size:13px;line-height:20px;color:${C.slate};${i ? `border-top:1px solid ${C.border};` : ""}">${escape(label)}</td><td valign="top" style="padding:10px 0;font-size:14px;line-height:20px;color:${C.midnight};${i === 0 ? "font-weight:600;" : ""}${i ? `border-top:1px solid ${C.border};` : ""}">${escape(value)}</td></tr>`,
  )
  .join("\n")}
</table>
</td></tr></table>
<p style="margin:20px 0 8px;font-size:14px;line-height:20px;font-weight:600;color:${C.midnight};">${escape(addsTitle)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${PLAN_ADDS.map(
  (a) =>
    `<tr><td valign="top" width="22" style="padding:3px 0;font-size:14px;line-height:21px;color:${C.teal};font-weight:600;">&#10003;</td><td valign="top" style="padding:3px 0;font-size:14px;line-height:21px;color:${C.midnight};">${escape(a)}</td></tr>`,
).join("\n")}
</table>
<p style="margin:16px 0 0;font-size:14px;line-height:21px;color:${C.slate};">${escape(next)}</p>
${offNote ? `<p style="margin:12px 0 0;font-size:14px;line-height:21px;color:#A85D11;">${escape(offNote)} <a href="${escape(settingsUrl)}" style="color:#A85D11;text-decoration:underline;">Turn them on</a>.</p>` : ""}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;"><tr><td style="border-radius:8px;background:${C.blue};">
<a href="${escape(caseUrl)}" style="display:inline-block;padding:11px 18px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">${input.onCase ? "See your case" : "Open your cases"}</a>
</td></tr></table>
<p style="margin:20px 0 0;font-size:13px;line-height:20px;color:${C.slate};"><a href="${escape(billingUrl)}" style="color:${C.blue};text-decoration:underline;">Plans, payment method and receipts</a></p>
</td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:18px;color:${C.slate};">
${escape(terms)}<br><br>
${escape(disclaimer)}
</td></tr>
</table>
</td></tr></table>
</body></html>`;

  return { subject, html, text };
}
