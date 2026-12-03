import { COMPANY } from "@/lib/company";
import { escape } from "@/lib/email/case-status-email";
import { siteUrl } from "@/lib/email/unsubscribe";

/**
 * Sent once, right after sign-up. Written like a note from a person, not a newsletter:
 * plain text, no logo or buttons, short, and replies go to a real inbox.
 *
 * No price or coupon code in it: those make Gmail file it under Promotions. The welcome
 * price (src/lib/billing/welcome.ts) shows in the app, already applied, once they add a case.
 */
export function welcomeEmail(input: { firstName: string | null; offer: boolean }) {
  const site = siteUrl();
  const addCase = `${site}/dashboard`;
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi there,";
  const subject = input.firstName ? `Welcome to ${COMPANY.product}, ${input.firstName}` : `Welcome to ${COMPANY.product}`;

  // Short on purpose: welcome emails of 50 to 125 words with one clear action do best.
  const intro = `I'm Karthik from ${COMPANY.product}. Thanks for signing up. Here's how it works:`;
  // The homepage's three "How tracking a USCIS case works" steps, in Karthik's words, ending on
  // the tagline's promise. USCIS's estimate is on every case; ours only where we have enough cases.
  const points = [
    "Add your receipt number from your USCIS receipt notice.",
    "We check your case with USCIS about once a day, so you don't have to.",
    "Your case page shows when a decision is likely: USCIS's own estimate and, for many kinds of case, our estimate from real cases like yours.",
  ];
  const offer = input.offer
    ? "I've also saved a welcome price on your account, just for you, for this week. You'll see it when you add your case."
    : null;
  const action = "Add your receipt number to start:";
  const signature = ["Karthik", COMPANY.product];
  const legal = `${COMPANY.product} is independent and not affiliated with USCIS or the U.S. government.`;

  const text = [
    hi,
    "",
    intro,
    "",
    ...points.map((pt, i) => `${i + 1}. ${pt}`),
    "",
    ...(offer ? [offer, ""] : []),
    `${action} ${addCase}`,
    "",
    "Questions? Just reply to this email.",
    "",
    ...signature,
    "",
    legal,
  ].join("\n");

  const p = (inner: string, gap = 16) => `<p style="margin:0 0 ${gap}px;">${inner}</p>`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:#FFFFFF;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:23px;color:#10223D;">
<div style="display:none;max-height:0;overflow:hidden;">Know when to expect a decision on your case. A quick hello from Karthik.</div>
<div style="max-width:560px;">
${p(escape(hi))}
${p(escape(intro))}
<ol style="margin:0 0 16px;padding-left:20px;">${points.map((pt) => `<li style="margin:0 0 4px;">${escape(pt)}</li>`).join("")}</ol>
${offer ? p(escape(offer)) : ""}
${p(`<a href="${escape(addCase)}" style="color:#285AC7;font-weight:600;">Add your receipt number</a> to start.`)}
${p("Questions? Just reply to this email.", 24)}
${p(signature.map(escape).join("<br>"), 24)}
<p style="margin:0;font-size:12px;line-height:18px;color:#516176;">${escape(legal)}</p>
</div>
</body></html>`;

  return { subject, html, text };
}
