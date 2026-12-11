/**
 * Facts read 2026-12-11 (pages fetched and read that day):
 * - USCIS "Filing Locations and Online Filing Options Updates": December 1, 2026 entries for I-130, I-131, I-360,
 *   I-485, I-539, I-765, I-824, I-864 and I-907, each with the 30-day grace period (postmarked on or before
 *   January 4, 2027, sent to any prior filing location); December 7, 2026 entry adding I-765 categories online;
 *   the page's warning that mail to the wrong location may be rejected and returned, and that RFE responses go
 *   where the notice says.
 * - USCIS "Lockbox Filing Locations Chart for Certain Family-Based Forms" (updated 12/01/2026), read in full: the
 *   state split between the Dallas, Phoenix and Chicago lockboxes and their USPS and courier addresses, exactly as
 *   in the table below.
 * - USCIS Form I-131 page (updated 12/01/2026) and its alert of November 19, 2026: only the 04/22/26 edition from
 *   December 21, 2026; prior editions submitted or postmarked from that date rejected.
 * - USCIS I-485, I-130 and I-765 pages: the December 1 alerts; I-485 online filing for certain applicants; I-130
 *   can be filed online.
 * Not listed here: the non-family addresses (employment-based I-485, OPT and other I-765 categories, I-539, I-907).
 * When we read them on 2026-12-11, several of those address pages were dated before December 1 and some didn't
 * match the newer chart, so the post sends readers to the form's own page instead of copying a possibly old address.
 * Demand (Keyword Planner, US, monthly): "uscis filing address" and "where to mail i-485" 100–1K each.
 */
import cover from "@/assets/blog/uscis-new-filing-addresses-december-2026.jpg";
import type { BlogPost } from "../types";

const FAMILY_CHART = "https://www.uscis.gov/forms/all-forms/uscis-lockbox-filing-locations-chart-for-certain-family-based-forms";
const UPDATES = "https://www.uscis.gov/forms/us-citizenship-and-immigration-services-filing-locations-and-online-filing-options-updates";

