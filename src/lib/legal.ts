/**
 * Legal documents and long-form trust pages. Rendered by the catch-all route with
 * <LegalDocument>. Plain words, short sections, honest about what is live today.
 *
 * Inline syntax inside any string: [link text](/path or https://…). Email addresses
 * are linked automatically. A string[] inside `body` renders as a bullet list.
 */
import { COMPANY, LEGAL_UPDATED } from "@/lib/company";
import { DIRECTORY, directoryFee } from "@/lib/directory";
import { DISCLAIMER } from "@/lib/site";
import { PAID_PLANS_LIVE, PASS_MONTHS, PLANS, PREMIUM_CASE_NOTE, REFUND_DAYS, planPrice } from "@/lib/billing/plans";

export type LegalSection = { id: string; heading: string; body: (string | string[])[] };

export type LegalDoc = {
  title: string;
  /** One line under the title. */
  summary: string;
  /** Search title when it should differ from the on-page title. */
  seoTitle?: string;
  /** Search description, 120–160 characters. */
  description: string;
  /** Shown as "Last updated". Omit for pages that aren't policies. */
  updated?: string;
  sections: LegalSection[];
  /** Listed on /legal and in the footer's Legal column. */
  policy: boolean;
};

const { legalName, incorporation, product, domain, email } = COMPANY;

