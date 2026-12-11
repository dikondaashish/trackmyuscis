/**
 * Facts read 2026-12-11:
 * - USCIS Policy Alert PA-2026-19, "Change of Address Requirements for Aliens in the United States", dated
 *   December 9, 2026 (PDF, read in full): effective January 8, 2027; new Policy Manual Vol. 1, Part A, Chapter 10,
 *   Section A; 10 days from the change, whether or not a case is pending; exceptions only for A and G status and
 *   for people who stay in the U.S. less than 30 days (VWP visitors used to be excepted no matter how long they
 *   stayed); misdemeanor, fine up to $5,000, up to 30 days in prison, or both (18 U.S.C. 3559(a)(8) and
 *   3571(b)(6), superseding INA 266(b)); deportable under INA 237(a)(3)(A) unless the failure was reasonably
 *   excusable or not willful; E-COA in the online account for almost all form types, receipt numbers for each
 *   case; AR-11 or a signed written notice by mail meets the requirement but isn't near-immediate; special
 *   procedures list (protected persons, adoption, certain Afghan and Iraqi special immigrants, attorneys, civil
 *   surgeons, affidavit of support sponsors, F/J/M students, some international addresses); F, J and M follow
 *   8 CFR 214.2(f)(17), (j)(1)(viii), (m)(18) and are encouraged to also tell USCIS; USPS changes and addresses in
 *   a case status inquiry don't count.
 * - USCIS newsroom alert "USCIS Updated Guidance on Address Reporting Requirements" (12/09/2026): same facts.
 * - USCIS "How to Change Your Address" (updated 11/23/2026): E-COA under the My Account menu; receipt numbers for
 *   each pending case; works for cases filed by mail; USPS won't forward USCIS mail; the page still says visa
 *   waiver visitors are exempt (old policy, until January 8, 2027); special procedures and the Contact Center
 *   number for VAWA, T, U and I-751 abuse waiver cases; I-865 within 30 days for affidavit of support sponsors.
 * - USCIS Form AR-11 page (updated 11/23/2026): edition 11/02/22 (08/31/21 also accepted); unsigned forms
 *   rejected; paper doesn't update USCIS systems automatically; mailing address is on the form, fee on G-1055.
 * - USCIS "Alien Registration Requirement" (updated 11/19/2026): registration at 30 days for people 14 and over;
 *   people 18 and over carry proof of registration; EOIR-33 doesn't satisfy the USCIS requirement.
 * - 8 CFR 214.2(f)(17) (Cornell LII copy of the CFR): F-1 students tell the DSO within 10 days; the DSO enters it
 *   in SEVIS within 21 days; that meets 8 CFR 265.1; physical address required.
 * Not claimed: any count of prosecutions or fines, any fee for AR-11 (the page points to the fee schedule), the
 * AR-11 mailing address (it's printed on the form).
 * Demand (Keyword Planner, US, monthly): "uscis change of address" 10K–100K.
 */
import cover from "@/assets/blog/uscis-change-of-address-10-day-rule.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

