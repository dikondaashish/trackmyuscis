/**
 * The four return-visit emails (see notes.ts). Written like the welcome email: a short note from
 * a person, plain text, no logo or buttons, no price, and replies go to a real inbox.
 *
 * What they must never say: the prediction itself, the new status, or a price. None is passed in,
 * so none can leak. All link to the case page with ?unlock=1, which opens the plans for that case
 * (and shows the welcome price there, already applied).
 *
 * No imports from the app, so it can be tested on its own.
 */

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** IOE0912345678 → IOE•••••5678, so a forwarded email doesn't expose the whole number. */
const maskReceipt = (r: string) => `${r.slice(0, 3)}•••••${r.slice(-4)}`;

export type NoteInput = {
  /** Site address without a trailing slash. */
  site: string;
  /** "TrackMyUSCIS". */
  product: string;
  firstName: string | null;
  caseId: string;
  caseTitle: string;
  receiptNumber: string;
  /** The signed "Turn off case emails" page; null falls back to Settings. */
  unsubscribeUrl: string | null;
};

/** The case page, opening the plans for the case. */
export const unlockUrl = (site: string, caseId: string) => `${site}/dashboard/cases/${caseId}?unlock=1`;

type Body = {
  subject: string;
  /** Hidden preview line mail apps show after the subject. */
  preview: string;
  /** Paragraphs before the link. */
  lead: string[];
  /** The link's words, and the sentence it ends ("See it here" + "."). */
  link: string;
  /** Paragraphs after the link. */
  after: string[];
  /** Added to the small print under the signature. */
  fine?: string;
  /** How often this note is sent, for the small print. "once per case" when left out. */
  once?: string;
};

