/**
 * Facts checked 2026-12-16 against SEVP's Study in the States pages (see i983-sources.ts).
 * The TrackMyUSCIS part describes only what a filled form looks like today.
 */
import cover from "@/assets/blog/form-i-983-for-schools.jpg";
import type { BlogPost } from "../types";
import { I983_SRC } from "./i983-sources";

export const formI983ForSchools: BlogPost = {
  slug: "form-i-983-for-schools",
  title: "Form I-983 for DSOs: what to check before you recommend STEM OPT",
  seoTitle: "Form I-983 for DSOs: What to Check Before STEM OPT",
  description:
    "What a DSO must check on Form I-983 before recommending STEM OPT, what you don't have to judge, which records to keep and how evaluations and changes work.",
  topic: "Students & OPT",
  published: "2026-12-16",
  author: "karthik",
  updated: "2026-12-16",
  cover: {
    src: cover,
    alt: "An international student adviser with glasses reads a training plan with tick marks at her desk while a student with headphones and a backpack sits across from her",
  },
  answer:
    "Before you recommend STEM OPT in SEVIS, you need the student's completed and signed Form I-983, and you review it to make sure it's complete, signed and covers every program requirement. SEVP says you don't have to research the employer or judge the technical content. You keep every version, and the final one with the concluding evaluation for three years after the extension ends.",
  takeaways: [
    "No recommendation in SEVIS until you have the completed, signed Form I-983.",
    "Check that it's complete and signed and that the plan covers the four required points.",
    "You're not expected to do outside research or have technical STEM knowledge.",
    "Keep every version, and the final one with the concluding evaluation for three years.",
    "Students report material changes. A modified plan comes to you at the earliest opportunity.",
    "SEVP's pages say nothing about electronic signatures: your school decides.",
  ],
  sections: [
    {
      id: "before-you-recommend",
      heading: "Before you recommend",
      blocks: [
        "SEVP says the student must give you the form before you can recommend the extension, and that your approval means you found it complete, signed and covering all program requirements. A practical checklist:",
        {
          kind: "steps",
          items: [
            { title: "Every field is filled in", text: "Sections 1 to 6, including the employer's EIN, hours (at least 20 a week) and pay." },
            { title: "It's signed", text: "The student in Section 2, and an employer official with signatory authority in Sections 4 and 6." },
            { title: "The plan ties the training to the degree", text: "Section 5 explains how the tasks relate to the student's STEM degree." },
            { title: "It has goals and a way to reach them", text: "Specific skills and knowledge, with how and when the student will learn them." },
            { title: "It describes how performance is evaluated", text: "The measures and assessments the employer will use." },
            { title: "It describes oversight and supervision", text: "Who supervises the student, and how." },
          ],
        },
        "Don't recommend the extension if the employer hasn't given the required attestations, or if the form doesn't show the reporting and evaluation requirements will be met.",
      ],
    },
    {
      id: "not-your-job",
      heading: "What you don't have to do",
      blocks: [
        "SEVP says DSOs are not required to do additional outside research and aren't expected to have technical knowledge of the student's STEM field. Once the form meets the requirements above, you've met your obligation.",
        "You're also not expected to chase changes. SEVP says reporting material changes is the student's responsibility.",
      ],
    },
    {
      id: "records",
      heading: "Evaluations and records",
      blocks: [
        {
          kind: "table",
          caption: "What comes to you during STEM OPT",
          head: ["When", "What", "Due"],
          rows: [
            ["Every 6 months", "Validation report: name, address, employer and job status", "At 6, 12, 18 and 24 months after the start"],
            ["After 12 months", "12-month self-evaluation, signed by the employer", "Within 10 days after the period ends"],
            ["At the end, or on leaving the job", "Final self-evaluation, signed by the employer", "Within 10 days"],
            ["After a material change", "A modified Form I-983, signed again", "At the earliest opportunity"],
          ],
        },
        "Keep the Form I-983 and the evaluations in the student's record, on paper or electronically. SEVP asks you to keep all versions of the form, and the final one with the concluding evaluation for three years after the extension ends. A student who doesn't submit a final evaluation may put their status at risk.",
      ],
    },
    {
      id: "e-signatures",
      heading: "Electronic signatures",
      blocks: [
        "SEVP's I-983 pages don't address electronic signatures or electronic submission. Your school decides whether to accept them. Students ask about this more and more, so it helps to say clearly on your website what you accept.",
      ],
    },
    {
      id: "trackmyuscis-forms",
      heading: "If a student brings a form filled in on TrackMyUSCIS",
      blocks: [
        "Some students fill in their I-983 on TrackMyUSCIS. What you'll see:",
        [
          "**The official ICE form**, edition 7/16, with the answers typed into its own fields. Long Section 5 answers continue on an attached page.",
          "**Signed by hand, or online if the student says you accept it.** An online signature is a typed name or a drawing on the signature line, with the date in the date field. A last page, the signature record, lists who signed, when and from which country, and a fingerprint of the answers it covers. If the answers change afterwards, the signature is left off.",
          "**The employer's own part.** The student can send their employer a link to complete Sections 3 to 6. The employer never sees the student's SEVIS ID, work permit or school details.",
        ],
        "Students can also get email reminders a week before each evaluation and each 6-month report. Nothing is sent to your office or to the government: the student brings or sends you the form, the way your school asks.",
      ],
    },
  ],
  faq: [
    {
      q: "Can a DSO recommend STEM OPT before receiving Form I-983?",
      a: "No. SEVP says the student must give the DSO the completed, signed form first.",
    },
    {
      q: "Does the DSO have to judge whether the training plan is good?",
      a: "No. The DSO checks that the form is complete and signed and covers the required points. SEVP says no outside research or technical knowledge is expected.",
    },
    {
      q: "How long must a school keep Form I-983?",
      a: "All versions, and the final one with the concluding evaluation for three years after the STEM OPT extension ends.",
    },
    {
      q: "Who reports a material change in the training plan?",
      a: "The student, with the employer. They sign a modified Form I-983 and give it to the DSO at the earliest opportunity.",
    },
    {
      q: "Does SEVP accept electronic signatures on Form I-983?",
      a: "SEVP's pages don't say. Each school decides whether it accepts them.",
    },
  ],
  sources: [I983_SRC.dsos, I983_SRC.employers, I983_SRC.sevisStem, I983_SRC.overview, I983_SRC.form],
  links: [
    { href: "/forms/i-983", label: "Form I-983: the STEM OPT training plan" },
    { href: "/blog/form-i-983-for-students", label: "Form I-983 for students: your STEM OPT training plan, step by step" },
    { href: "/blog/form-i-983-for-employers", label: "Form I-983 for employers: your part, for every student in one place" },
    { href: "/blog/stem-degree-eligible-cip-code", label: "Is my degree STEM eligible? How to check your CIP code" },
  ],
};
