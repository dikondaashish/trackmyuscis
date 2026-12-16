/**
 * Facts checked 2026-12-16 against SEVP's Study in the States pages (see i983-sources.ts).
 * The TrackMyUSCIS part describes only what is live: the employer link, online signing and the
 * employer page at /dashboard/employer.
 */
import cover from "@/assets/blog/form-i-983-for-employers.jpg";
import type { BlogPost } from "../types";
import { I983_SRC } from "./i983-sources";

export const formI983ForEmployers: BlogPost = {
  slug: "form-i-983-for-employers",
  title: "Form I-983 for employers: your part of a STEM OPT training plan, for every student in one place",
  seoTitle: "Form I-983 for Employers: Sections 3 to 6 Explained",
  description:
    "What employers fill in and sign on Form I-983, who signs, evaluations, the 5-day reporting rule, and how to keep every STEM OPT student's plan in one place.",
  topic: "Students & OPT",
  published: "2026-12-16",
  author: "charlie",
  updated: "2026-12-16",
  cover: {
    src: cover,
    alt: "A smiling manager with glasses reviews a grid of training plan cards on a large monitor, with folders on his desk and three engineers working at a table behind him",
  },
  answer:
    "Form I-983 is the training plan a STEM OPT student gives their school before the extension. As the employer, you complete Sections 3 to 6: your company details, an official's certification, the training plan you write with the student, and a final signature. Later you sign the student's 12-month and final self-evaluations, tell the school within five business days if the student leaves, and update the plan when something material changes.",
  takeaways: [
    "Sections 3 to 6 are yours. SEVP says a student can't complete them for you.",
    "An official with signatory authority signs Sections 4 and 6. It can be the same person for both, but doesn't have to be.",
    "You sign the student's 12-month and final self-evaluations. Each is due within 10 days after its period ends.",
    "Report a termination or departure to the student's DSO within five business days. An email is enough.",
    "A new EIN, a pay cut not tied to fewer hours, or a big drop in hours needs an updated plan.",
    "With TrackMyUSCIS, sign in with your work email to see every student's plan and evaluation in one list.",
  ],
  sections: [
    {
      id: "what-you-fill-in",
      heading: "What you fill in",
      blocks: [
        "The student starts the form and returns it to their designated school official (DSO). Your part is Sections 3 to 6:",
        {
          kind: "table",
          caption: "The employer's sections of Form I-983",
          head: ["Section", "What goes in it", "Who signs"],
          rows: [
            ["3. Employer information", "Company name, address and website, EIN, NAICS code, full-time employees in the U.S., start date, hours per week and pay", "Nobody"],
            ["4. Employer certification", "Your promises about the job and the pay", "An official with signatory authority"],
            ["5. Training plan", "The student's role, goals, how you supervise them and how you measure progress, written with the student", "Nobody"],
            ["6. Employer official certification", "That everything on the form is true", "An official with signatory authority (can be the same person as Section 4)"],
          ],
        },
        "SEVP says students may not fill out Sections 3 to 6 themselves or act as their own employer. If the student's copy already has something in your sections, check every answer: you're the one certifying it.",
      ],
    },
    {
      id: "before-you-sign",
      heading: "What you certify",
      blocks: [
        "By signing, the official confirms under penalty of perjury that the form is true and correct, and that:",
        [
          "Your company is **enrolled in E-Verify** and has an **EIN**.",
          "The student works **at least 20 hours a week**.",
          "Their pay is **commensurate with similarly situated U.S. workers**. If you employ two or fewer of those, compare with similar companies of your size and industry in the area.",
          "The student **won't replace** a full-time or part-time, temporary or permanent U.S. worker.",
          "You have the resources and supervisors to deliver the training plan.",
        ],
        {
          kind: "callout",
          tone: "tip",
          title: "Already have a training program?",
          text: "SEVP says you can describe an existing training program for supervision and assessment, as long as it meets DHS's requirements.",
        },
      ],
    },
    {
      id: "after-approval",
      heading: "After the extension starts",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Sign the 12-month evaluation",
              text: "The student writes a self-evaluation after the first 12 months. Your official reviews it and signs to confirm it's accurate. It's due to the DSO no later than 10 days after the period ends.",
            },
            {
              title: "Sign the final evaluation",
              text: "At the end of the extension, or when the student leaves your company, they write a final self-evaluation. You sign it, and it's due within 10 days.",
            },
            {
              title: "Update the plan when something material changes",
              text: "A new EIN after a restructuring, a pay cut not tied to fewer hours, a big drop in hours or under 20 a week, or new goals means a modified Form I-983. You and the student sign it and give it to the DSO at the earliest opportunity.",
            },
            {
              title: "Report a departure within five business days",
              text: "If the student's job ends early for any reason, tell their DSO no later than five business days later. An email to the DSO is acceptable. A student who doesn't report to work for five business days in a row without your consent counts as having left.",
            },
          ],
        },
      ],
    },
    {
      id: "site-visits",
      heading: "Site visits",
      blocks: [
        "DHS can visit to check that the training matches the plan. It gives at least 48 hours' notice, unless the visit follows a complaint or other evidence of a problem. DHS may first ask for information by email or phone, and may ask how you compared the student's pay with similar U.S. workers.",
      ],
    },
    {
      id: "one-place",
      heading: "Every student's plan in one place",
      blocks: [
        "With several STEM OPT students, the paperwork spreads across email threads and printed copies. On TrackMyUSCIS, the student invites you from their own account, and everything they send you lands in one list:",
        [
          "**Fill in your part online.** The link opens Sections 3 to 6 and the training plan. Save as you go and send it back. You never see the student's SEVIS ID, work permit or school details.",
          "**Sign online, if the school accepts it.** Your official can sign Sections 4 and 6, and each evaluation, with a typed name or a drawn signature. Printing and signing by hand still works.",
          "**See all your students together.** [Sign in with your work email](/sign-in?next=/dashboard/employer) to see every training plan and evaluation sent to that address, and whether each is waiting for you, sent back or signed.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "Use the email the student invited",
          text: "The list shows forms sent to the email you sign in with. If a student used a different address, ask them to send you a new link.",
        },
      ],
    },
  ],
  faq: [
    {
      q: "Can the student fill in the employer sections of Form I-983?",
      a: "No. SEVP says students may not fill out Sections 3 to 6 themselves or act as their own employer. The employer completes and certifies them.",
    },
    {
      q: "Who should sign Form I-983 for the employer?",
      a: "An official with signatory authority who knows the student's goals and performance. Sections 4 and 6 can be signed by the same person or by two different people.",
    },
    {
      q: "How fast must an employer report that a STEM OPT student left?",
      a: "Within five business days of the termination or departure, to the student's DSO. Email is fine.",
    },
    {
      q: "Does DHS visit STEM OPT employers?",
      a: "It can. DHS gives at least 48 hours' notice, except when a visit follows a complaint or evidence of noncompliance.",
    },
    {
      q: "Is there a fee for the employer?",
      a: "No. Form I-983 has no fee. The student pays the USCIS fee for their Form I-765.",
    },
  ],
  sources: [I983_SRC.employers, I983_SRC.reporting, I983_SRC.siteVisits, I983_SRC.overview, I983_SRC.form],
  links: [
    { href: "/forms/i-983", label: "Form I-983: the STEM OPT training plan" },
    { href: "/blog/form-i-983-for-schools", label: "Form I-983 for DSOs: what to check before you recommend STEM OPT" },
    { href: "/blog/form-i-983-for-students", label: "Form I-983 for students: your STEM OPT training plan, step by step" },
    { href: "/blog/stem-opt-extension-2026", label: "STEM OPT extension in 2026: eligibility and the 180-day rule" },
  ],
};
