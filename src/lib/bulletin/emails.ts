import { COMPANY } from "@/lib/company";
import { escape } from "@/lib/email/case-status-email";
import { siteUrl } from "@/lib/email/unsubscribe";
import { plain, type BulletinPost } from "./posts";

/**
 * The two emails of the Visa Bulletin list. Both read like a short note from a person: plain
 * text, no logo or buttons, one link, and replies go to a real inbox (see welcome-email.ts).
 */
const SIGNATURE = ["Karthik", COMPANY.product];
const LEGAL = `${COMPANY.product} is independent and not affiliated with USCIS or the U.S. government.`;

/** The sender name for both: a person's name helps a mail app treat it as a personal note. */
export const BULLETIN_FROM = `Karthik at ${COMPANY.product}`;

const p = (inner: string, gap = 16) => `<p style="margin:0 0 ${gap}px;">${inner}</p>`;
const a = (href: string, label: string) => `<a href="${escape(href)}" style="color:#285AC7;font-weight:600;">${escape(label)}</a>`;
const small = (inner: string) => `<p style="margin:0 0 4px;font-size:12px;line-height:18px;color:#516176;">${inner}</p>`;

function page(subject: string, preview: string, body: string) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:#FFFFFF;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:23px;color:#10223D;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(preview)}</div>
<div style="max-width:560px;">
${body}
</div>
</body></html>`;
}

/** Sent when someone types their address into the form: nothing else is sent until they press the link. */
export function bulletinConfirmEmail(input: { confirmUrl: string }) {
  const subject = "Confirm your Visa Bulletin emails";
  const ask = `You asked ${COMPANY.product} to email you when each month's Visa Bulletin is out. Confirm it's you and you're on the list:`;
  const promise = "One short email a month, and a link in each one to stop them.";
  const ignore = "If you didn't ask for this, ignore this email and we won't add you.";

  const text = ["Hi there,", "", ask, input.confirmUrl, "", promise, "", ignore, "", ...SIGNATURE, "", LEGAL].join("\n");
  const html = page(
    subject,
    "One click and you're on the list.",
    [
      p("Hi there,"),
      p(escape(ask)),
      p(a(input.confirmUrl, "Yes, email me the Visa Bulletin")),
      p(escape(promise)),
      p(escape(ignore), 24),
      p(SIGNATURE.map(escape).join("<br>"), 24),
      small(escape(LEGAL)),
    ].join("\n"),
  );
  return { subject, html, text };
}

/** Sent once per subscriber when a month's bulletin is out. The post's short answer is the body. */
export function bulletinOutEmail(input: { post: BulletinPost; unsubscribeUrl: string }) {
  const { post } = input;
  const subject = `The ${post.bulletin.month} Visa Bulletin is out`;
  const answer = plain(post.answer);
  const link = `${siteUrl()}/blog/${post.slug}`;
  const more = "Every date and what moved";
  const why = `You asked for this email on ${COMPANY.domain}.`;

  const text = ["Hi there,", "", answer, "", `${more}: ${link}`, "", ...SIGNATURE, "", `${why} Stop these emails: ${input.unsubscribeUrl}`, LEGAL].join("\n");
  const html = page(
    subject,
    answer,
    [
      p("Hi there,"),
      p(escape(answer)),
      p(`${a(link, more)}.`, 24),
      p(SIGNATURE.map(escape).join("<br>"), 24),
      small(`${escape(why)} <a href="${escape(input.unsubscribeUrl)}" style="color:#516176;">Stop these emails</a>.`),
      small(escape(LEGAL)),
    ].join("\n"),
  );
  return { subject, html, text };
}