export const uscisNewFilingAddressesDecember2026: BlogPost = {
  slug: "uscis-new-filing-addresses-december-2026",
  title: "New USCIS mailing addresses from December 1, 2026: where to send the I-130, I-485, I-765 and I-131",
  seoTitle: "New USCIS Filing Addresses (December 2026)",
  description:
    "USCIS changed where to mail nine forms on December 1, 2026. Old addresses work only if postmarked by January 4, 2027. The family-based lockbox by state.",
  topic: "Green card",
  published: "2026-12-11",
  author: "charlie",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "A woman hands a thick envelope to a clerk at a post office counter, with a map of the United States on the wall marked with three pins",
  },
  answer:
    "On December 1, 2026, USCIS changed the mailing address for nine forms: I-130, I-131, I-360, I-485, I-539, I-765, I-824, I-864 and I-907. Packages sent to an old address are still accepted if they're postmarked on or before January 4, 2027. After that, USCIS may reject and return them. Family-based forms now go to one of three lockboxes, Dallas, Phoenix or Chicago, depending on the state you live in.",
  takeaways: [
    "**Nine forms moved on December 1, 2026**: I-130, I-131, I-360, I-485, I-539, I-765, I-824, I-864 and I-907.",
    "**Grace period**: old addresses are accepted only for packages postmarked **on or before January 4, 2027**.",
    "Family-based filings go to **Dallas, Phoenix or Chicago** by state (table below).",
    "**Form I-131** has a second deadline: from **December 21, 2026**, only the 04/22/26 edition is accepted.",
    "Filing online avoids the address question altogether for forms that allow it.",
  ],
  sections: [
    {
      id: "what-changed",
      heading: "What changed on December 1",
      blocks: [
        "USCIS posted a filing location change for each of these forms on December 1, 2026. Online filing isn't affected.",
        {
          kind: "table",
          caption: "Forms with a new mailing address from December 1, 2026",
          head: ["Form", "What it is"],
          rows: [
            ["I-130", "Petition for Alien Relative"],
            ["I-131", "Travel documents, advance parole, reentry permit"],
            ["I-360", "Amerasian, widow(er) or special immigrant petition"],
            ["I-485", "Green card application (adjustment of status)"],
            ["I-539", "Extend or change nonimmigrant status"],
            ["I-765", "Work permit (EAD)"],
            ["I-824", "Action on an approved application or petition"],
            ["I-864", "Affidavit of support"],
            ["I-907", "Premium processing"],
          ],
          note: "Source: USCIS, Filing Locations and Online Filing Options Updates, entries dated December 1, 2026.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The grace period ends January 4, 2027",
          text: "USCIS says it will accept forms postmarked on or before January 4, 2027 that are sent to any prior filing location. After that, a package sent to the wrong place may be rejected as improperly filed and returned for you to refile, which costs time and, for some cases, a deadline.",
        },
      ],
    },
    {
      id: "family-chart",
      heading: "Family-based forms: which lockbox for your state",
      blocks: [
        "For family-based I-130, I-131, I-360, I-485, I-765, I-824 and I-864 filings that USCIS sends to its family-based chart, the address depends only on where you live. This covers, for example, a marriage-based I-485 filed with an I-130, and a work permit or advance parole filed with a family-based green card case.",
        {
          kind: "table",
          caption: "USCIS family-based lockboxes from December 1, 2026",
          head: ["If you live in", "Mail by USPS to", "FedEx, UPS or DHL to"],
          rows: [
            [
              "Georgia, Mississippi, Texas, Virginia, West Virginia",
              "USCIS, Attn: AOS, P.O. Box 650288, Dallas, TX 75265-0288",
              "USCIS, Attn: AOS (Box 650288), 2501 S. State Hwy. 121 Business, Suite 400, Lewisville, TX 75067-8003",
            ],
            [
              "Alabama, Alaska, Arizona, Arkansas, Colorado, Hawaii, Idaho, Kansas, Kentucky, Louisiana, Montana, Nebraska, Nevada, New Mexico, New York, North Dakota, Oklahoma, Oregon, South Dakota, Tennessee, Utah, Washington, Wyoming",
              "USCIS, Attn: AOS, P.O. Box 20500, Phoenix, AZ 85036-0500",
              "USCIS, Attn: AOS (Box 20500), 2108 E. Elliot Rd., Tempe, AZ 85284-1806",
            ],
            [
              "California, Connecticut, Delaware, District of Columbia, Florida, Illinois, Indiana, Iowa, Maine, Maryland, Massachusetts, Michigan, Minnesota, Missouri, New Hampshire, New Jersey, North Carolina, Ohio, Pennsylvania, Rhode Island, South Carolina, Vermont, Wisconsin, Puerto Rico, Guam, U.S. Virgin Islands, American Samoa, CNMI, Marshall Islands, Micronesia, Palau, Armed Forces addresses",
              "USCIS, Attn: AOS, P.O. Box 805887, Chicago, IL 60680",
              "USCIS, Attn: AOS (Box 805887), 131 S. Dearborn St., 3rd Floor, Chicago, IL 60603-5517",
            ],
          ],
          note: "Source: [USCIS Lockbox Filing Locations Chart for Certain Family-Based Forms](https://www.uscis.gov/forms/all-forms/uscis-lockbox-filing-locations-chart-for-certain-family-based-forms), updated December 1, 2026. Which categories use this chart is listed on each form's Direct Filing Addresses page.",
        },
        "A standalone I-130 (filed without an I-485) and other categories have their own rules on the I-130's Direct Filing Addresses page.",
      ],
    },
    {
      id: "other-forms",
      heading: "Employment-based, OPT and other filings",
      blocks: [
        "Employment-based green cards, OPT and H-4 work permits, I-539 extensions and I-907 premium processing requests use different addresses that depend on the category and sometimes the receipt number of a related case. When we checked on December 11, 2026, some of those address pages were dated before December 1 and didn't all match the newer chart, so we're not copying them here.",
        {
          kind: "steps",
          items: [
            { title: "Open your form's page on uscis.gov", text: "Go to the Where to File section and the Direct Filing Addresses page it links to." },
            { title: "Find your category", text: "Match your reason for filing, such as the eligibility category on an I-765, and the state you live in." },
            { title: "Check the date", text: "Look for Last Reviewed/Updated at the bottom. A page dated December 1, 2026 or later reflects the change." },
            { title: "Check again the day you mail it", text: "USCIS can change addresses with little notice. If two USCIS pages disagree, file online if your form allows it, or call the USCIS Contact Center at 800-375-5283." },
          ],
        },
      ],
    },
    {
      id: "i131-edition",
      heading: "Form I-131: new edition required from December 21",
      blocks: [
        "Separately from the address change, USCIS published a new edition of Form I-131 on November 19, 2026. From December 21, 2026 it accepts only the 04/22/26 edition, and rejects older editions submitted or postmarked on or after that date. Until December 20 it still accepts the 01/20/25 edition. The edition date is at the bottom of each page of the form; every page you send must be from the same edition.",
        "Thinking of travelling on advance parole? Read [the advance parole decision](/blog/advance-parole-travel-delcarmen-lara) first.",
      ],
    },
    {
      id: "online",
      heading: "Filing online instead",
      blocks: [
        "Online filing has no mailing address and gives you a receipt notice in your USCIS online account right away. USCIS lets you file the I-130 online, added more I-765 categories online on December 7, 2026, and offers online I-485 filing for certain applicants. USCIS also gives a fee discount for some forms filed online. See [USCIS online account and access codes](/blog/uscis-online-account-access-code).",
      ],
    },
    {
      id: "after",
      heading: "After you mail it",
      blocks: [
        "Use a trackable service, keep a copy of everything, and watch for the I-797C receipt notice. If USCIS later sends a request for evidence, answer at the address on that notice, not the lockbox you mailed to. When the receipt arrives, [save the receipt number with us](/sign-up) and we check the case every day and explain each status in plain English. See [Form I-797 notices](/blog/form-i-797-notice).",
        "Moving soon? USCIS also has a new address-reporting policy from January 8, 2027. See [the 10-day change of address rule](/blog/uscis-change-of-address-10-day-rule).",
      ],
    },
  ],
  faq: [
    {
      q: "Did the USCIS mailing address change in December 2026?",
      a: "Yes. On December 1, 2026, USCIS changed the filing location for Forms I-130, I-131, I-360, I-485, I-539, I-765, I-824, I-864 and I-907.",
    },
    {
      q: "What if I mail my form to the old USCIS address?",
      a: "USCIS accepts packages sent to any prior filing location if they're postmarked on or before January 4, 2027. After that it may reject the form as improperly filed and return it.",
    },
    {
      q: "Where do I mail a marriage-based I-485 and I-130 now?",
      a: "To the family-based lockbox for your state: Dallas for Georgia, Mississippi, Texas, Virginia and West Virginia; Phoenix for many western and southern states plus New York; Chicago for most eastern and midwestern states, California and Florida. The table on this page lists every state and address.",
    },
    {
      q: "Is the old Form I-131 still accepted?",
      a: "Only until December 20, 2026. From December 21, 2026, USCIS accepts only the 04/22/26 edition and rejects older editions.",
    },
    {
      q: "Does the address change affect online filing?",
      a: "No. Forms filed in a USCIS online account aren't mailed, so the change doesn't affect them.",
    },
  ],
  sources: [
    { label: "USCIS: Filing locations and online filing options updates", href: UPDATES },
    { label: "USCIS: Lockbox filing locations chart for certain family-based forms", href: FAMILY_CHART },
    { label: "USCIS: Form I-131", href: "https://www.uscis.gov/i-131" },
    { label: "USCIS: Form I-485", href: "https://www.uscis.gov/i-485" },
    { label: "USCIS: Form I-130", href: "https://www.uscis.gov/i-130" },
    { label: "USCIS: Form I-765", href: "https://www.uscis.gov/i-765" },
  ],
  links: [
    { href: "/blog/i-485-status-check", label: "I-485 status: how to check it" },
    { href: "/blog/marriage-green-card", label: "Marriage green card" },
    { href: "/blog/ead-status-check", label: "EAD status check" },
    { href: "/blog/form-i-797-notice", label: "Form I-797 notices" },
    { href: "/uscis-fee-calculator", label: "USCIS fee calculator" },
  ],
};
