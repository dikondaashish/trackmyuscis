/**
 * Facts read 2026-12-19:
 * - USCIS alert "USCIS Updates Naturalization Application to Collect Additional Vetting Information" (release
 *   date 12/17/2026): new N-400 edition collects social media usernames or handles used on platforms such as
 *   Facebook, X and Instagram over the past five years, plus "a new baseline" of identity and vetting
 *   information (some already collected); USCIS views only publicly available content; only trained and
 *   certified officers review it; no automatic rejection or denial solely because a social media identifier or
 *   other new field is left out, but missing information may delay processing, require further review or other
 *   action; OMB approved the collection after 2025 Federal Register notices; USCIS revised the N-400 first and
 *   plans to revise other forms; from Jan. 19, 2027 only the 01/30/26 edition, earlier editions submitted
 *   electronically or postmarked on or after that date rejected.
 * - USCIS Form N-400 page: Edition Date 01/30/26; until Jan. 19, 2027 the 01/20/25 edition is also accepted.
 * - Form N-400 Instructions, edition 01/30/26 (PDF from uscis.gov, read with pdftotext): social media identifiers
 *   over the past five years (active, inactive or deleted; platform; personal, business or organization account;
 *   email or phone if the platform has no handle; 27 platforms listed "include, but are not limited to"; USCIS
 *   won't use handles to contact you or friend or follow); telephone numbers used in the past five years with
 *   dates and mobile or landline; email addresses used in the past ten years, including throwaway accounts and
 *   sign-up addresses; a point of contact who can verify your identity (name, phone, email); all prior
 *   countries of citizenship; current and last passport, travel document or national ID; current spouse's phone
 *   numbers for five years; each child's phone numbers for five years and current address; Parts 7 and 8: parents
 *   and all siblings (half and step included, even if deceased) with legal name, date of birth, SSN, place of
 *   birth, phone numbers for five years and current address; Part 9 item 2: employers and businesses with 5%+
 *   ownership in the past five years, with mailing and physical addresses and FEIN.
 * - Fees from src/lib/form-facts.ts (Fee Schedule G-1055, edition 11/30/26, rechecked 2026-12-19).
 * Not claimed: which of the other new fields were missing from the 01/20/25 edition (we didn't compare the two
 * editions line by line; only the social media item is called new, as USCIS's alert does), how the online
 * N-400 changes, or anything about the civics test.
 */
import cover from "@/assets/blog/new-n-400-form-social-media.jpg";
import type { BlogPost } from "../types";

