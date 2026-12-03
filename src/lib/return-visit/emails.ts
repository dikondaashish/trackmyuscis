/**
 * The two return-visit emails (see notes.ts). Written like the welcome email: a short note from
 * a person, plain text, no logo or buttons, no price, and replies go to a real inbox.
 *
 * What they must never say: the prediction itself, or the new status. Neither is passed in, so
 * neither can leak. Both link to the case page with ?unlock=1, which opens the plans for that case.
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
};

function note(input: NoteInput, body: Body) {
  const url = unlockUrl(input.site, input.caseId);
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi there,";
  const off = input.unsubscribeUrl ?? `${input.site}/dashboard/settings/preferences`;
  const signature = ["Karthik", input.product];
  const why = `You're getting this because case emails are on for your ${input.product} account. We send this note once per case.`;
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
    after: ["It comes with a plan for the case, which also emails you as soon as USCIS changes the status."],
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
