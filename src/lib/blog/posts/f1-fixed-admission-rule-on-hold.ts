/**
 * Facts checked 2026-12-03: the July 17, 2026 final rule (91 FR 44976) and its text in the eCFR, and the
 * USCIS I-765 page alert on the November 16, 2026 order vacating it in Presidents' Alliance on Higher
 * Education and Immigration v. DHS, 26-cv-13799 (D. Mass.); an earlier September 14, 2026 order had
 * postponed it. DHS says it disagrees and is "contemplating next steps". The slug keeps "on-hold" so
 * links don't break. If DHS appeals or acts, rewrite `answer`, the status section and FAQ, and bump `updated`.
 */
import cover from "@/assets/blog/f1-fixed-admission-rule-on-hold.jpg";
import type { BlogPost } from "../types";
import { OPT_SRC } from "./opt-sources";

export const f1FixedAdmissionRuleOnHold: BlogPost = {
  slug: "f1-fixed-admission-rule-on-hold",
  title: "The F-1 “fixed admission” rule was struck down: what it would have changed and what applies now",
  seoTitle: "F-1 Duration of Status Rule Vacated (2026 Update)",
  description:
    "A court vacated DHS's 2026 rule ending duration of status for F-1 students. What it would have changed, and which rules apply to students today.",
  topic: "Students & OPT",
  published: "2026-11-15",
  author: "surya",
  updated: "2026-12-03",
  cover: {
    src: cover,
    alt: "A judge's gavel coming down above a footbridge between a courthouse and a university, with international students with backpacks and books walking across it",
  },
  answer:
    "A final rule published on July 17, 2026 would have ended “duration of status” for F-1 students and given them a fixed admission period of up to four years, with a new extension process. A federal court in Massachusetts postponed it on September 14, 2026, the day before it was due to take effect, and on November 16, 2026 the court vacated it. USCIS says DHS disagrees with the order and is considering next steps, but for now the previous rules apply: duration of status, the 60-day grace period and the current OPT process.",
  takeaways: [
    "The rule is vacated: a federal court set it aside on November 16, 2026, after postponing it on September 14.",
    "USCIS still accepts the 08/21/25 edition of Form I-765 and the 08/28/24 edition of Form I-539, not the 09/15/26 editions.",
    "It would have admitted students for their program length, up to four years, instead of duration of status.",
    "It would also have cut the post-program grace period from 60 days to 30 and added an extension step for post-completion OPT.",
    "Nothing changes for you today. DHS says it disagrees with the order, so check for news before your next filing or trip.",
  ],
  sections: [
    {
      id: "status",
      heading: "Where things stand",
      blocks: [
        {
          kind: "table",
          caption: "Timeline",
          head: ["Date", "What happened"],
          rows: [
            ["August 28, 2025", "DHS proposed the rule"],
            ["July 17, 2026", "DHS published the final rule (91 FR 44976)"],
            ["September 14, 2026", "A federal court in Massachusetts postponed the rule's effective date and preliminarily blocked DHS from implementing it"],
            ["September 15, 2026", "The original effective date, which didn't take effect"],
            ["November 16, 2026", "The same court vacated the rule. DHS says it disagrees and is considering next steps"],
            ["Now", "USCIS follows the previous rules"],
          ],
          note: "Sources: [Federal Register final rule](https://www.federalregister.gov/documents/2026/07/17/2026-14439/establishing-a-fixed-time-period-of-admission-and-an-extension-of-stay-procedure-for-nonimmigrant) and the alert on the [USCIS Form I-765 page](https://www.uscis.gov/i-765). The case is Presidents' Alliance on Higher Education and Immigration v. DHS, 26-cv-13799 (D. Mass.).",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Why the eCFR shows the new text",
          text: "The current online Code of Federal Regulations still shows the rule's wording. That's because the rule was published, not because it's in force: the court vacated it. For the rules that apply, read the [August 11, 2026 version](https://www.ecfr.gov/on/2026-08-11/title-8/section-214.2), the last one before the rule.",
        },
      ],
    },
    {
      id: "what-would-change",
      heading: "What the rule would have changed",
      blocks: [
        {
          kind: "table",
          caption: "Today versus the vacated rule",
          head: ["Topic", "Today (previous rules)", "Under the vacated rule"],
          rows: [
            ["How long you're admitted", "Duration of status: as long as you keep your status", "A fixed period: your program length, up to 4 years"],
            ["Arriving early", "Up to 30 days before your program starts", "Up to 30 days before your program starts"],
            ["After your program or OPT ends", "60-day grace period", "30 days"],
            ["Post-completion OPT", "Apply for the work permit", "Apply for the work permit and either an extension of stay with USCIS or a new admission after travel"],
            ["Needing more time", "Program extension through your DSO", "An extension of stay, with conditions"],
            ["Language programs", "Duration of status", "Up to 24 months"],
          ],
          note: "From the final rule's text in [8 CFR 214.2(f)](https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/section-214.2). Details are simplified; the rule has exceptions.",
        },
        "The rule would also have limited changing programs: graduate students couldn't change their educational objective during a program, and undergraduates couldn't transfer or change majors in their first academic year except in special circumstances. Students who completed a program after September 15, 2026 couldn't have gotten F-1 status for another program at the same or a lower level. None of this applies now.",
      ],
    },
    {
      id: "what-to-do",
      heading: "What students should do now",
      blocks: [
        [
          "**Use the current forms.** USCIS accepts the 08/21/25 edition of Form I-765 and the 08/28/24 edition of Form I-539, not the 09/15/26 editions.",
          "**Plan with today's rules,** including the 60-day grace period and the usual OPT process. See [the 60-day grace period](/blog/f1-grace-period-60-days).",
          "**Check for updates before big decisions,** such as travel, a program change or an OPT start date. DHS says it disagrees with the order and could appeal or try again.",
          "**Talk to your DSO** if you're unsure which rules apply to you. Our [OPT date calculator](/opt-date-calculator) uses today's deadlines.",
        ],
      ],
    },
  ],
  faq: [
    {
      q: "Is duration of status ending for F-1 students?",
      a: "No, not now. A final rule would have ended it, but a federal court vacated the rule on November 16, 2026, and USCIS is following the previous rules. DHS says it disagrees with the order and is considering next steps.",
    },
    {
      q: "Will the fixed admission rule take effect later?",
      a: "Not as things stand. It was set for September 15, 2026, was postponed by a court the day before, and was vacated on November 16, 2026. It would only come back if a higher court reverses the order or DHS issues a new rule.",
    },
    {
      q: "Does the rule change OPT?",
      a: "It would have: students applying for post-completion OPT would also have needed an extension of stay from USCIS or a new admission after travel. Because the rule was vacated, the current OPT process applies.",
    },
    {
      q: "Which Form I-765 edition should I use?",
      a: "The 08/21/25 edition. USCIS says it isn't accepting the 09/15/26 edition until further notice.",
    },
    {
      q: "Did the grace period change?",
      a: "No. The rule would have cut it to 30 days after your program, but it was vacated, so 60 days still applies.",
    },
  ],
  sources: [OPT_SRC.fixedAdmissionRule, OPT_SRC.i765, OPT_SRC.regulation, OPT_SRC.iceTravel],
  links: [
    { href: "/blog/f1-grace-period-60-days", label: "The F-1 60-day grace period" },
    { href: "/opt-date-calculator", label: "OPT and STEM OPT date calculator" },
    { href: "/blog/opt-processing-time-2026", label: "OPT processing time in 2026" },
    { href: "/blog/proposed-opt-fee-2026", label: "The proposed $70,000 OPT fee" },
    { href: "/forms/i-765", label: "Form I-765: apply for a work permit" },
  ],
};
