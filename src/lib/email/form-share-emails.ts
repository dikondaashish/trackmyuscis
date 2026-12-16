import { COMPANY } from "@/lib/company";
import { siteUrl } from "@/lib/email/unsubscribe";

/**
 * Emails for Form I-983 (docs/i983-plan.md): the employer link (phase 2), the evaluation
 * reminders (phase 3) and the link to sign an evaluation (phase 4). Short and plain, like a note from a person. The employer never signed up
 * with us, so their email says who asked for it, what it is and that it's safe to ignore if
 * unexpected. The student's name is never in a subject line.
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

/** For employers with more than one student: the page that lists every form sent to this email. */
const allInOnePlace = () => `More than one student? Sign in with this email at ${siteUrl()}/dashboard/employer to see all their forms in one place.`;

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
    allInOnePlace(),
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

const evalName = (kind: "mid" | "final") => (kind === "mid" ? "12-month evaluation" : "final evaluation");

/** To the employer, sent only when the student asks: read and sign the student's evaluation. Replies go to the student. */
export function evaluationSignEmail(input: { employerName: string; studentName: string; kind: "mid" | "final"; link: string; expiresAt: string }) {
  const what = evalName(input.kind);
  const subject = `A STEM OPT ${what} to sign (Form I-983)`;
  const hi = `Hi ${input.employerName},`;
  const paragraphs = [
    `${input.studentName} wrote their ${what} on Form I-983, their STEM OPT training plan, and asked us to send it to you to review and sign.`,
    "You'll see only their name and the evaluation. You can sign it online, or by hand when they bring you the form. You don't need an account.",
  ];
  const label = "Read and sign the evaluation";
  const after = [
    `The link works until ${longDate(input.expiresAt)}. Nothing is sent to the government.`,
    `Questions? Reply to this email to reach ${input.studentName}. If you weren't expecting it, you can ignore it.`,
    allInOnePlace(),
  ];
  const text = [hi, "", ...paragraphs.flatMap((t) => [t, ""]), `${label}: ${input.link}`, "", ...after.flatMap((t) => [t, ""]), LEGAL].join("\n");
  return { subject, text, html: html(subject, `${input.studentName} asked you to sign their ${what}.`, [hi, ...paragraphs], { href: input.link, label }, after) };
}

/** To the student, when their employer official signs an evaluation online. */
export function evaluationSignedEmail(input: { firstName: string | null; signerName: string; kind: "mid" | "final"; link: string }) {
  const what = evalName(input.kind);
  const subject = `Your employer signed your ${what}`;
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi,";
  const paragraphs = [`${input.signerName} signed your ${what} on Form I-983 online.`, "Download your form, check page 5 and give it to your DSO."];
  const label = "Open your Form I-983";
  const after = [`Karthik, ${COMPANY.product}`];
  const text = [hi, "", ...paragraphs.flatMap((t) => [t, ""]), `${label}: ${input.link}`, "", ...after, "", LEGAL].join("\n");
  return { subject, text, html: html(subject, `${input.signerName} signed your ${what}.`, [hi, ...paragraphs], { href: input.link, label }, after) };
}

/**
 * To the student who turned on reminders, a week before an evaluation's period ends or a report is due: an evaluation, a 6-month report, or both in one email (the 12- and
 * 24-month report falls in the same week as an evaluation).
 */
export function stemReminderEmail(input: {
  firstName: string | null;
  evaluation: { kind: "mid" | "final"; end: string; due: string } | null;
  report: { months: number; date: string } | null;
  link: string;
}) {
  const { evaluation, report } = input;
  const what = evaluation ? (evaluation.kind === "mid" ? "12-month evaluation" : "final evaluation") : "";
  const reportName = report ? `${report.months}-month report` : "";
  const subject = what && reportName ? `Your STEM OPT ${what} and ${reportName} are due soon` : `Your STEM OPT ${what || reportName} is due soon`;
  const hi = input.firstName ? `Hi ${input.firstName},` : "Hi,";
  const paragraphs = [
    ...(evaluation
      ? [`Your ${what} on Form I-983 covers your training up to ${longDate(evaluation.end)}. Write it, sign it with your employer, and give it to your DSO by ${longDate(evaluation.due)}.`]
      : []),
    ...(report
      ? [`Your ${reportName} to your DSO is due ${longDate(report.date)}. Confirm your name, address, employer and job status the way your school asks.`]
      : []),
  ];
  const label = evaluation ? "Write your evaluation" : "See your STEM OPT dates";
  const preheader = evaluation ? `Give it to your DSO by ${longDate(evaluation.due)}.` : `Confirm your details with your DSO by ${longDate(report!.date)}.`;
  const after = [`Karthik, ${COMPANY.product}`, "You asked us for this reminder. To stop them, turn off reminders on your Form I-983 page."];
  const text = [hi, "", ...paragraphs.flatMap((t) => [t, ""]), `${label}: ${input.link}`, "", ...after.flatMap((t) => [t, ""]), LEGAL].join("\n");
  return { subject, text, html: html(subject, preheader, [hi, ...paragraphs], { href: input.link, label }, after) };
}
