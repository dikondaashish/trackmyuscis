import { COMPANY } from "@/lib/company";

/**
 * Emails for the I-983 employer link (docs/i983-plan.md, phase 2). Short and plain, like a note
 * from a person: the employer never signed up with us, so the email says who asked for it, what
 * it is and that it's safe to ignore if unexpected. The student's name is never in the subject.
 */

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const LEGAL = `${COMPANY.product} is an independent immigration tracking platform. Not affiliated with USCIS, ICE or the U.S. government.`;

function html(subject: string, preheader: string, paragraphs: string[], link: { href: string; label: string }, after: string[]) {
  const p = (inner: string) => `<p style="margin:0 0 16px;">${inner}</p>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:#FFFFFF;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:23px;color:#10223D;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(preheader)}</div>
<div style="max-width:560px;">
${paragraphs.map((t) => p(escape(t))).join("\n")}
${p(`<a href="${escape(link.href)}" style="color:#285AC7;font-weight:600;">${escape(link.label)}</a>`)}
${after.map((t) => p(escape(t))).join("\n")}
<p style="margin:24px 0 0;font-size:12px;line-height:18px;color:#516176;">${escape(LEGAL)}</p>
</div>
</body></html>`;
}

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** To the employer, sent only when the student asks. Replies go to the student. */
export function employerInviteEmail(input: { employerName: string; studentName: string; link: string; expiresAt: string }) {
  const subject = "Your part of a STEM OPT training plan (Form I-983)";
  const hi = `Hi ${input.employerName},`;
  const paragraphs = [
    `${input.studentName} is applying for the STEM OPT extension and asked us to send you this link to complete your part of their training plan, Form I-983.`,
    `You'll see the employer sections and the training plan, with what ${input.studentName} has filled in so far. Check each answer, complete the rest and send it back. You don't need an account.`,
  ];
  const label = "Open the training plan";
  const after = [
    `The link works until ${longDate(input.expiresAt)}. When you're done, ${input.studentName} prints the form and brings it to you to sign. Nothing is sent to the government.`,
    `Questions? Reply to this email to reach ${input.studentName}. If you weren't expecting it, you can ignore it.`,
  ];
  const text = [hi, "", ...paragraphs.flatMap((t) => [t, ""]), `${label}: ${input.link}`, "", ...after.flatMap((t) => [t, ""]), LEGAL].join("\n");
  return { subject, text, html: html(subject, `${input.studentName} asked you to complete your part of their Form I-983.`, [hi, ...paragraphs], { href: input.link, label }, after) };
}

/** To the student, when their employer sends their part back. */
export function employerFinishedEmail(input: { firstName: string | null; employerName: string; link: string }) {
  const subject = "Your employer finished their part of your I-983";
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi,";
  const paragraphs = [`${input.employerName} finished their part of your Form I-983 training plan.`, "Open your form to add their answers, check everything and download it for signing."];
  const label = "Open your Form I-983";
  const after = [`Karthik, ${COMPANY.product}`];
  const text = [hi, "", ...paragraphs.flatMap((t) => [t, ""]), `${label}: ${input.link}`, "", ...after, "", LEGAL].join("\n");
  return { subject, text, html: html(subject, `${input.employerName} finished their part of your training plan.`, [hi, ...paragraphs], { href: input.link, label }, after) };
}
