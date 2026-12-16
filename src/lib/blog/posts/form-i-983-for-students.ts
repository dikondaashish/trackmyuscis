/**
 * Facts checked 2026-12-16 against SEVP's Study in the States pages and the SEVIS Help Hub STEM
 * OPT page (see i983-sources.ts), and the USCIS STEM OPT page for the I-765 filing window.
 */
import cover from "@/assets/blog/form-i-983-for-students.jpg";
import type { BlogPost } from "../types";
import { I983_SRC } from "./i983-sources";
import { OPT_SRC } from "./opt-sources";

export const formI983ForStudents: BlogPost = {
  slug: "form-i-983-for-students",
  title: "Form I-983 for students: your STEM OPT training plan, step by step",
  seoTitle: "Form I-983 for Students: STEM OPT Training Plan Steps",
  description:
    "How to complete Form I-983 for STEM OPT: your part, your employer's part, writing Section 5, and the evaluations, 6-month reports and changes that follow.",
  topic: "Students & OPT",
  published: "2026-12-16",
  author: "kiran",
  updated: "2026-12-16",
  cover: {
    src: cover,
    alt: "A young graduate fills in a multi-page form with a checklist on her laptop, with a wall calendar with circled dates, a coffee mug and an open notebook beside her",
  },
  answer:
    "Form I-983 is the training plan you and your employer complete before your DSO can recommend the STEM OPT extension. You fill in Section 1 and sign Section 2. Your employer completes Sections 3, 4 and 6, and you write the Section 5 training plan together. After the extension starts, you write a 12-month and a final self-evaluation, confirm your details with your DSO every 6 months, and update the plan if something material changes.",
  takeaways: [
    "Section 1 and the Section 2 signature are yours. Sections 3, 4 and 6 are your employer's.",
    "Section 5, the training plan, is written together with your employer.",
    "Your DSO can't recommend STEM OPT until they have the completed, signed form.",
    "File Form I-765 within 60 days of your DSO's recommendation, and before your OPT ends.",
    "Write a 12-month and a final self-evaluation, each due within 10 days after its period ends.",
    "Confirm your name, address, employer and job with your DSO at 6, 12, 18 and 24 months.",
  ],
  sections: [
    {
      id: "who-does-what",
      heading: "Who fills in what",
      blocks: [
        {
          kind: "table",
          caption: "Form I-983, section by section",
          head: ["Section", "What", "Who"],
          rows: [
            ["1", "Your name, school, DSO, SEVIS ID, degree, CIP code, work permit number and the STEM OPT dates you're asking for", "You"],
            ["2", "Your signature", "You"],
            ["3 and 4", "Company details, hours, pay and the employer's certification", "Your employer"],
            ["5", "The training plan: your role, goals, supervision and how progress is measured", "You and your employer together"],
            ["6", "The employer official's final signature", "Your employer"],
            ["Page 5", "Your 12-month and final self-evaluations", "You write, your employer signs"],
          ],
        },
        "SEVP says students can't complete their own Sections 3 to 6 or act as their own employer. Your employer has to fill in and certify their part.",
      ],
    },
    {
      id: "steps",
      heading: "Step by step",
      blocks: [
        {
          kind: "steps",
          items: [
            { title: "Check your degree and employer", text: "Your degree's CIP code must be on the STEM list, and your employer must be enrolled in E-Verify and give you at least 20 hours a week of paid work." },
            { title: "Fill in Section 1", text: "Use your Form I-20 for the school code, SEVIS ID and CIP code, and your work permit card for its number. The STEM OPT period starts the day after your current OPT ends." },
            { title: "Get your employer's part", text: "Your supervisor or HR completes Sections 3, 4 and 6. Agree the Section 5 training plan together." },
            { title: "Sign and give it to your DSO", text: "You sign Section 2, an employer official signs Sections 4 and 6, and you give the form to your DSO the way your school asks." },
            { title: "File Form I-765", text: "After your DSO recommends you and gives you a new I-20, file Form I-765 under category (c)(3)(C), within 60 days of the recommendation and before your OPT ends." },
          ],
        },
      ],
    },
    {
      id: "section-5",
      heading: "Writing Section 5",
      blocks: [
        "Section 5 is where most forms come back for changes. Your DSO checks that it covers four things:",
        [
          "**Your role**, and how it relates to your STEM degree.",
          "**Goals and objectives**: the specific skills and knowledge you'll gain, and how and when.",
          "**Oversight**: who supervises you and how often you meet.",
          "**Measures and assessments**: how your employer will check your progress.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Be specific",
          text: "\"Learn cloud skills\" is vague. \"Design and deploy two data pipelines on our cloud platform by month 6, reviewed by a senior engineer\" shows a goal, how you'll reach it and when.",
        },
      ],
    },
    {
      id: "after",
      heading: "After the extension starts",
      blocks: [
        {
          kind: "table",
          caption: "What's due during STEM OPT",
          head: ["When", "What", "Due"],
          rows: [
            ["6, 12, 18 and 24 months", "Validation report: confirm your name, address, employer and job status with your DSO", "Around each date, the way your school asks"],
            ["After 12 months", "12-month self-evaluation, signed by your employer", "Within 10 days after the period ends"],
            ["At the end, or when you leave a job", "Final self-evaluation, signed by your employer", "Within 10 days"],
          ],
        },
        "Skipping the final evaluation can put your status at risk, SEVP warns, so don't leave it until you've moved on.",
      ],
    },
    {
      id: "changes",
      heading: "Changes and new jobs",
      blocks: [
        "Update your plan when something material changes: a new EIN after a restructuring, a pay cut that isn't from fewer hours, a big drop in hours or under 20 a week, or new goals. You and your employer sign the modified form and give it to your DSO as soon as you can.",
        "Changing employers? Give your DSO a final evaluation for the old job within 10 days of leaving, and a new Form I-983 for the new job. Report the new employer within 10 days.",
      ],
    },
    {
      id: "fill-it-in",
      heading: "Filling it in on TrackMyUSCIS",
      blocks: [
        [
          "**Plain questions, the official form out.** Each Section 5 box has a hint, an example and a count of what fits. Details can be filled in from your saved I-20 and work permit.",
          "**Your employer's part, by link.** Send your supervisor a link to complete Sections 3 to 6. They never see your SEVIS ID, work permit or school details.",
          "**Sign online, where your DSO accepts it.** Or print and sign by hand.",
          "**Evaluations and reminders.** Write your 12-month and final evaluations on the same form, and get an email a week before each evaluation and 6-month report is due.",
        ],
        "It's free with an account, and your answers stay behind your Documents passcode. [Fill in Form I-983](/forms/i-983/fill).",
      ],
    },
  ],
  faq: [
    {
      q: "Can I fill in my employer's sections of Form I-983?",
      a: "No. SEVP says students can't complete Sections 3 to 6 or act as their own employer. Your employer fills in and certifies them.",
    },
    {
      q: "Do I send Form I-983 to USCIS?",
      a: "No. It goes to your DSO. Your Form I-765 goes to USCIS. Keep a copy of the I-983 yourself.",
    },
    {
      q: "When are the I-983 evaluations due?",
      a: "Within 10 days after each period ends: after your first 12 months, and at the end of STEM OPT or when you leave the job.",
    },
    {
      q: "What is the STEM OPT validation report?",
      a: "A check-in with your DSO at 6, 12, 18 and 24 months confirming your name, address, employer and job status.",
    },
    {
      q: "Do I need a new I-983 if I change jobs?",
      a: "Yes. A final evaluation for the old job within 10 days of leaving, and a new Form I-983 for the new employer.",
    },
  ],
  sources: [I983_SRC.students, I983_SRC.overview, I983_SRC.sevisStem, I983_SRC.employers, OPT_SRC.stem, I983_SRC.form],
  fill: "i-983",
  links: [
    { href: "/forms/i-983", label: "Form I-983: the STEM OPT training plan" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026: eligibility and the 180-day rule" },
    { href: "/blog/form-i-983-for-employers", label: "Form I-983 for employers: your part, for every student in one place" },
    { href: "/blog/form-i-983-for-schools", label: "Form I-983 for DSOs: what to check before you recommend STEM OPT" },
  ],
};