export const newN400FormSocialMedia: BlogPost = {
  slug: "new-n-400-form-social-media",
  title: "The new N-400 form asks for your social media: what changed and the January 19 deadline",
  seoTitle: "New N-400 Form 2026: Social Media and Jan. 19 Deadline",
  description:
    "USCIS's new N-400 (edition 01/30/26) asks for social media handles from the past 5 years and more contact details. From Jan. 19, 2027 it's the only one accepted.",
  topic: "Citizenship",
  published: "2026-12-19",
  author: "surya",
  updated: "2026-12-19",
  cover: {
    src: cover,
    alt: "A woman at a kitchen table fills out a long paper application, with a phone showing a grid of app icons and a laptop beside her",
  },
  answer:
    "On December 17, 2026, USCIS published a new edition of Form N-400, dated 01/30/26. It asks for every social media username or handle you've used in the past 5 years, plus more phone, email, family and employer details. From January 19, 2027, USCIS accepts only this edition and rejects older ones submitted online or postmarked on or after that date.",
  takeaways: [
    "Use the **01/30/26 edition**. The date is printed at the bottom of every page.",
    "Older editions are rejected if **postmarked or filed online on or after January 19, 2027**.",
    "List every **social media handle from the past 5 years**, including inactive and deleted accounts.",
    "The instructions also ask for **phone numbers from 5 years, emails from 10 years** and a **point of contact**.",
    "USCIS won't reject or deny the form **just because** a new field is blank, but gaps can slow the case.",
  ],
  sections: [
    {
      id: "edition",
      heading: "Which N-400 to use, and the deadline",
      blocks: [
        {
          kind: "table",
          caption: "Form N-400 editions",
          head: ["Edition", "Accepted"],
          rows: [
            ["01/30/26 (new)", "Now, and the only edition from January 19, 2027"],
            ["01/20/25 (previous)", "Only if filed online or postmarked before January 19, 2027"],
          ],
          note: "Source: USCIS Form N-400 page and USCIS alert of December 17, 2026.",
        },
        "The edition date is at the bottom of each page of the form and the instructions. Every page you send must come from the same edition. If you downloaded the form before December 17, check that date before you mail it.",
        "The fee didn't change: $760 on paper, $710 online, or $380 on paper if you qualify for the reduced fee. See [Form N-400: fee, documents and steps](/forms/n-400).",
      ],
    },
    {
      id: "social-media",
      heading: "The social media question",
      blocks: [
        "The new instructions ask for every handle, identifier or username you've used on social media in the past 5 years. For each one:",
        [
          "**Include inactive and deleted accounts,** not just the ones you use now.",
          "**Name the platform.** If a platform doesn't use a handle, give what you use to sign in, such as an email or phone number.",
          "**Say whether it's personal, business or organization** (for example, an alumni group or a hobby club). You don't need shared accounts that many people at a business use.",
        ],
        "The instructions list 27 platforms as examples, and say the list isn't complete. They include Facebook, Instagram, X, TikTok, LinkedIn, YouTube, WhatsApp, Telegram, Snapchat, Threads, Discord, WeChat and Weibo.",
        {
          kind: "callout",
          tone: "info",
          title: "What USCIS says it does with it",
          text: "USCIS says it can only see content that's public to any user of the platform, and only officers trained and certified for social media review look at it. The instructions say USCIS won't use your handles to contact you and won't friend or follow you.",
        },
      ],
    },
    {
      id: "other-details",
      heading: "Other details the new instructions ask for",
      blocks: [
        "USCIS says some of this it already collected and some is a new baseline for identity checks. The 01/30/26 instructions ask for:",
        {
          kind: "table",
          caption: "Details asked for in the 01/30/26 N-400 instructions",
          head: ["About", "What to list"],
          rows: [
            ["You: phones", "Every phone number used in the past 5 years, mobile or landline, with dates if you know them"],
            ["You: email", "Every email address used in the past 10 years, including throwaway accounts and ones used only to sign up for services"],
            ["You: point of contact", "Someone who knows you and can confirm who you are: name, phone and email"],
            ["You: citizenship and documents", "All countries you've ever been a citizen of, and your current and last passport, travel document or national ID"],
            ["Your spouse", "Phone numbers used in the past 5 years"],
            ["Your children", "Phone numbers used in the past 5 years and current address"],
            ["Your parents and siblings", "All of them, including half- and step-siblings, even if deceased: legal name, date of birth, Social Security number if any, place of birth, phone numbers for 5 years and current address"],
            ["Work", "Employers and businesses you owned 5% or more of in the past 5 years, with mailing and physical addresses and the business's tax ID (FEIN or the foreign equivalent)"],
          ],
          note: "Source: Form N-400 Instructions, edition 01/30/26. Spouses of U.S. citizens and some others list 3 years of work and trips instead of 5.",
        },
      ],
    },
    {
      id: "blank-fields",
      heading: "What if you leave something blank?",
      blocks: [
        "USCIS says it won't automatically reject or deny an N-400 solely because you didn't give a social media identifier or other information in the new fields. It also says you must give complete and accurate information, and missing information may delay processing, lead to more review or lead to other action.",
        "So the safest approach is to answer every question, and if something truly doesn't apply or you don't know it, say so (the instructions use \"None\" or \"Unknown\" for missing phone history, for example). Use Part 16, Additional Information, if you run out of space.",
      ],
    },
    {
      id: "gather",
      heading: "What to gather before you start",
      blocks: [
        {
          kind: "steps",
          items: [
            { title: "Your accounts", text: "Make a list of every social media handle from the past 5 years, including old and deleted ones, with the platform for each." },
            { title: "Phones and emails", text: "List your phone numbers for 5 years and every email address for 10 years, with rough dates." },
            { title: "Family details", text: "Collect birth dates, places of birth, phone numbers and current addresses for your spouse, children, parents and siblings." },
            { title: "Work history", text: "Get the mailing and physical address and the tax ID for each employer, and for any business you owned 5% or more of, in the past 5 years." },
            { title: "Check the edition", text: "Make sure every page says Edition 01/30/26 before you sign and send it." },
          ],
        },
        "Not sure you can apply yet? Check the date with our [citizenship date calculator](/citizenship-date-calculator). After you file, [save your receipt number with us](/sign-up): we check it with USCIS every day and email you when it changes (with a plan). See [N-400 case status](/blog/n-400-case-status) for what each step means.",
      ],
    },
  ],
  faq: [
    {
      q: "Is there a new N-400 form?",
      a: "Yes. USCIS published edition 01/30/26 on December 17, 2026. From January 19, 2027, it's the only edition USCIS accepts.",
    },
    {
      q: "Can I still use the 01/20/25 edition of the N-400?",
      a: "Only if you file it online or it's postmarked before January 19, 2027. USCIS rejects earlier editions submitted or postmarked on or after that date.",
    },
    {
      q: "Does the N-400 ask for social media?",
      a: "Yes. The new edition asks for every social media handle, identifier or username you've used in the past 5 years, including inactive and deleted accounts, with the platform for each.",
    },
    {
      q: "Will USCIS deny my N-400 if I leave the social media question blank?",
      a: "USCIS says it won't automatically reject or deny the form solely for that. It also says missing information may delay processing or lead to more review, so answer every question completely and accurately.",
    },
    {
      q: "Did the N-400 fee change with the new edition?",
      a: "No. It's still $760 on paper, $710 online, or $380 on paper with the reduced fee, under the fee schedule dated 11/30/26.",
    },
  ],
  sources: [
    {
      label: "USCIS: USCIS Updates Naturalization Application to Collect Additional Vetting Information (December 17, 2026)",
      href: "https://www.uscis.gov/newsroom/alerts/uscis-updates-naturalization-application-to-collect-additional-vetting-information",
    },
    { label: "USCIS: Form N-400, Application for Naturalization", href: "https://www.uscis.gov/n-400" },
    { label: "USCIS: Instructions for Form N-400 (PDF)", href: "https://www.uscis.gov/sites/default/files/document/forms/n-400instr.pdf" },
    { label: "USCIS: Fee Schedule (Form G-1055)", href: "https://www.uscis.gov/g-1055" },
  ],
  links: [
    { href: "/forms/n-400", label: "Form N-400: fee, documents and steps" },
    { href: "/blog/n-400-case-status", label: "N-400 case status, step by step" },
    { href: "/citizenship-date-calculator", label: "Citizenship date calculator" },
    { href: "/processing-times/n-400", label: "N-400 processing time by field office" },
  ],
};