const USCIS_AVOID_SCAMS = "https://www.uscis.gov/avoid-scams";
const USCIS_COMMON_SCAMS = "https://www.uscis.gov/avoid-scams/common-scams";
const USCIS_FIND_LEGAL = "https://www.uscis.gov/avoid-scams/find-legal-services";
const USCIS_TIP_FORM = "https://www.uscis.gov/report-fraud/uscis-tip-form";
const USCIS_FORMS = "https://www.uscis.gov/forms";
const FTC_REPORT = "https://reportfraud.ftc.gov/";
const DOJ_ROSTER = "https://www.justice.gov/eoir/recognition-accreditation-roster-reports";
const EOIR_PRO_BONO = "https://www.justice.gov/eoir/list-pro-bono-legal-service-providers";
const GPC = "https://globalprivacycontrol.org/";
const AAA_CONSUMER = "https://www.adr.org/consumer";
const WCAG = "https://www.w3.org/TR/WCAG22/";

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  /* ------------------------------------------------------------------ terms */
  terms: {
    title: "Terms of Service",
    description:
      "The rules for using TrackMyUSCIS: what the service does, that it is not a law firm or the government, acceptable use, liability limits and how disputes work.",
    summary: `The rules for using ${product}. Please read them. Using the site means you agree to them.`,
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "who-we-are",
        heading: "1. Who we are",
        body: [
          `${product} ("${product}", "we", "us") is operated by ${legalName}, a ${incorporation} corporation. These Terms of Service ("Terms") cover ${domain} and any related services we offer (together, the "Service").`,
          "By using the Service you agree to these Terms and to our [Privacy Policy](/privacy). If you don't agree, please don't use the Service.",
        ],
      },
      {
        id: "what-we-do",
        heading: "2. What the Service does",
        body: [
          `${product} helps people follow a USCIS case. Today it:`,
          [
            "checks that a receipt number is in the right format and tells you which USCIS office issued it",
            "explains case statuses, forms and the usual steps in plain language",
            "links to the official USCIS processing times",
            "publishes immigration guides",
            "fills in the official Form I-765 (for OPT, STEM OPT, a pending green card application and H-4 spouses) and Form I-983 (the STEM OPT training plan) from your answers, for you to check, sign and file yourself",
          ],
          "Some features are on their way and are labeled as such on the site, including the lawyer directory. When they launch, these Terms apply to them too.",
        ],
      },
      {
        id: "not-legal-advice",
        heading: "3. We are not a law firm or the government",
        body: [
          `${product} is not a law firm and does not give legal advice. Nothing on the Service is legal advice, and using it does not create an attorney–client relationship with us.`,
          DISCLAIMER,
          "Our form fill types your own answers into the official form (from USCIS, or from ICE for Form I-983). It doesn't choose your category or answers for you, check whether you qualify, write your training plan for you, or file anything. The examples we show are only examples. If you invite your employer to complete their part or to sign an evaluation, send the link only to them. Read every page before you sign: you are responsible for what you send to USCIS or your school. Signing Form I-983 online is optional: if you sign online, you agree that your electronic signature counts as your handwritten signature on the form, and it's up to you to check that your school accepts electronic signatures.",
          "We cannot see inside, change or speed up your case. Your USCIS notices and uscis.gov are the official source. For advice about your situation, talk to a licensed immigration attorney or a DOJ-accredited representative. See our [Disclaimer](/disclaimer).",
        ],
      },
      {
        id: "accounts",
        heading: "4. Accounts",
        body: [
          "You must be at least 18 years old to create an account. When you have one, you agree to:",
          [
            "give accurate information and keep it up to date",
            "keep your password private and tell us at once if you think someone else has used your account",
            "take responsibility for activity under your account",
          ],
          "We may suspend or close an account that breaks these Terms or puts other people or the Service at risk.",
        ],
      },
      {
        id: "your-information",
        heading: "5. Your information and other people's cases",
        body: [
          "Our [Privacy Policy](/privacy) explains what we collect and why.",
          "Only enter a receipt number or case details for your own case, or for a case you are allowed to manage, such as a family member who has agreed or a client you represent.",
        ],
      },
      {
        id: "acceptable-use",
        heading: "6. Acceptable use",
        body: [
          "You agree not to:",
          [
            "use the Service to break any law, including immigration law",
            "enter another person's case information without their permission",
            "scrape, bulk-query or overload the Service with bots or scripts",
            "try to get into accounts, systems or data that aren't yours",
            "copy, resell or reverse engineer the Service",
            "pretend to be a lawyer, a government official or anyone else",
            "use the lawyer directory to send spam or unwanted solicitations",
          ],
        ],
      },
      {
        id: "lawyer-directory",
        heading: "7. Lawyer directory and paid listings",
        body: [
          "Attorneys supply the information in their listings. We check that each attorney is licensed before the listing appears, but we do not recommend or guarantee any attorney, their fees or their results. Any agreement you make with a lawyer is between you and that lawyer.",
          "Lawyers pay a flat yearly fee to be listed, and listings are free while the directory is launching. The fee doesn't change the order of results. Our [Advertising and Lawyer Directory](/advertising) page explains how listings work.",
          "If you write a review, it must follow the review rules on our [Advertising and Lawyer Directory](/advertising#reviews) page. You keep ownership of what you write and give us permission to show it on the Service. We may decline or remove a review that breaks the rules.",
          "If you apply to be listed, you confirm that the information you give is accurate, that you are licensed and in good standing (or accredited by the Department of Justice), and that your listing follows the advertising rules of every bar you belong to. We may decline, edit or remove a listing.",
        ],
      },
      {
        id: "third-party",
        heading: "8. Other websites",
        body: [
          "We link to other sites, such as USCIS, the State Department, the Department of Justice and HealthCare.gov. We don't control them and aren't responsible for their content or their privacy practices.",
        ],
      },
      {
        id: "payments",
        heading: "9. Paid features",
        body: [
          ...(PAID_PLANS_LIVE
            ? [
                `Tracking your cases is free. Email alerts for a case are a paid feature: a ${PLANS.pass.name} (${planPrice("pass")}, paid once, for one case until USCIS decides it and for at most ${PASS_MONTHS} months), a ${PLANS.family.name} (${planPrice("family")}, paid once, for ${PLANS.family.cases} cases on the same terms) or ${PLANS.monthly.name} (${planPrice("monthly")} a month for one case, renewing each month until you cancel). Without a plan, we may send you up to two short emails about a saved case: one when our prediction for it is ready and one the first time USCIS changes its status. They don't include the prediction or the new status, and you can turn them off in Settings or from the link in either email.`,
                `${PREMIUM_CASE_NOTE} We decide whether a case is on premium processing from what USCIS says about it on the day you pay.`,
                "A plan belongs to the case it was first used on and cannot be moved to a different case. If you remove that case and later add the same receipt number again, the plan returns to it. You can cancel Monthly at any time from the case page; it then stops at the end of the month you paid for. We stop a Monthly plan from renewing once USCIS has decided the case or you remove the case.",
                `You can change a plan from Plans and billing in your settings. A ${PLANS.pass.name} becomes a ${PLANS.family.name} when you pay the difference between the two prices. A pass bought for a case that is on ${PLANS.monthly.name} replaces the ${PLANS.monthly.name} plan, which stops the day you pay. A pass cannot be changed to ${PLANS.monthly.name}.`,
                "Payments are taken by Stripe on its own page. We never see or store your card number. A plan pays for emails about status changes that USCIS publishes; it does not speed up a case, and an email can arrive late or not at all if USCIS's systems or your mail provider fail, so check your case yourself before any deadline. With or without a plan, a case's page shows when USCIS usually decides cases like it and whether it is past USCIS's normal time, from the processing times USCIS posts. A plan adds steps for a case that is past that time and, for some kinds of case, estimates from how long real cases took. All of these are estimates and general information. They are not a promise about your case. Our [Refund Policy](/refunds) applies to every payment.",
              ]
            : [
                "The Service is free today. If we offer paid plans, we will show the price, how often you are billed, how to cancel and the refund terms before you pay. Our [Refund Policy](/refunds) applies to any payment.",
              ]),
        ],
      },
      {
        id: "intellectual-property",
        heading: "10. Our content and your license",
        body: [
          `We own the Service, including the ${product} name and logo, our text, design and code. We give you a personal, non-exclusive, non-transferable license to use the Service for your own, non-commercial purposes.`,
          "If you send us feedback or ideas, we may use them without owing you anything.",
          `To report content you believe infringes your copyright, email ${email.legal} with: your contact details, the work you own, where the material is on our site, a statement that you believe in good faith the use isn't authorized, a statement under penalty of perjury that your notice is accurate and that you are the owner or authorized to act for them, and your signature.`,
        ],
      },
      {
        id: "no-warranties",
        heading: "11. No warranties",
        body: [
          'The Service is provided "as is" and "as available". To the fullest extent the law allows, we make no promises that the Service will be accurate, complete, current, uninterrupted or free of errors. Processing times, examples and estimates describe what is typical, not what will happen in your case.',
        ],
      },
      {
        id: "liability",
        heading: "12. Limits on our liability",
        body: [
          `To the fullest extent the law allows, ${product} and its operator, officers, employees and partners are not liable for:`,
          [
            "the outcome of any immigration application, petition or case",
            "missed deadlines, or decisions you make based on the Service",
            "indirect, incidental, special, consequential or punitive damages, or lost profits or data",
          ],
          "Our total liability for any claim about the Service is limited to the greater of the amount you paid us in the 12 months before the claim or 100 US dollars. Some places don't allow these limits, so they may not all apply to you.",
        ],
      },
      {
        id: "indemnity",
        heading: "13. Indemnity",
        body: [
          `If you break these Terms or misuse the Service, you agree to cover our reasonable costs of claims that result, including reasonable legal fees.`,
        ],
      },
      {
        id: "changes",
        heading: "14. Changes and ending these Terms",
        body: [
          "We may update these Terms. We'll post the new version here with a new date and, for important changes, email account holders before they take effect. If you keep using the Service after a change, the new Terms apply.",
          "You can stop using the Service at any time. We may stop offering all or part of it.",
        ],
      },
      {
        id: "disputes",
        heading: "15. Governing law and disputes",
        body: [
          `These Terms are governed by the laws of the State of ${incorporation} and the United States, without regard to conflict-of-law rules.`,
          `If you have a problem, email ${email.legal} first. Most issues can be settled that way, and we'll try for 30 days before either side starts a formal claim.`,
          `If we can't settle it, the dispute will be decided by binding individual arbitration under the [American Arbitration Association Consumer Rules](${AAA_CONSUMER}), held in San Francisco County, California, or by video. Either of us may instead bring an individual claim in small-claims court. Claims may only be brought individually, not as part of a class or representative action.`,
          `You can opt out of arbitration by emailing ${email.legal} within 30 days of first accepting these Terms.`,
        ],
      },
      {
        id: "general",
        heading: "16. General",
        body: [
          "These Terms and our Privacy Policy are the whole agreement between you and us about the Service. If one part is found unenforceable, the rest still applies. If we don't enforce a right straight away, we haven't given it up. We may transfer these Terms as part of a merger or sale; you may not transfer them without our written consent.",
        ],
      },
      {
        id: "contact",
        heading: "17. Contact",
        body: [`General questions: ${email.support}. Legal notices: ${email.legal}.`],
      },
    ],
  },

  /* ---------------------------------------------------------------- privacy */
  privacy: {
    title: "Privacy Policy",
    description:
      "What TrackMyUSCIS collects, including from Google sign-in, why, who sees it and your choices. We never sell personal information or use it for ads.",
    summary: "What we collect, why, who sees it and the choices you have.",
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "short-version",
        heading: "The short version",
        body: [
          [
            "Receipt numbers you check on the homepage are checked in your browser. They are not sent to us or stored.",
            "If you create an account, we store your name, email address and the receipt numbers you choose to save, so you can see them when you sign in.",
            "A case-status service run by our company checks your saved receipt numbers with the official USCIS Case Status API about once a day. It receives only the receipt number and a random account ID, never your name or email.",
            PAID_PLANS_LIVE
              ? "If case emails are on, we email you about your saved cases: each status change for a case with a plan and, for a case without one, up to two short emails (one when our prediction for it is ready, one the first time its status changes). You can turn them off in Settings or from the link in any of these emails."
              : "If case emails are on, we email you when a saved case's status changes. You can turn them off in Settings or from the link in any alert.",
            "If you sign up for Visa Bulletin emails, we keep only your email address, use it only to tell you when a new bulletin is out, and delete it when you stop them. You don't need an account.",
            "If you sign in with Google, we receive only your name, email address and profile picture from Google, and use them only to run your account.",
            "We don't sell your personal information or share it for targeted advertising.",
            "We don't use advertising cookies. We count page visits and measure page speed with tools that set no cookies and don't follow you to other sites.",
            "We ask for your A-Number or Social Security number only if you use our form fill, because the official form asks for them. Your Social Security number goes into the form you download and is never saved. If you choose to keep documents in Documents (such as a passport or green card), they're stored privately, locked with your passcode, and read by Google's Gemini AI only to fill in their details.",
            "If you fill in a form with us, we save your answers behind the same passcode as Documents so you can come back to them, and delete them 90 days after you last change them. Form I-983 answers stay until 90 days after the STEM OPT end date you give, so you can write your evaluations. We don't keep a copy of the form you download.",
            `You can ask us to see, correct or delete your information at any time: ${email.privacy}.`,
          ],
        ],
      },
      {
        id: "who-we-are",
        heading: "1. Who we are",
        body: [
          `${product} is operated by ${legalName}, which is responsible for your personal information under this policy. It covers ${domain} and any related services (the "Service").`,
        ],
      },
      {
        id: "what-we-collect",
        heading: "2. What we collect",
        body: [
          "Information you type into our tools:",
          [
            "Receipt number check: done entirely in your browser. Nothing you type is sent to us.",
            "Processing-time and lawyer searches: the form, office, location and case type you choose are sent to our server so we can show results.",
          ],
          "Information you give us:",
          [
            "When you email us: your name, email address and what you write.",
            "When you sign up for Visa Bulletin emails on a blog post: your email address, the page you signed up on, when you confirmed it from the link we sent, and which bulletin we last emailed you. No account is needed and we don't ask for anything else.",
            "When you create an account: your first and last name, your email address and a password (stored only as a secure hash, never in readable form). If you sign in with Google instead, see section 3. If you choose, you can add your date of birth in Settings; it's optional, only you can see it, and you can remove it at any time. We also give every account a random username, such as Calm-River-4821, so it doesn't reveal your name. You can add an optional community profile (a display name, short bio and photo you upload), kept separate from your real name and email. Nobody else can see it today; it's for community features when they launch, and you can change or remove it at any time in Settings.",
            "When you use your account: the receipt numbers you save, any name you give a case (such as \"My work permit\") and the date you saved it.",
            "Your choices in Settings > Preferences: whether we may email you about case updates, and whether your community profile and activity status may be shown to other users once community features launch (both off unless you turn them on).",
            "If you use Documents: the files you upload (for example a passport, green card, work permit or USCIS notice), the type, dates, one-line summary and key details read from each one (which can include your name, document numbers and date of birth), your 6-digit passcode (stored only as a secure hash), your lock settings and whether expiry reminders are on. Documents is optional; nothing is uploaded unless you choose a file.",
            "If you use the form fill (today, Form I-765 for OPT, STEM OPT, a pending green card application and H-4 spouses, and Form I-983 for STEM OPT): the answers you give for the form, which can include your name and other names you've used, mailing and home addresses, sex, marital status, date and place of birth, countries of citizenship, A-Number, USCIS online account number, passport, travel document, I-94 and SEVIS numbers, arrival details and immigration status, your degree and employer details, earlier CPT or OPT, your H-1B spouse's petition receipt number, whether you are filing with Form I-485, phone number and email, plus which form and edition they're for and when you last changed them. For Form I-983 (the STEM OPT training plan), they can also include your school, its SEVIS school code and your designated school official's (DSO's) name, email and phone, your SEVIS ID, major, CIP code and degree, your work permit card number, the STEM OPT dates you ask for, your employer's name, website, address, EIN, size and industry code, your start date, hours, salary and other pay, your work site, your supervisor's and the signing official's names, job titles, email and phone, the training plan you write, and your 12-month and final self-evaluations. If you turn on reminders, we also keep the last day each evaluation covers and the first and last day of your STEM OPT period. If you or your employer sign online, we keep the typed name, the drawing if there is one, the date and time, the country of the connection (worked out from the IP address, which we don't keep) and a fingerprint of the answers the signature covers. Some of these details are about other people, such as your DSO and your supervisor: give them only for the form. If you invite your employer to complete their part, we also keep the name and work email you give for them, and the answers they give through their link. If your employer signs in to TrackMyUSCIS with that work email, they also see your form in a list of every student who invited that address: the same part they see through their link, never your Section 1. If you send them an evaluation to sign, their link keeps a copy of that evaluation, its dates, your name and who signs for the employer. If you type your Social Security number on the download screen, it's used only to make that one file and is never saved or logged. The filled form goes straight to your device; we don't keep a copy. The form fill is optional.",
            "When you agree to our Terms and this policy at sign-up: which versions you agreed to and when.",
            "When you create an account: how you found us on the visit you signed up, so we know which sites and links bring people. That is the name of the site that linked to us (such as google.com), or that there wasn't one; any campaign tags in the link (utm_source, utm_medium and utm_campaign); and the first page you opened, with any case or account ID removed. We keep it only in the open page while you browse, with no cookie and nothing saved in your browser, and we save it once, with your account. If your browser sends a [Global Privacy Control](" + GPC + ") signal, we don't record it.",
            "If you write a review of a lawyer: your rating, what you write, whether you hired them or had a consultation, and the date. It is shown publicly with your first name and last initial, taken from your account.",
            "If you are a lawyer or accredited representative applying to our directory: your name, firm or organization, work email, phone, website, the state bar and bar number you give, your office address, languages, the kinds of cases you take, how you hold consultations and what the first one costs, the year you were first licensed, the education, career, membership and court-admission lines you add, a WhatsApp number if you give one, whether you take clients from every state, your photo if you upload one, and the description you write. When we check your license we also note what the state bar's public directory (or the DOJ roster) shows: whether you are in good standing, the date you were admitted and whether public discipline is on record. Once a listing is approved, those details are shown publicly on our Find a lawyer page, apart from your email and bar number (we show which state bar licensed you, not the number).",
            "For each saved case: the status, description and status history USCIS returns, when it last changed and when we last checked it, which emails about it we have sent you, and your email and privacy choices in Settings.",
          ],
          "Information collected automatically:",
          [
            "Standard server logs kept by our hosting provider: IP address, browser type, the pages requested and the time. We use them to keep the site secure and working.",
            "Page-visit counts, from Vercel Web Analytics: the page opened (with any case or account ID removed), the site that linked to it, the time, a rough location (country, region and city) and the kind of device, system and browser. It sets no cookies and isn't tied to your name, your account or your IP address. Our [Cookie Policy](/cookies) explains how it works.",
            "When you open checkout, Vercel Web Analytics counts new or resumed payment pages, interruptions, returns and any optional feedback choice. No card details, checkout links, case numbers or typed responses are sent in these events.",
            "After monthly renewal is turned off, you can choose a reason to help us improve. Vercel Web Analytics counts the option you choose without your account details, receipt number or free text.",
            "Signup steps counted by Vercel Web Analytics include how people open registration, start or submit the email form, request or confirm a code, use Google or encounter an error. Only a fixed step label is counted, with no form values, error text, account or receipt number.",
            "Counts of what happens where plans are offered, also from Vercel Web Analytics: that the plans were shown, selected or put aside, or that checkout was opened, which locked part was asked for, which plan was chosen, and whether a welcome price or a prediction was on offer. It carries no case, account or receipt number, and is counted the same way as a page visit.",
            "Vercel Web Analytics counts use of the OPT calculators and the India bulletin comparison. The event records only which tool was used. Your dates, results and receipt numbers stay out of these counts.",
            "Counts of how far people get with the form fill, also from Vercel Web Analytics: that a form was started or downloaded, that an employer link was made (and whether we emailed it or it was copied), that an employer sent their part back, that a form was signed online (by the student or the employer) and that reminders were turned on. Each count carries only which form and which part of it (the training plan or an evaluation). It never carries your answers, a name, an email address or a link, and is counted the same way as a page visit.",
            "Page-speed measurements, from Cloudflare Web Analytics: the page opened (without anything after a \"?\"), the site that linked to it, how fast the page loaded, the country and the kind of device, system and browser. It sets no cookies, and Cloudflare says it doesn't identify people by their IP address or browser.",
          ],
          "Please don't email us your A-Number, Social Security number or immigration documents. If you want to keep documents with us, upload them to Documents in your account, where they stay private and locked.",
        ],
      },
      {
        id: "google",
        heading: "3. Information from Google sign-in",
        body: [
          "You can create an account or sign in with your Google account. If you do, Google shares only basic profile information with us, after you agree on Google's own screen:",
          [
            "your name",
            "your email address and whether Google has verified it",
            "your profile picture link",
            "a Google account ID that lets us recognize you the next time you sign in",
          ],
          "We don't ask for, and can't see, your Google password, contacts, Gmail, Drive, Calendar or any other Google data.",
          "We use this information only to create your account, sign you in, show your name and profile picture in your account and contact you about your account. We don't use it for advertising, we don't sell it, and we don't use it to train AI or machine-learning models. We share it only with the service providers that run our sign-in and database (see section 6), who may use it only to provide that service to us, or when the law requires it.",
          "We keep it for as long as your account is open and delete it as described in section 8 when you delete your account. You can also remove TrackMyUSCIS's access at any time from your [Google Account connections](https://myaccount.google.com/connections). That stops Google sign-in but doesn't delete your TrackMyUSCIS account; to do that too, use Delete account in Settings.",
          "TrackMyUSCIS's use and transfer of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.",
        ],
      },
      {
        id: "how-we-use",
        heading: "4. How we use it",
        body: [
          [
            "to run the Service and show you the results you ask for",
            "to reply when you contact us",
            PAID_PLANS_LIVE
              ? "to check your saved cases with USCIS and, if case emails are on, email you when a status changes or, for a case with no plan, when our prediction for it is ready"
              : "to check your saved cases with USCIS and, if case emails are on, email you when a status changes",
            "if you apply to the lawyer directory: to check your license, publish your profile, and contact and bill you about it",
            "if you write a review: to check it against our review rules and publish it on the lawyer's profile",
            "to store the documents you upload, read their type, dates and key details with AI, and, if reminders are on, email you before they expire",
            "if you use the form fill: to save your answers, suggest first answers from your profile and the details read from your documents for you to check, and type your answers into the official form you download",
            "if you invite your employer to complete their part of Form I-983 or to sign an evaluation: to email them your link when you ask us to, show them their part of the form or the evaluation, save their answers, and email you when they finish or sign",
            "if you turn on Form I-983 reminders: to email you a week before each evaluation and each 6-month report to your DSO is due",
            "if you or your employer sign Form I-983 online: to put the signature on the form you download and keep a record of who signed which part and when",
            "if you signed up for Visa Bulletin emails and confirmed your address: to email you once when each month's bulletin is out",
            "to send the account messages you need",
            "to protect the Service, our users and us from fraud, abuse and security threats",
            "to understand, in aggregate, which features are used so we can improve them",
            "to meet legal obligations",
          ],
          "We don't use your information to make automated decisions that have legal or similarly significant effects on you.",
        ],
      },
      {
        id: "sensitive",
        heading: "5. Immigration information",
        body: [
          "Details about an immigration case can be sensitive. We use them to provide the features you ask for and, with names, emails and receipt numbers removed, to produce aggregated statistics such as typical processing times, combined with case information from other services our company runs. When you remove a case, we keep only a copy of that kind: the form, the three-letter office code from the receipt number and the dated USCIS steps, with no account, name, email or receipt number, plus the reason you gave if you chose one. We never publish or sell individual cases. We never use them for advertising or profiling, and we never share them with USCIS or any government agency unless the law requires it.",
          "Documents you upload and form answers you save are used only to show them to you, fill in their details, fill in the forms you ask for and send your expiry reminders. They aren't used for statistics, advertising or profiling, and they're never shared with any government agency unless the law requires it. We never file a form for you: you choose whether and how to send it to USCIS.",
        ],
      },
      {
        id: "sharing",
        heading: "6. Who we share it with",
        body: [
          [
            "Service providers who help us run the Service: Vercel (website hosting and page-visit counts), Cloudflare (protecting and speeding up the site, and page-speed measurements), Supabase (sign-in, our database and file storage for Documents), Google (its Gemini AI reads each document you upload so we can fill in its type, dates and key details), our email provider (to send alerts, reminders, codes and Visa Bulletin emails) and, if we offer paid plans, payment processing. They may only use it to provide their service to us.",
            "A case-status service run by our company, which looks up your saved receipt numbers with the official USCIS Case Status API. It receives only each receipt number and a random account ID, and uses them only to check your cases and for the aggregated statistics described in section 5.",
            "Your employer, if you invite them to complete their part of Form I-983: they see your name, the employer sections and the training plan, never your SEVIS ID, work permit number or school details. If you send them an evaluation to sign, they see your name and that evaluation with its dates, and nothing else from your form. The link is yours to send or cancel.",
            "A lawyer you choose to contact through the directory, when that feature is live. They receive what you send them.",
            "Authorities, when the law requires it or to protect someone's safety, rights or property.",
            "A buyer or successor, if our business is merged or sold. This policy would still protect your information.",
            "Anyone else, only with your permission.",
          ],
          "We do not sell personal information, and we do not share it for cross-context behavioral advertising.",
        ],
      },
      {
        id: "cookies",
        heading: "7. Cookies",
        body: ["We use only cookies the site needs to work, and we count page visits and measure page speed without cookies. Our [Cookie Policy](/cookies) has the details."],
      },
      {
        id: "retention",
        heading: "8. How long we keep it",
        body: [
          [
            "Server logs: up to 90 days, unless we need them longer to investigate abuse.",
            "Emails with us: up to 24 months after the conversation ends.",
            "Visa Bulletin emails: your address stays on the list until you stop the emails, and then we delete it. If you never press the link that confirms your address, we delete it after 30 days. Backups are overwritten within a further 90 days.",
            "Lawyer directory applications and listings: while the listing is active, and up to 24 months after it is declined or removed.",
            "Reviews: while the review is published, until you ask us to delete it or until you delete your account.",
            "Cases you remove: gone from your account at once. We keep only the anonymous copy described in section 5, which doesn't include your account or the receipt number.",
            "Documents: until you delete them or your account. Resetting a forgotten Documents passcode deletes them too.",
            "Form answers: until you delete them or your account, and never more than 90 days after you last changed them. Form I-983 answers are kept until 90 days after the STEM OPT end date you entered (at most 3 years), for your evaluations. Your Social Security number and the filled form you download aren't kept at all.",
            "Form I-983 reminders: until you turn them off or delete your answers, or a month after the last evaluation or report is due.",
            "Online signatures on Form I-983: as long as the answers they sign, and deleted with them.",
            "Employer links for Form I-983: a link stops working after 30 days or when you cancel or replace it. We delete what a link holds 30 days after your employer finishes or signs or the link stops working, and at once when you delete your answers.",
            "Account information: while your account is open. When you delete it, we delete your information within 30 days, apart from backups, which are overwritten within a further 90 days, and anything the law requires us to keep.",
          ],
        ],
      },
      {
        id: "security",
        heading: "9. Security",
        body: [
          "Every page is served over an encrypted (HTTPS) connection, access to personal information is limited to people who need it, and passwords are stored only as secure hashes. Documents are kept in private storage, open only after you unlock them with your passcode, and shown through links that expire after 5 minutes. Saved form answers sit behind the same passcode. No system is perfectly secure, so we can't guarantee absolute security. Our [Security](/security) page explains more and how to report a problem.",
        ],
      },
      {
        id: "your-rights",
        heading: "10. Your rights and choices",
        body: [
          "Wherever you live, you can ask us to:",
          [
            "tell you what personal information we hold about you and give you a copy",
            "correct information that is wrong",
            "delete your information",
            "stop sending you emails (every email about a saved case and every Visa Bulletin email has a link that stops them)",
          ],
          `You can delete your account and everything in it yourself at any time: Settings, then Account, then Delete account. To make any other request, email ${email.privacy} from the address linked to your account, or see [Your Privacy Choices](/privacy-choices). You can also remove any saved case yourself from your dashboard at any time. We will confirm it's you before acting, and reply within 45 days. You may use an authorized agent. If we turn down your request, you can appeal by replying to our answer. We will never treat you differently for using these rights.`,
        ],
      },
      {
        id: "us-states",
        heading: "11. California and other U.S. state rights",
        body: [
          "If you live in California or another state with a privacy law, you have the rights above plus the right to opt out of the sale or sharing of your personal information and to limit the use of sensitive personal information. We don't sell or share personal information and we already limit sensitive information to providing the Service, so there is nothing you need to switch off.",
          `In the past 12 months we have collected these categories: identifiers (such as name, email address and IP address), internet activity (server logs, page-visit counts, page-speed measurements and, for account holders, the site and link that brought them to sign up) and, for account holders, immigration case information you chose to save. We collect them for the purposes in section 4. We honor [Global Privacy Control](${GPC}) signals as a request to opt out, and our page-visit counting skips any browser that sends one.`,
        ],
      },
      {
        id: "eea-uk",
        heading: "12. Visitors from the EEA, UK and Switzerland",
        body: [
          "We process your information to provide the Service you ask for (contract), for our legitimate interests in running and securing it, to meet legal obligations and, where needed, with your consent. You can also object to or restrict our processing, and complain to your local data protection authority.",
          "We are based in the United States and process information there. Where the law requires it, we use approved safeguards such as standard contractual clauses for transfers.",
        ],
      },
      {
        id: "children",
        heading: "13. Children",
        body: [
          "The Service is not directed to children under 13, and accounts are for adults 18 and over. We don't knowingly collect personal information from children under 13. If you believe a child has given us information, email us and we will delete it.",
        ],
      },
      {
        id: "changes",
        heading: "14. Changes to this policy",
        body: [
          "We'll post any change here with a new date. If a change is important, we'll email account holders before it takes effect.",
        ],
      },
      {
        id: "contact",
        heading: "15. Contact",
        body: [`Privacy questions and requests: ${email.privacy}.`],
      },
    ],
  },

  /* ---------------------------------------------------------------- cookies */
  cookies: {
    title: "Cookie Policy",
    description:
      "TrackMyUSCIS uses only the cookies the site needs to work. No advertising or tracking cookies. What that covers today and how to control cookies.",
    summary: "We use only the cookies the site needs to work. No advertising or tracking cookies.",
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "what-are-cookies",
        heading: "1. What cookies are",
        body: [
          "Cookies are small files a website stores in your browser. Similar tools, such as local storage, work the same way. We call them all cookies here.",
        ],
      },
      {
        id: "what-we-use",
        heading: "2. What we use today",
        body: [
          `If you don't sign in, ${product} works without setting cookies of its own. Our hosting provider may set strictly necessary cookies to protect the site from attacks and abuse. These don't track you across other sites.`,
          "We do not use advertising, analytics or social-media cookies.",
          "When you create an account, we save how you found us on that visit: the site that linked to us, any campaign tags in the link and the first page you opened. The open page keeps this in its memory only while you browse; it sets no cookie and stores nothing in your browser, and it's gone when you close the tab. Our [Privacy Policy](/privacy) lists exactly what's saved.",
          "To see which pages are useful, we count page visits with Vercel Web Analytics, a tool from our hosting provider. It sets no cookies. For each visit it records the page opened, the site that linked to it, the time, a rough location (country, region and city) and the kind of device, system and browser. Visitors are told apart by a short-lived code made from the request instead of a cookie, and the visit session is discarded after 24 hours, so a visit isn't tied to you, your account or your IP address and can't be followed to other sites.",
          "It counts checkout starts, retries, interruptions and returns, and optional feedback after leaving checkout.",
          "It counts an optional feedback choice after monthly renewal is turned off. You can skip it and your plan is unchanged.",
          "It also counts steps during registration, such as choosing to add a case later, submitting the form, using Google and confirming an email. Each step has a fixed label. No information entered in the form is included.",
          "The same tool counts when plans are shown, selected or put aside and when checkout is opened. Each count carries only where on the site it happened, which locked part was asked for, which plan was chosen, and whether a welcome price or a prediction was on offer. It never carries a case, an account or a receipt number.",
          "Vercel Web Analytics counts use of the OPT calculators and the India bulletin comparison. The event records only which tool was used. Your dates, results and receipt numbers stay out of these counts.",
          "It also counts how far people get with the form fill: that a form was started or downloaded, that an employer link was made, that an employer sent their part back, that a form was signed online and that reminders were turned on. Each count carries only which form, which part of it, who signed and whether we emailed the link or it was copied. It never carries your answers, a name, an email address or a link.",
          "Before Vercel Web Analytics counts a visit or one of these, we remove any case or account ID from the page address and everything after a \"?\" except campaign tags. It counts nothing from a browser that sends a [Global Privacy Control](" +
            GPC +
            ") signal.",
          "Cloudflare, which sits in front of the site to protect it and speed it up, also measures how fast pages load, with Cloudflare Web Analytics. It sets no cookies and keeps nothing in your browser. For each page it records the page address (without anything after a \"?\"), the site that linked to it, loading times, the country and the kind of device, system and browser. Cloudflare says it doesn't identify people by their IP address or browser. Unlike our own counting, it sees page addresses as they are and doesn't read Global Privacy Control signals.",
        ],
      },
      {
        id: "accounts",
        heading: "3. Signing in",
        body: [
          "When you sign in, we set strictly necessary cookies that keep you signed in. They hold a secure sign-in token from our sign-in provider, Supabase. The site can't keep you signed in without them, so they don't need consent. They are deleted when you sign out or when they expire, and they are never used for tracking or advertising.",
          "When you unlock Documents with your passcode, we set one more strictly necessary cookie that remembers this browser is unlocked, for up to 12 hours or until you lock it. It holds only a random code, never your passcode.",
          "We also keep one small note in your browser's local storage saying whether you last signed in with Google or with email, so the sign-in page can mark that option \"Last used\". It holds only the word \"google\" or \"email\", never your address, and stays on your device. You can clear it with your browser's site data.",
        ],
      },
      {
        id: "future",
        heading: "4. If anything changes",
        body: [
          "If we ever change how we count visits or add another tool, we'll update this page first, choose a privacy-friendly tool and ask for your consent where the law requires it. We treat [Global Privacy Control](" +
            GPC +
            ") signals as an opt-out.",
        ],
      },
      {
        id: "control",
        heading: "5. Controlling cookies",
        body: [
          "You can block or delete cookies in your browser settings. If you block strictly necessary cookies, parts of the site, such as signing in, may stop working.",
        ],
      },
      {
        id: "contact",
        heading: "6. Contact",
        body: [`Questions about cookies: ${email.privacy}.`],
      },
    ],
  },

  /* -------------------------------------------------------- privacy choices */
  "privacy-choices": {
    title: "Your Privacy Choices",
    description:
      "TrackMyUSCIS doesn't sell your personal information or share it for targeted ads. How to see, correct or delete your information and appeal a decision.",
    summary: "We don't sell your personal information or share it for targeted advertising. Here is how to use your rights.",
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "sell-share",
        heading: "Do not sell or share my personal information",
        body: [
          "We don't sell personal information, and we don't share it for cross-context behavioral advertising. There is nothing to switch off.",
          `If your browser sends a [Global Privacy Control](${GPC}) signal, we treat it as an opt-out request automatically, and our page-visit counting skips your browser. Cloudflare's page-speed measurement, described in our [Cookie Policy](/cookies), sets no cookies and doesn't read the signal.`,
        ],
      },
      {
        id: "sensitive",
        heading: "Limit the use of my sensitive information",
        body: [
          "We use immigration case details only to provide the features you ask for. We never use them for advertising or profiling.",
        ],
      },
      {
        id: "requests",
        heading: "See, correct or delete your information",
        body: [
          "To delete your account and everything in it, use Delete account in Settings, under Account. It takes effect at once.",
          `For anything else, email ${email.privacy} with the subject "Privacy request", from the email address linked to your account if you have one. Tell us what you'd like us to do. We'll confirm it's you and reply within 45 days.`,
          "Someone you authorize can make a request for you. We'll ask for proof that they have your permission.",
        ],
      },
      {
        id: "emails",
        heading: "Emails",
        body: [
          "Every alert or account email will include an unsubscribe link. Messages we must send, such as security notices, can't be switched off while you have an account.",
          "Visa Bulletin emails are separate from any account. Each one has a \"Stop these emails\" link, and pressing it deletes your address from that list.",
        ],
      },
      {
        id: "appeals",
        heading: "Appeals",
        body: ["If we decline your request, reply to our answer to appeal. We'll respond within 60 days."],
      },
      {
        id: "more",
        heading: "More detail",
        body: ["Our [Privacy Policy](/privacy) explains everything we collect and why."],
      },
    ],
  },

  /* ------------------------------------------------------------- disclaimer */
  disclaimer: {
    title: "Disclaimer",
    description:
      "TrackMyUSCIS is independent and not affiliated with USCIS or the U.S. government. Its content is general information, not legal advice.",
    summary: DISCLAIMER,
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "not-government",
        heading: "Not affiliated with USCIS or the U.S. government",
        body: [
          `${product} is an independent website. It is not affiliated with, endorsed by or operated by U.S. Citizenship and Immigration Services (USCIS), the Department of Homeland Security, the Department of State or any government agency.`,
          `Official forms are free on [uscis.gov](${USCIS_FORMS}). Your USCIS notices and online account are the official record of your case.`,
        ],
      },
      {
        id: "not-legal-advice",
        heading: "Not legal advice",
        body: [
          `${product} is not a law firm. Information on this site is general and is not legal advice. Using the site does not create an attorney–client relationship. For advice about your case, talk to a licensed immigration attorney or a [DOJ-accredited representative](${DOJ_ROSTER}).`,
        ],
      },
      {
        id: "accuracy",
        heading: "Information can change",
        body: [
          "Processing times, fees and procedures are set by USCIS and change often. We work to keep pages current, but always check the official source before you act.",
          "Charts and numbers marked Example are illustrations of how the site will show data. They are not real statistics or a prediction for your case.",
          "The receipt number check confirms the format and the issuing office. It does not show your official case status yet.",
        ],
      },
      {
        id: "lawyers",
        heading: "Lawyer listings",
        body: [
          "Listings in the lawyer directory are written by attorneys and may be considered attorney advertising. Past results do not guarantee a similar outcome. We check that attorneys are licensed but don't recommend any particular one.",
        ],
      },
      {
        id: "urgent",
        heading: "If you need help urgently",
        body: [
          `If you or a family member is detained or facing removal, contact an immigration attorney right away. The Department of Justice keeps a [list of free legal service providers](${EOIR_PRO_BONO}).`,
        ],
      },
    ],
  },

  /* ------------------------------------------------------------ advertising */
  advertising: {
    title: "Advertising and Lawyer Directory",
    description:
      "How TrackMyUSCIS makes money, how lawyers in the directory are license-checked and what lawyers pay to be listed, so you always know what is an ad.",
    summary: "How we make money, how lawyers are checked and what they pay to be listed.",
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "how-we-earn",
        heading: "How we make money",
        body: [
          PAID_PLANS_LIVE
            ? `Following a case on ${product} is free: saving your cases, seeing each status and reading everything on the site cost nothing. We earn money in two ways. People can buy an optional plan for a case, which adds email alerts, steps for a case that runs late and estimates from real cases; the prices are on the [pricing page](/pricing). Lawyers pay a flat yearly fee to be listed in our directory, which is free while the directory is launching. We never sell your personal information.`
            : `${product} is free for people following a case. We earn money from a flat yearly fee that lawyers pay to be listed in our directory, which is free while the directory is launching. Later we may offer optional paid features. We never sell your personal information.`,
          "Lawyers never pay for, review or change our guides, status explanations or processing-time information.",
        ],
      },
      {
        id: "sponsored",
        heading: "Paid listings",
        body: [
          `Lawyers pay to appear in the directory. After launch, every attorney and accredited representative listed pays the same flat fee of ${directoryFee}. While the directory is launching, listings are free.`,
          "The fee is for advertising. We are not paid per client, per lead or per referral, and we never share in a lawyer's fees.",
          "Paying doesn't change the order of results. Listings are ordered by how well they match your search, such as location and case type. If we ever sell a higher position, it will carry a clear Sponsored label.",
        ],
      },
      {
        id: "verification",
        heading: "How we check lawyers",
        body: [
          "Before a listing appears, we confirm the attorney is licensed and in good standing with at least one U.S. state bar. Immigration law is federal, so a lawyer licensed in any state can handle immigration cases anywhere in the country. Accredited representatives must appear on the Department of Justice roster.",
          "We re-check every listing at least once a year and remove listings that no longer qualify.",
          "Being listed or verified is not a recommendation. Choose a lawyer the way you would any professional: ask about fees in writing, check reviews and confirm their license yourself.",
        ],
      },
      {
        id: "attorney-advertising",
        heading: "Attorney advertising",
        body: [
          "Listing text comes from the attorneys themselves and may be considered attorney advertising under state bar rules. Past results do not guarantee a similar outcome.",
        ],
      },
      {
        id: "notarios",
        heading: "Only lawyers and accredited representatives can advise you",
        body: [
          `A "notario público", notary or immigration consultant is not allowed to give immigration legal advice in the United States. See [how to find legal help safely](${USCIS_FIND_LEGAL}) and our page on [avoiding immigration scams](/scams).`,
        ],
      },
      {
        id: "links",
        heading: "Links to other services",
        body: [
          "We link to helpful services, such as HealthCare.gov. We don't earn a commission from these links today. If a link ever earns us money, we'll say so next to it.",
        ],
      },
      {
        id: "reviews",
        heading: "Reviews",
        body: [
          "Signed-in members can rate a lawyer from 1 to 5 stars and write a short review. Each review shows the member's first name and last initial, whether they hired the lawyer or had a consultation, and the date. A lawyer's rating is the average of their published reviews; we don't show a rating until there is at least one.",
          "We check every review before it appears. We publish it, positive or negative, if it follows these rules:",
          [
            "It describes your own experience with this lawyer or their office.",
            "You don't work for the lawyer, aren't related to them and weren't paid or offered anything for it.",
            "It doesn't include receipt numbers, A-Numbers, case details that could identify someone, or anyone's contact details.",
            "It has no threats, hate, harassment or ads.",
          ],
          "We don't edit what reviewers write. Lawyers can't pay to add, change, hide or remove a review, and they may not review themselves or offer anything in exchange for a review. We can't confirm that every reviewer was a client, so read reviews as one person's experience.",
          `To report a review that breaks these rules, or to change or delete your own, email ${email.support}.`,
        ],
      },
      {
        id: "report",
        heading: "Report a listing",
        body: [`If a listing looks wrong or misleading, email ${email.support} and we'll review it.`],
      },
      {
        id: "for-lawyers",
        heading: "For lawyers",
        body: [
          "To join the directory, [apply here](/lawyers/join). We check your license before a listing appears.",
          "Listings must be accurate and follow the advertising rules of every bar you belong to. We may decline, edit or remove any listing that doesn't.",
          `After launch a listing is ${directoryFee}, sent as an invoice by email. We email you at least ${DIRECTORY.noticeDays} days before the first invoice, and you can leave the directory instead of paying. To change or remove a listing, email ${email.support}.`,
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- refunds */
  refunds: {
    title: "Refund Policy",
    description: PAID_PLANS_LIVE
      ? "TrackMyUSCIS refunds: a Case Pass or Family Pass is refunded in full within 14 days, Monthly can be cancelled any time, and billing errors are always refunded."
      : "Everything on TrackMyUSCIS is free today, so there is nothing to refund. What the rules will be if paid plans are added, and how to report a billing error.",
    summary: PAID_PLANS_LIVE
      ? `A pass is refunded in full if you ask within ${REFUND_DAYS} days. ${PLANS.monthly.name} can be cancelled at any time.`
      : `Everything on ${product} is free today, so there is nothing to refund.`,
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      ...(PAID_PLANS_LIVE
        ? [
            {
              id: "free",
              heading: "What is free",
              body: [`Tracking your cases and everything you can read on ${product} is free. No card is needed for a free account.`],
            },
            {
              id: "passes",
              heading: `${PLANS.pass.name} and ${PLANS.family.name}`,
              body: [
                `Email ${email.support} within ${REFUND_DAYS} days of paying and we refund the full amount, whatever the reason. Email alerts for the cases on that pass then stop.`,
                `After ${REFUND_DAYS} days a pass is not refunded, including when USCIS decides the case sooner than you expected.`,
              ],
            },
            {
              id: "monthly",
              heading: PLANS.monthly.name,
              body: [
                "Cancel at any time from the case page. Cancelling stops future charges, and alerts keep running until the end of the month you already paid for.",
                `We don't refund part of a month. If you were charged after USCIS had already decided your case, email ${email.support} and we refund that charge.`,
              ],
            },
            {
              id: "changing",
              heading: "Changing a plan",
              body: [
                `Upgrading a ${PLANS.pass.name} to a ${PLANS.family.name} costs the difference between the two prices. That payment is refunded in full if you ask within ${REFUND_DAYS} days; the added cases then stop and your ${PLANS.pass.name} carries on as before.`,
                `When you switch a case from ${PLANS.monthly.name} to a pass, the ${PLANS.monthly.name} plan stops the day you pay and the month already paid is not refunded. The pass itself is refunded in full if you ask within ${REFUND_DAYS} days.`,
              ],
            },
          ]
        : [
            {
              id: "today",
              heading: "Today",
              body: [`We don't charge for anything. No card is ever needed to use ${product}.`],
            },
            {
              id: "paid-plans",
              heading: "If we add paid plans",
              body: [
                "Before you pay, we will show the price, how often you will be billed, how to cancel and the refund terms. The full terms will be published on this page before any paid plan launches.",
                "You'll be able to cancel at any time. Cancelling stops future charges.",
              ],
            },
          ]),
      {
        id: "errors",
        heading: "Billing errors",
        body: [`We will always refund a charge made in error or without your permission. Email ${email.support}.`],
      },
    ],
  },

  /* --------------------------------------------------------------- security */
  security: {
    title: "Security",
    description:
      "How TrackMyUSCIS protects the service and your information, how to spot someone impersonating us and how to report a security vulnerability.",
    summary: "How we protect the Service and how to report a security problem.",
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "how-we-protect",
        heading: "How we protect your information",
        body: [
          [
            "Every page is served over an encrypted HTTPS connection.",
            "The receipt number check runs in your browser, so the number never reaches our servers.",
            "We ask for an A-Number or Social Security number only in the form fill, because the official form asks for them. The Social Security number goes into your downloaded form and is never saved. Documents you choose to upload and form answers you save stay locked with your own passcode, and documents open through links that expire after 5 minutes.",
            "Passwords will be stored only as secure hashes, never as plain text.",
            "Only the people who need access to personal information to run the Service have it.",
            "We keep our software and its dependencies up to date.",
          ],
        ],
      },
      {
        id: "phishing",
        heading: "Watch out for impersonation",
        body: [
          `We will never ask for your USCIS online account password, ask you to pay a USCIS fee through us, or ask for payment in gift cards. Real emails from us come only from @${domain} addresses. If you get a suspicious message using our name, forward it to ${email.security}.`,
        ],
      },
      {
        id: "report",
        heading: "Report a vulnerability",
        body: [
          `Email ${email.security} with a description of the problem and the steps to reproduce it. We will acknowledge your report within 3 business days and keep you updated while we fix it.`,
          "Please:",
          [
            "only test against your own account and data",
            "don't access, change or delete other people's information",
            "don't run denial-of-service, spam or social-engineering tests",
            "give us a reasonable time to fix the issue, normally 90 days, before you disclose it publicly",
          ],
          "We won't take legal action against good-faith research that follows these rules.",
        ],
      },
    ],
  },

  /* ---------------------------------------------------------- accessibility */
  accessibility: {
    title: "Accessibility",
    description:
      "TrackMyUSCIS aims to meet WCAG 2.2 AA so everyone can use it on any device or assistive technology. Known limitations and how to report a problem.",
    summary: `We want everyone to be able to use ${product}, whatever device or assistive technology they use.`,
    updated: LEGAL_UPDATED,
    policy: true,
    sections: [
      {
        id: "standard",
        heading: "Our standard",
        body: [`We design and test the site to meet the [Web Content Accessibility Guidelines (WCAG) 2.2](${WCAG}) at level AA.`],
      },
      {
        id: "what-we-do",
        heading: "What that means in practice",
        body: [
          [
            "Every page works with a keyboard and shows a clear focus outline.",
            "Every form field has a visible label, and errors are explained next to the field.",
            "Text meets contrast requirements, and the site works when zoomed to 200% or on a 320-pixel-wide screen.",
            "Buttons and links are large enough to tap: at least 44 by 44 pixels.",
            "Photos have text descriptions, and charts have a written summary.",
            "Animation is turned off if you ask your device to reduce motion.",
          ],
        ],
      },
      {
        id: "limitations",
        heading: "Known limitations",
        body: [
          "The extra detail shown when you hover over a chart bar isn't available to keyboard users. The chart's written summary covers the same information.",
          "Sites we link to, such as uscis.gov, are run by others and may not meet the same standard.",
        ],
      },
      {
        id: "feedback",
        heading: "Tell us about a problem",
        body: [
          `If something is hard to use, email ${email.support} with "Accessibility" in the subject. Tell us the page and what happened. We'll reply within 5 business days and can give you the information in another format.`,
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ scams */
  scams: {
    title: "Avoid immigration scams",
    seoTitle: "How to Avoid Immigration Scams: Rules and Warning Signs",
    description:
      "Five rules to avoid immigration scams, the warning signs to watch for, how to find real legal help and where to report a scam to USCIS and the FTC.",
    summary: "Scammers target people waiting on USCIS. These simple rules keep you and your case safe.",
    policy: false,
    sections: [
      {
        id: "rules",
        heading: "Five rules to remember",
        body: [
          [
            `USCIS forms are free. Download them only from [uscis.gov/forms](${USCIS_FORMS}).`,
            "USCIS never asks for payment by phone, email, gift card, wire transfer or a payment app.",
            "Real USCIS emails come from addresses ending in uscis.gov or dhs.gov.",
            "Only a licensed attorney or a DOJ-accredited representative can give immigration legal advice. Notarios, notaries and consultants cannot.",
            "No one can pay to make USCIS decide your case faster, except through official premium processing on eligible forms.",
          ],
        ],
      },
      {
        id: "warning-signs",
        heading: "Warning signs",
        body: [
          [
            "Someone guarantees approval or a faster decision.",
            "Someone asks you to sign a blank form or one with false information.",
            "Someone keeps your original documents or won't give you copies of what they filed.",
            "Someone threatens deportation unless you pay right away.",
          ],
          `USCIS keeps a list of [common scams](${USCIS_COMMON_SCAMS}).`,
        ],
      },
      {
        id: "find-help",
        heading: "Find real legal help",
        body: [
          `Check a lawyer's license on their state bar's website, or find a recognized organization on the [Department of Justice roster](${DOJ_ROSTER}). For free or low-cost help, see the [DOJ list of pro bono providers](${EOIR_PRO_BONO}) and USCIS guidance on [finding legal services](${USCIS_FIND_LEGAL}).`,
        ],
      },
      {
        id: "report",
        heading: "Report a scam",
        body: [
          [
            `To USCIS: use the [USCIS tip form](${USCIS_TIP_FORM}).`,
            `To the Federal Trade Commission: [reportfraud.ftc.gov](${FTC_REPORT}).`,
            `If someone is using the ${product} name: email ${email.security}.`,
          ],
          `More from USCIS: [Avoid scams](${USCIS_AVOID_SCAMS}).`,
        ],
      },
    ],
  },
};

/** Policies in the order they appear on /legal and in the footer. */
export const POLICY_ORDER = [
  "terms",
  "privacy",
  "cookies",
  "privacy-choices",
  "disclaimer",
  "advertising",
  "refunds",
  "security",
  "accessibility",
] as const;