export const uscisChangeOfAddress: BlogPost = {
  slug: "uscis-change-of-address-10-day-rule",
  title: "USCIS change of address: the 10-day rule, the $5,000 fine and what changes on January 8, 2027",
  seoTitle: "USCIS Change of Address: 10-Day Rule and $5,000 Fine",
  description:
    "Who must report a move to USCIS within 10 days, what changes on January 8, 2027, the $5,000 fine, why a USPS change doesn't count, and how to update it online.",
  topic: "Case status",
  published: "2026-12-11",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A woman sits on a moving box in a new apartment, updating her address on a laptop, with a house key beside her and a calendar on the wall",
  },
  answer:
    "Almost every noncitizen in the U.S. must tell USCIS about a new address within 10 days of moving, even with no case pending. USCIS's updated guidance, effective January 8, 2027, keeps that rule, ends the blanket exemption for Visa Waiver visitors who stay 30 days or more, and restates the penalty: a misdemeanor with a fine of up to $5,000, up to 30 days in prison, or both. The fastest way to report is the change-of-address tool in your USCIS online account.",
  takeaways: [
    "The deadline is **10 days from the move**, whether or not you have a case with USCIS.",
    "Green card holders, H-1B and other work visa holders, and visitors who stay **30 days or more** all have to report. A and G diplomats and people here less than 30 days don't.",
    "The $5,000 fine isn't new. It's already in federal law; USCIS's update spells it out, and adds that not reporting can make someone deportable unless it wasn't willful or was reasonably excusable.",
    "A Postal Service change of address **doesn't count**, and neither does a new address typed into a case status inquiry.",
    "Online, enter the **receipt number of every pending case**, or your notices may still go to the old address.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What changes on January 8, 2027",
      blocks: [
        "On December 9, 2026, USCIS published Policy Alert PA-2026-19, which rewrites the change-of-address chapter of its Policy Manual. Most of it restates rules that were already in the law. Three things are new or newly spelled out.",
        {
          kind: "table",
          caption: "USCIS address rules before and after January 8, 2027",
          head: ["", "Until January 7, 2027", "From January 8, 2027"],
          rows: [
            ["Visa Waiver visitors", "Exempt from reporting, however long they stayed", "Exempt only if they stay less than 30 days"],
            ["Anyone else here less than 30 days", "Not spelled out", "Doesn't need to report a move"],
            ["Penalty", "In federal law, not set out in the Policy Manual", "Set out: misdemeanor, fine up to $5,000, up to 30 days in prison, or both; may be deportable"],
            ["Addresses from the Postal Service", "USPS doesn't forward USCIS mail", "USCIS won't use them, and they don't meet your legal duty to report"],
            ["10-day deadline", "Yes", "Yes, unchanged"],
          ],
          note: "Source: USCIS Policy Alert PA-2026-19, December 9, 2026. USCIS's How to Change Your Address page still showed the old Visa Waiver wording when we checked on December 11, 2026.",
        },
      ],
    },
    {
      id: "who-must-report",
      heading: "Who must report a move",
      blocks: [
        "USCIS's rule is that every noncitizen in the United States must report a change of address within 10 days, unless one of two exceptions applies. It doesn't matter whether you have an application pending.",
        {
          kind: "table",
          caption: "Who reports a new address to USCIS",
          head: ["You are", "Must you report within 10 days?"],
          rows: [
            ["A green card holder, including a conditional resident", "Yes"],
            ["On H-1B, L-1, O-1, TN, E or another work status, or their dependent", "Yes"],
            ["An F-1, J-1 or M-1 student, including on OPT", "Yes, through your school (see below), and USCIS encourages you to tell it too"],
            ["Waiting on a green card, work permit, asylum or other application", "Yes, and add the receipt numbers so your case gets the new address"],
            ["A visitor, including Visa Waiver, staying 30 days or more", "Yes, from January 8, 2027"],
            ["In the U.S. for less than 30 days", "No"],
            ["In A or G status (diplomats and international organization staff)", "No, while you're entitled to that status"],
            ["A U.S. citizen", "No legal duty, but if you're a petitioner or sponsor with a case, update it so notices reach you"],
          ],
          note: "Source: USCIS Policy Alert PA-2026-19 and USCIS's How to Change Your Address page.",
        },
        "U.S. citizens and green card holders who signed an affidavit of support for someone have a separate duty: USCIS says sponsors file Form I-865 within 30 days of moving.",
      ],
    },
    {
      id: "penalty",
      heading: "The $5,000 fine and what else can happen",
      blocks: [
        "Not reporting a move when you have to is a federal misdemeanor. USCIS quotes the penalty as a fine of up to $5,000, imprisonment of not more than 30 days, or both. The amount comes from two general federal sentencing laws (18 U.S.C. 3559 and 3571), which USCIS says supersede the penalty written into the immigration law itself.",
        "USCIS also points to the immigration law's removal grounds: a noncitizen who doesn't comply can be deportable, unless they show the failure was reasonably excusable or wasn't willful.",
        {
          kind: "callout",
          tone: "info",
          title: "The fine isn't the usual risk",
          text: "USCIS's update doesn't say how often anyone is fined or charged. The everyday risk is simpler: USCIS mails notices, appointment letters and cards to the address on file. If yours is old, you can miss a biometrics appointment, a request for evidence or an interview, and a missed deadline can lead to a denial.",
        },
      ],
    },
    {
      id: "how-to",
      heading: "How to change your address with USCIS",
      blocks: [
        {
          kind: "steps",
          items: [
            {
              title: "Sign in to your USCIS online account",
              text: "USCIS's change-of-address tool sits under the My Account menu. If you don't have an account yet, create one first. It works for cases you filed on paper too.",
            },
            {
              title: "Enter your new mailing and physical address",
              text: "USCIS says the online tool updates its systems almost immediately, which paper doesn't.",
            },
            {
              title: "Add every pending receipt number",
              text: "Enter the receipt number of each pending application or petition. A case you leave out keeps the old address. Your receipt numbers are on your I-797C receipt notices.",
            },
            {
              title: "Save the confirmation",
              text: "Keep a copy or screenshot of what you submitted and the date, in case you ever need to show you reported on time.",
            },
          ],
        },
        "**By mail instead:** Form AR-11 still meets the legal requirement to report a move. USCIS says it doesn't update your address in its systems automatically, so pending cases can keep getting mail at the old address for a while. Sign it, because USCIS rejects an unsigned AR-11, and use the mailing address printed on the form.",
        "**Some people can't use the online tool.** USCIS lists special steps for VAWA, T and U cases and I-751 abuse waivers (call the USCIS Contact Center at 800-375-5283), adoption cases, certain Afghan and Iraqi special immigrants, attorneys and accredited representatives, civil surgeons, affidavit of support sponsors, students and exchange visitors, and some people with an address abroad.",
      ],
    },
    {
      id: "usps",
      heading: "Why a Postal Service change doesn't count",
      blocks: [
        "Filing a change of address with the Postal Service doesn't change it with USCIS. USCIS says it only uses an address you give it directly through its own procedures. If mail comes back to USCIS with a forwarding address from the Postal Service, USCIS doesn't resend it there, and USPS doesn't forward USCIS mail anyway.",
        "The same goes for a different address you type into a service request, such as a case status inquiry. USCIS may keep using the address in its case system until you file an actual change of address. It may also update your address from the most recent application you file.",
      ],
    },
    {
      id: "students",
      heading: "F-1, J-1 and M-1 students",
      blocks: [
        "Students report through their school. Under 8 CFR 214.2(f)(17), an F-1 student tells the designated school official (DSO) about a new address within 10 days, and the DSO has 21 days to enter it in SEVIS. That meets the duty to tell DHS. The address has to be where you actually live, not just a mailing address, unless you can't get mail where you live. J-1 and M-1 rules work the same way.",
        "USCIS's update adds that it encourages students and exchange visitors to also report the move through a USCIS online account or Form AR-11. If you have a pending OPT or STEM OPT application, update that case online too, so your card and any notices go to the new address. See [OPT processing time](/blog/opt-processing-time-2026) and [OPT biometrics](/blog/opt-biometrics).",
      ],
    },
    {
      id: "after",
      heading: "After you update it",
      blocks: [
        "Check your case status a few days later. If USCIS mailed something to the old address before your update, the Postal Service won't forward it, so if a notice you expected doesn't arrive, contact the [USCIS Contact Center](/blog/uscis-phone-number-live-person). More on [how to check your USCIS case status](/answers/how-to-check-uscis-case-status).",
        "[Save your receipt number with us](/sign-up) and we check the case with USCIS about once a day and explain each status in plain English. With a plan, we email you as soon as it changes, so a notice mailed to the wrong address doesn't go unnoticed.",
      ],
    },
  ],
  faq: [
    {
      q: "How long do I have to change my address with USCIS?",
      a: "10 days from the date you move. The rule applies to almost every noncitizen in the U.S., whether or not they have a case pending.",
    },
    {
      q: "Is there really a $5,000 fine for not updating my address with USCIS?",
      a: "Yes. Failing to report a required change of address is a misdemeanor punishable by a fine of up to $5,000, up to 30 days in prison, or both. It isn't a new penalty; USCIS's update effective January 8, 2027 restates it. Not reporting can also make someone deportable unless it wasn't willful or was reasonably excusable.",
    },
    {
      q: "Do green card holders have to report a change of address?",
      a: "Yes. Green card holders are noncitizens and must report a new address to USCIS within 10 days of moving. Only people in A or G status and people in the U.S. for less than 30 days are excepted.",
    },
    {
      q: "Does a USPS change of address update my address with USCIS?",
      a: "No. USCIS only accepts an address you give it directly, online or on Form AR-11. It won't use a forwarding address from the Postal Service, and USPS doesn't forward USCIS mail.",
    },
    {
      q: "Do Visa Waiver visitors have to report a change of address?",
      a: "From January 8, 2027, yes, if they stay in the U.S. for 30 days or more. Before that date, USCIS excepted all Visa Waiver visitors no matter how long they stayed.",
    },
  ],
  sources: [
    {
      label: "USCIS: Policy Alert PA-2026-19, Change of Address Requirements for Aliens in the United States (December 9, 2026, PDF)",
      href: "https://www.uscis.gov/sites/default/files/document/policy-manual-updates/20261209-ChangeOfAddress.pdf",
    },
    {
      label: "USCIS: Updated guidance on address reporting requirements",
      href: "https://www.uscis.gov/newsroom/alerts/uscis-updated-guidance-on-address-reporting-requirements",
    },
    { label: "USCIS: How to change your address", href: "https://www.uscis.gov/addresschange" },
    { label: "USCIS: Form AR-11, Alien's Change of Address Card", href: "https://www.uscis.gov/ar-11" },
    { label: "USCIS: Alien registration requirement", href: "https://www.uscis.gov/alienregistration" },
    {
      label: "8 CFR 214.2(f)(17): F-1 students' current name and address",
      href: "https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/section-214.2",
    },
    STATUS_SRC.contactCenter,
  ],
  links: [
    { href: "/answers/how-to-change-address-with-uscis", label: "How do I change my address with USCIS?" },
    { href: "/blog/form-i-797-notice", label: "Form I-797: what each notice means" },
    { href: "/blog/uscis-online-account-access-code", label: "USCIS online account and access codes" },
    { href: "/blog/uscis-phone-number-live-person", label: "How to reach a live person at USCIS" },
    { href: "/answers/how-to-check-uscis-case-status", label: "How to check your USCIS case status" },
  ],
};
