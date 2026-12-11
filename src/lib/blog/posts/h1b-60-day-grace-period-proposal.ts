/**
 * Facts read 2026-12-11:
 * - Federal Register 2026-18631, DHS proposed rule "Eliminating the Discretionary 60-Day Grace Period", 91 FR 57807
 *   (September 11, 2026), RIN 1615-AD22, docket USCIS-2026-0364 (full text, federalregister.gov plain text; a middle
 *   part was only summarized, so nothing from it is used): proposes removing 8 CFR 214.1(l)(2), which since January
 *   17, 2017 (81 FR 82398) gives E-1, E-2, E-3, H-1B, H-1B1, L-1, O-1 and TN workers and dependents up to 60 days
 *   after employment ends; under the proposal workers "would be considered to have failed to maintain status
 *   starting the day after their employment ends"; DHS says some may have notice to find a job or file a change of
 *   status, and pending benefit requests such as adjustment may let some remain; the extension and change of status
 *   wording in (l) stays; comments due November 10, 2026; reasons quoted in the post; FY 2025: 37 NTAs for H-1B
 *   workers who stayed past the grace period; 3,795 I-129s from a new petitioner during a grace period.
 * - Federal Register search on 2026-12-11: no final rule for RIN 1615-AD22.
 * - Regulations.gov docket metadata: 34,302 comments (as of 2026-11-12).
 * Not covered by the proposal's regulatory text: the F-1 60-day period (8 CFR 214.2(f)(5)(iv)) and the 10-day
 * periods in 214.1(l)(1). USCIS's "Options for Nonimmigrant Workers Following Termination of Employment" page
 * returned 404 on 2026-12-11 (it had moved to USCIS's archive).
 * Demand: "h1b grace period" 1K–10K a month (Keyword Planner, from h1b-layoff-60-day-grace-period.ts).
 */
import cover from "@/assets/blog/h1b-60-day-grace-period-proposal.jpg";
import type { BlogPost } from "../types";