function note(input: NoteInput, body: Body) {
  const url = unlockUrl(input.site, input.caseId);
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi there,";
  const off = input.unsubscribeUrl ?? `${input.site}/dashboard/settings/preferences`;
  const signature = ["Karthik", input.product];
  const why = `You're getting this because case emails are on for your ${input.product} account. We send this note ${body.once ?? "once per case"}.`;
  const legal = `${input.product} is independent and not affiliated with USCIS or the U.S. government.${body.fine ? ` ${body.fine}` : ""}`;

  const text = [
    hi,
    "",
    ...body.lead.flatMap((p) => [p, ""]),
    `${body.link}: ${url}`,
    "",
    ...body.after.flatMap((p) => [p, ""]),
    "Questions? Just reply to this email.",
    "",
    ...signature,
    "",
    why,
    `Turn off case emails: ${off}`,
    legal,
  ].join("\n");

  const p = (inner: string, gap = 16) => `<p style="margin:0 0 ${gap}px;">${inner}</p>`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(body.subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:#FFFFFF;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:23px;color:#10223D;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(body.preview)}</div>
<div style="max-width:560px;">
${p(escape(hi))}
${body.lead.map((x) => p(escape(x))).join("\n")}
${p(`<a href="${escape(url)}" style="color:#285AC7;font-weight:600;">${escape(body.link)}</a>.`)}
${body.after.map((x) => p(escape(x))).join("\n")}
${p("Questions? Just reply to this email.", 24)}
${p(signature.map(escape).join("<br>"), 24)}
<p style="margin:0;font-size:12px;line-height:18px;color:#516176;">${escape(why)} <a href="${escape(off)}" style="color:#516176;text-decoration:underline;">Turn off case emails</a>.<br><br>${escape(legal)}</p>
</div>
</body></html>`;

  return { subject: body.subject, html, text };
}

/**
 * "Our prediction for your case is ready." Says how many decided cases it is worked out from,
 * and "decision date" only when the prediction is a date. Never the prediction.
 */
export function predictionNote(input: NoteInput & { cases: number; dated: boolean }) {
  const receipt = maskReceipt(input.receiptNumber);
  const what = input.dated ? "Our predicted decision date" : "Our prediction";
  const from = input.cases === 1 ? "the one decided case like yours" : `the ${input.cases} most recent decided cases like yours`;
  return note(input, {
    subject: `Our prediction for your ${input.caseTitle} is ready`,
    preview: `Worked out from ${from}.`,
    lead: [
      `Karthik from ${input.product} here. ${what} for your case "${input.caseTitle}" (${receipt}) is ready.`,
      `We worked it out from ${from}.`,
    ],
    link: "See it here",
    after: ["It comes with a plan for the case, which also emails you when our daily check detects a status change."],
    fine: "Our prediction is an estimate, not a promise about your case.",
  });
}

/** "USCIS updated your case." Says that the status changed, never what it changed to. */
export function statusChangeNote(input: NoteInput) {
  const receipt = maskReceipt(input.receiptNumber);
  return note(input, {
    subject: `USCIS updated your ${input.caseTitle}`,
    preview: "Open your case to see the new status.",
    lead: [`Karthik from ${input.product} here. USCIS changed the status of your case "${input.caseTitle}" (${receipt}).`],
    link: "See the new status",
    after: [
      "This is a one-time heads-up. To get an email every time the status changes, with the new status in it, turn on alerts for the case on the same page.",
    ],
  });
}

/**
 * The last day the welcome price can still be used, as "Saturday, December 13": the U.S. Pacific
 * date twelve hours before it ends. A price that ends in the small hours is then given the day
 * before, so nobody in the U.S. arrives on the day we named and finds it gone.
 */
export function welcomeLastDay(untilIso: string) {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/Los_Angeles" }).format(
    new Date(Date.parse(untilIso) - 12 * 3_600_000),
  );
}

/**
 * "Your welcome price ends on December 13." Says which day is the last and what it is for, never
 * the price: the case page shows that, already applied.
 */
export function welcomeEndingNote(input: NoteInput & { until: string; predictionReady: boolean; passName: string; passMonths: number }) {
  const receipt = maskReceipt(input.receiptNumber);
  const lastDay = welcomeLastDay(input.until);
  const adds = input.predictionReady
    ? "It emails you when our daily check detects a status change, and it opens our prediction for the case, which is ready."
    : "It emails you when our daily check detects a status change, and shows when a decision is likely where we have enough decided cases like yours.";
  return note(input, {
    // "December 13", without the weekday.
    subject: `Your welcome price ends on ${lastDay.replace(/^[^,]+, /, "")}`,
    preview: `${lastDay} is its last day.`,
    lead: [
      `Karthik from ${input.product} here. When you signed up, I saved a welcome price on your account. ${lastDay} is its last day.`,
      `It's for a ${input.passName} on your case "${input.caseTitle}" (${receipt}): one payment that covers the case until USCIS decides it, for up to ${input.passMonths} months. ${adds}`,
    ],
    link: "See your welcome price",
    after: ["After that day the regular price applies. Checking the case yourself on its page stays free."],
    fine: input.predictionReady ? "Our prediction is an estimate, not a promise about your case." : undefined,
    once: "once",
  });
}

/**
 * "Your plan isn't on yet." For someone who opened the payment page for a case and left without
 * paying: says nothing was charged, links back to the plans, and offers help. No price.
 */
export function checkoutLeftNote(input: NoteInput) {
  const receipt = maskReceipt(input.receiptNumber);
  return note(input, {
    subject: `Your plan for ${input.caseTitle} isn't on yet`,
    preview: "The payment page was closed before it finished. Nothing was charged.",
    lead: [
      `Karthik from ${input.product} here. You started a plan for your case "${input.caseTitle}" (${receipt}), but the payment page was closed before it finished. Nothing was charged, and the plan isn't on.`,
    ],
    link: "Pick up where you left off",
    after: ["If something on the payment page didn't work, or you'd like to know more about what a plan gives you, tell me and I'll help."],
  });
}
