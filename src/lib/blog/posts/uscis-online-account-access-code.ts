/**
 * Facts read 2026-12-04 on uscis.gov:
 * - "How to Create a USCIS Online Account": the sign-up steps (email, terms, password rules, one-time
 *   code by text, email or app, backup code, five reset questions, account type); one account per
 *   person, never shared; "Add a paper-filed case" with only a receipt number shows status and history;
 *   with an IOE receipt number and the Online Access Code from the Account Access Notice you can also
 *   send secure messages, view notices, upload evidence and respond to RFEs; representatives use their
 *   code only when they first create their account.
 * - "How do I Get a New Online Access Code?" (updated 09/15/2026): why a paper case doesn't link (no
 *   online account number on the paper form creates a new account; USCIS can't merge accounts; someone
 *   else may have used the code); the reset steps (log in, "Add a case to your account", tick "I do not
 *   have my Online Access Code", receipt number, date of birth, last name; new code by email).
 * No wait time for a new code is quoted: USCIS gives none on that page.
 * Demand (Keyword Planner, US, monthly): uscis online account 10K–100K; my uscis / uscis account
 * 100K–1M (navigational).
 */
import cover from "@/assets/blog/uscis-online-account-access-code.jpg";
import type { BlogPost } from "../types";
import { STATUS_SRC } from "./status-sources";

const SRC = {
  create: { label: "USCIS: How to create a USCIS online account", href: "https://www.uscis.gov/file-online/how-to-create-a-uscis-online-account" },
  code: {
    label: "USCIS: How do I get a new Online Access Code?",
    href: "https://www.uscis.gov/about-us/contact-us/how-do-i-get-a-new-online-access-code",
  },
  signIn: { label: "USCIS online account sign-in", href: "https://myaccount.uscis.gov/" },
};