export const h1b60DayGracePeriodProposal: BlogPost = {
  slug: "h1b-60-day-grace-period-proposal",
  title: "DHS wants to end the 60-day grace period for H-1B and other workers: what the proposal says",
  seoTitle: "H-1B 60-Day Grace Period May End: The DHS Proposal",
  description:
    "DHS proposed removing the 60-day grace period after a job ends for H-1B, L-1, O-1, TN and E workers. It isn't final. What would change and what to do now.",
  topic: "Employment-based",
  published: "2026-12-11",
  author: "karthik",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "An engineer packs a laptop, a plant and a mug into a box in an office, looking at a wall calendar with a block of days shaded",
  },
  answer:
    "On September 11, 2026, DHS proposed removing the rule that gives H-1B, L-1, O-1, TN, E-1, E-2, E-3 and H-1B1 workers up to 60 days to stay after their job ends. If it becomes final, a worker would be out of status from the day after the job ends unless something else lets them stay. It's only a proposal: the comment period closed on November 10, 2026, no final rule had been published by December 11, and the 60-day grace period still applies today.",
  takeaways: [
    "**Today nothing has changed.** The 60-day grace period still applies to anyone who loses a job now.",
    "The proposal covers **E-1, E-2, E-3, H-1B, H-1B1, L-1, O-1 and TN** workers and their dependents.",
    "If finalized, you'd be out of status **the day after your job ends**, unless a filing or other status lets you stay.",
    "It doesn't touch the **F-1 student** 60-day period or the 10-day periods before and after a petition's dates.",
    "There's no date for a final rule. When one comes, it will say when it takes effect.",
  ],
  sections: [
    {
      id: "today",
      heading: "What the grace period is today",
      blocks: [
        "Since January 17, 2017, the regulations at 8 CFR 214.1(l)(2) have let certain workers stay in the U.S. for up to 60 days after their employment ends, or until their authorized stay ends if that's sooner. During that time they aren't treated as out of status. They can't work unless they have another work permit, but they can look for a new employer, file to change status, or prepare to leave. DHS can shorten or refuse it in a given case.",
        "It covers E-1, E-2, E-3, H-1B, H-1B1, L-1, O-1 and TN workers and their dependents. More on how it works in [laid off on H-1B: the 60-day grace period](/blog/h1b-layoff-60-day-grace-period).",
      ],
    },
    {
      id: "proposal",
      heading: "What DHS proposed",
      blocks: [
        {
          kind: "table",
          caption: "The proposal at a glance",
          head: ["", "What the Federal Register says"],
          rows: [
            ["Published", "September 11, 2026, 91 FR 57807 (proposed rule)"],
            ["Change", "Remove 8 CFR 214.1(l)(2), the up-to-60-day grace period"],
            ["Who", "E-1, E-2, E-3, H-1B, H-1B1, L-1, O-1 and TN workers and their dependents"],
            ["After a job ends", "Out of status starting the day after employment ends, unless otherwise authorized"],
            ["Comments", "Closed November 10, 2026"],
            ["Final rule", "None published as of December 11, 2026"],
          ],
          note: "Source: DHS, Eliminating the Discretionary 60-Day Grace Period, docket USCIS-2026-0364. The regulations.gov docket showed 34,302 comments.",
        },
        "DHS's reasons: it says the grace period isn't required by law, that it separates a worker's permission to stay from the job that was the basis for it, that the 2016 rule didn't weigh its downsides enough, and that removing it would cut USCIS's workload. DHS says it can't estimate how many people would leave because of the change.",
      ],
    },
    {
      id: "if-final",
      heading: "What would happen after a layoff if it's final",
      blocks: [
        "DHS writes that workers would be considered to have failed to maintain status starting the day after their employment ends, and describes this as requiring them to leave immediately unless something else allows them to stay. It also says some could be placed in removal proceedings.",
        "DHS mentions what could still let someone stay:",
        [
          "**Notice before the last day.** DHS says some workers will know about a layoff early enough to find a new job or file a change of status before employment ends.",
          "**A pending application.** DHS gives the example of a pending green card (adjustment of status) application, which may let a person remain.",
          "**Extension or change of status.** The paragraph that lets someone in an authorized period apply for an extension or change of status stays in the regulation.",
        ],
        {
          kind: "callout",
          tone: "info",
          title: "What it doesn't change",
          text: "The proposed text only removes the 60-day provision. It doesn't change the F-1 student 60-day period after a program or OPT ends, the 10-day periods around a petition's validity dates in 214.1(l)(1), or the rules on H-1B portability. See [the F-1 grace period](/blog/f1-grace-period-60-days).",
        },
      ],
    },
    {
      id: "what-to-do",
      heading: "What to do now",
      blocks: [
        [
          "**If you lose your job now,** the 60-day grace period still applies. Use it: a new employer's petition, a change of status or leaving within the period.",
          "**Keep your I-94 and last pay date handy.** They decide when your time runs out, today and under any final rule.",
          "**If a layoff is announced in advance,** act before your last day. Under the proposal, that's the window that would matter.",
          "**Watch for a final rule.** It will set an effective date and may say how it treats people already in a grace period. We'll update this page when it's published.",
        ],
        "If a new employer files for you, [save the receipt number with us](/sign-up). We check it with USCIS every day and email you when it changes (with a plan), so you know the moment it's approved. See [H-1B transfer](/blog/h1b-transfer).",
      ],
    },
  ],
  faq: [
    {
      q: "Is the H-1B 60-day grace period gone?",
      a: "No. DHS proposed removing it on September 11, 2026, but no final rule had been published by December 11, 2026. The grace period still applies.",
    },
    {
      q: "Who would lose the 60-day grace period under the proposal?",
      a: "E-1, E-2, E-3, H-1B, H-1B1, L-1, O-1 and TN workers and their dependents, the same groups the current rule covers.",
    },
    {
      q: "Would F-1 students lose their 60-day grace period?",
      a: "No. The proposal only removes 8 CFR 214.1(l)(2) for workers. The F-1 grace period is a different rule and isn't in the proposed text.",
    },
    {
      q: "When would the change take effect?",
      a: "Only after DHS publishes a final rule, which will give the date. The comment period closed on November 10, 2026.",
    },
    {
      q: "What could let me stay after a layoff if the rule becomes final?",
      a: "DHS mentions finding a new job or filing a change of status before employment ends, and pending applications such as a green card application. The rule keeps the option to apply for an extension or change of status.",
    },
  ],
  sources: [
    {
      label: "Federal Register: Eliminating the Discretionary 60-Day Grace Period, proposed rule (91 FR 57807, September 11, 2026)",
      href: "https://www.federalregister.gov/documents/2026/09/11/2026-18631/eliminating-the-discretionary-60-day-grace-period",
    },
    { label: "Regulations.gov: docket USCIS-2026-0364", href: "https://www.regulations.gov/docket/USCIS-2026-0364" },
    {
      label: "Federal Register: Retention of EB-1, EB-2, and EB-3 Immigrant Workers, final rule (81 FR 82398, November 18, 2016)",
      href: "https://www.federalregister.gov/documents/2016/11/18/2016-27540/retention-of-eb-1-eb-2-and-eb-3-immigrant-workers-and-program-improvements-affecting-high-skilled",
    },
  ],
  links: [
    { href: "/h1b-grace-period-calculator", label: "H-1B 60-day grace period calculator" },
    { href: "/blog/h1b-layoff-60-day-grace-period", label: "Laid off on H-1B: the 60-day grace period" },
    { href: "/blog/h1b-transfer", label: "H-1B transfer: when you can start the new job" },
    { href: "/blog/f1-grace-period-60-days", label: "The F-1 60-day grace period" },
    { href: "/blog/h1b-prevailing-wage-levels-2027", label: "New H-1B wage levels from February 9, 2027" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