export const uscisOnlineAccountAccessCode: BlogPost = {
  slug: "uscis-online-account-access-code",
  title: "USCIS online account: add a paper case with your Online Access Code",
  seoTitle: "USCIS Online Account: Add a Paper Case, Access Code",
  description:
    "How to set up a USCIS online account, add a paper-filed case with your receipt number and Online Access Code, get a new code, and fix a case that won't link.",
  topic: "Case status",
  published: "2026-12-04",
  author: "kiran",
  updated: "2026-12-04",
  cover: {
    src: cover,
    alt: "A woman at a desk holds a folded paper notice while typing on a laptop showing a sign-in screen with a lock, a phone beside her showing a code",
  },
  answer:
    "You can add a case you filed on paper to your USCIS online account: sign in, open My Account, choose \"Add a paper-filed case\" and enter the receipt number. With the receipt number alone you see the status and history. If the receipt number starts with IOE and you have the Online Access Code from your Account Access Notice, you can also read notices, send messages, upload evidence and answer RFEs online. Lost the code? You can ask for a new one from the same screen.",
  takeaways: [
    "Receipt number only: you see status and history.",
    "IOE receipt number plus Online Access Code: you also get notices, messages, uploads and RFE responses.",
    "The code is on the **Account Access Notice** USCIS mails you, not on the receipt notice.",
    "Lost or expired code? Tick \"I do not have my Online Access Code\" and USCIS emails a new one.",
    "One account per person. USCIS can't merge two accounts.",
  ],
  sections: [
    {
      id: "create",
      heading: "Create the account",
      blocks: [
        "If you don't have an account yet, start at the [USCIS sign-in page](https://myaccount.uscis.gov/) and choose to sign up. The main steps:",
        {
          kind: "steps",
          items: [
            { title: "Sign up with your email", text: "Use an email address only you use. Confirm it from the message USCIS sends (check spam if it hasn't arrived after 10 minutes)." },
            { title: "Set a password", text: "At least eight characters, with an upper-case letter, a lower-case letter and a special character." },
            { title: "Choose how to get your one-time code", text: "Text, email or an authentication app. You'll need a code every time you sign in. Save the backup code USCIS shows you somewhere safe." },
            { title: "Pick five reset questions", text: "USCIS uses them if you forget your password, so choose answers you'll remember." },
            { title: "Choose your account type", text: "Pick \"I am an applicant, petitioner, or requestor\" unless you're a lawyer or accredited representative." },
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Don't share an account",
          text: "USCIS says each account is for one person only. A family needs one account each, and each person adds their own cases.",
        },
      ],
    },
    {
      id: "add-case",
      heading: "Add a paper-filed case",
      blocks: [
        "Sign in, open the **My Account** menu and choose **Add a paper-filed case**. What you can do afterwards depends on what you enter:",
        {
          kind: "table",
          caption: "What a linked paper case shows",
          head: ["You enter", "What you can do in the account"],
          rows: [
            ["Receipt number only", "See the case status and its history"],
            [
              "IOE receipt number, Online Access Code and date of birth",
              "See status and history, read your notices, send secure messages, upload more evidence and respond to requests for evidence",
            ],
          ],
          note: "Not sure which letters your receipt number starts with? See [what the receipt number letters mean](/answers/uscis-receipt-number-letters).",
        },
        "Find the code on your **Account Access Notice** from USCIS. It's a different notice from your receipt notice, so keep both. For the other notices USCIS sends, see [Form I-797 notices explained](/blog/form-i-797-notice).",
      ],
    },
    {
      id: "new-code",
      heading: "Lost or expired Online Access Code",
      blocks: [
        "You can reset it yourself:",
        {
          kind: "steps",
          items: [
            { title: "Sign in", text: "Use your existing account, or create one first." },
            { title: "Open \"Add a case to your account\"", text: "It's in the My Account menu and on the welcome page." },
            { title: "Tick \"I do not have my Online Access Code\"", text: "Then enter the receipt number of the paper case and your date of birth." },
            { title: "Enter your last name", text: "On the Request a New Online Access Code page. If it works, you see a success message and USCIS emails you a new code." },
          ],
        },
        "If you see an alert instead, something you typed doesn't match USCIS's record. Check the receipt number (13 characters: three letters and ten numbers) and your date of birth, and try again.",
      ],
    },
    {
      id: "wont-link",
      heading: "Why a paper case won't link",
      blocks: [
        "USCIS gives two common reasons:",
        [
          "**Your account number wasn't on the paper form.** If you already had an online account but didn't write its number on the form, USCIS's system creates a new account for that case. To see it online you'd need to create another account with a different email address. USCIS can't merge cases from different accounts into one.",
          "**Someone else used your code.** A lawyer or family member may have linked the case to their own account with your Online Access Code. Ask them first.",
        ],
        "Lawyers and accredited representatives can use an Online Access Code only when they first create their account. If your lawyer can't see your case, ask them to check that the details on their Form G-28 match their account exactly.",
      ],
    },
    {
      id: "without-account",
      heading: "Following a case without signing in every day",
      blocks: [
        "The USCIS account is the only place to read your notices and answer an RFE online, so it's worth setting up. But checking it often means a password and a one-time code each time, one account per person, and status messages written in USCIS's words.",
        "TrackMyUSCIS works alongside it. [Save any receipt number](/sign-up), paper or online, yours or a family member's, and we check it with USCIS about once a day. You see the status in plain English, its history and how long cases like yours usually take. With a plan, we email you as soon as the status changes, so you know when to sign in to USCIS and look for the notice.",
      ],
    },
  ],
  faq: [
    {
      q: "Where is my Online Access Code?",
      a: "On your USCIS Account Access Notice. It's a different notice from the receipt notice. If you can't find it, you can ask for a new code from your account.",
    },
    {
      q: "Can I add a paper case without an Online Access Code?",
      a: "Yes. Choose \"Add a paper-filed case\" and enter the receipt number to see the status and history. You need the code, and an IOE receipt number, to read notices, send messages and upload evidence.",
    },
    {
      q: "How do I get a new Online Access Code?",
      a: "Sign in, choose \"Add a case to your account\", tick \"I do not have my Online Access Code\", enter the receipt number, your date of birth and last name. USCIS emails a new code if the details match.",
    },
    {
      q: "Can USCIS merge two online accounts?",
      a: "No. If a case ended up in a different account, you have to sign in to that account to see it.",
    },
    {
      q: "Can my spouse and I share one USCIS account?",
      a: "No. USCIS asks everyone to have their own account. Each of you adds your own cases.",
    },
  ],
  sources: [SRC.create, SRC.code, SRC.signIn, STATUS_SRC.caseStatus],
  links: [
    { href: "/answers/how-to-check-uscis-case-status", label: "How to check your USCIS case status" },
    { href: "/answers/uscis-receipt-number-letters", label: "What the receipt number letters mean" },
    { href: "/answers/uscis-case-status-email-alerts", label: "Case status email alerts" },
    { href: "/status-explained", label: "Every USCIS case status, explained" },
  ],
};
