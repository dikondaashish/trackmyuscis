/**
 * Facts read 2026-12-11 from the Federal Register full text (federalregister.gov raw text):
 * - Proclamation 10949, signed June 4, 2025, 90 FR 24497 (June 10, 2025), effective 12:01 a.m. EDT June 9, 2025:
 *   12 full, 7 partial; exceptions in Sec. 4(b), including IR-1/CR-1, IR-2/CR-2, IR-5 with clear and convincing
 *   evidence, adoptions and Afghan SIVs; Sec. 6(c) no visa revoked.
 * - Proclamation 10998, "Restricting and Limiting the Entry of Foreign Nationals To Protect the Security of the
 *   United States", signed December 16, 2025, 90 FR 59717 (December 19, 2025), effective 12:01 a.m. EST January 1,
 *   2026. Sec. 2 continues 12 full (Afghanistan, Burma, Chad, Republic of the Congo, Equatorial Guinea, Eritrea,
 *   Haiti, Iran, Libya, Somalia, Sudan, Yemen); Sec. 3 continues 4 partial (Burundi, Cuba, Togo, Venezuela); Sec. 4
 *   adds full: Burkina Faso, Laos, Mali, Niger, Sierra Leone, South Sudan, Syria, plus PA-issued or endorsed travel
 *   documents; Sec. 5 adds partial (immigrants and B-1, B-2, B-1/B-2, F, M, J; other nonimmigrant visa validity
 *   reduced): Angola, Antigua and Barbuda, Benin, Cote d'Ivoire, Dominica, Gabon, The Gambia, Malawi, Mauritania,
 *   Nigeria, Senegal, Tanzania, Tonga, Turkmenistan (only immigrants: the B/F/M/J suspension is lifted), Zambia,
 *   Zimbabwe. Sec. 6(a) scope (outside the U.S. and no valid visa on the effective date); 6(b) six exceptions; 6(c)
 *   supersedes 10949's exceptions; 6(d)-(f) case-by-case by the AG, Secretary of State and Secretary of Homeland
 *   Security; preamble: family immigrant visas "no longer be a broad categorical exception"; Sec. 7(a) report every
 *   180 days; Sec. 8(c) no visa revoked; 8(d) not applied to people granted asylum or admitted refugees.
 * - No later proclamation amending 10998 found in the Federal Register on 2026-12-11.
 * travel.state.gov returned 403 to automated reads, so nothing from the State Department's pages is quoted.
 * USCIS processing holds for nationals of these countries are in uscis-case-stuck.ts, not here.
 * Demand (Keyword Planner, US, monthly): "travel ban countries" and "travel ban list" 1K–10K each.
 */
import cover from "@/assets/blog/travel-ban-countries-list-2026.jpg";
import type { BlogPost } from "../types";

const P10998 =
  "https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states";

export const travelBanCountriesList2026: BlogPost = {
  slug: "travel-ban-countries-list-2026",
  title: "Travel ban countries list: the 39 countries with U.S. entry restrictions and who is exempt",
  seoTitle: "Travel Ban Countries List 2026: Full and Partial",
  description:
    "The current U.S. travel ban list: 19 countries fully barred and 20 partly, since January 1, 2026. Which visas each covers, who is exempt and what happens to existing visas.",
  topic: "Case status",
  published: "2026-12-11",
  author: "surya",
  updated: "2026-12-11",
  cover: {
    src: cover,
    alt: "Two travelers holding passports and a folder look worried at an airport check-in counter, with a departure board and a parked plane behind them",
  },
  answer:
    "Since January 1, 2026, Proclamation 10998 fully suspends entry for nationals of 19 countries, including Afghanistan, Iran, Haiti, Syria and Burkina Faso, and for people on Palestinian Authority travel documents. It partly suspends entry for nationals of 20 more, including Nigeria, Cuba and Venezuela, which mainly blocks immigrant visas and visitor, student and exchange visas. It applies to people outside the U.S. without a valid visa on the effective date, and green card holders are exempt.",
  takeaways: [
    "**19 countries are fully restricted**: no immigrant or nonimmigrant visas, apart from the exceptions.",
    "**20 countries are partly restricted**: immigrant visas and B, F, M and J visas are blocked, and other visas get shorter validity. Turkmenistan is only blocked for immigrant visas.",
    "**Green card holders, dual nationals travelling on another country's passport, diplomats and some athletes are exempt.**",
    "The 2026 proclamation dropped the old exception for spouses, children and parents of U.S. citizens, and for adoptions.",
    "Visas issued before the effective date aren't revoked. There is no end date; it's reviewed every 180 days.",
  ],
  sections: [
    {
      id: "full-list",
      heading: "Countries with a full entry ban",
      blocks: [
        "Entry as an immigrant or nonimmigrant is suspended for nationals of these countries, apart from the exceptions below.",
        {
          kind: "table",
          caption: "Full suspension, Proclamation 10998",
          head: ["Country", "Restricted since"],
          rows: [
            ["Afghanistan", "June 9, 2025"],
            ["Burma (Myanmar)", "June 9, 2025"],
            ["Chad", "June 9, 2025"],
            ["Republic of the Congo", "June 9, 2025"],
            ["Equatorial Guinea", "June 9, 2025"],
            ["Eritrea", "June 9, 2025"],
            ["Haiti", "June 9, 2025"],
            ["Iran", "June 9, 2025"],
            ["Libya", "June 9, 2025"],
            ["Somalia", "June 9, 2025"],
            ["Sudan", "June 9, 2025"],
            ["Yemen", "June 9, 2025"],
            ["Burkina Faso", "January 1, 2026"],
            ["Laos", "January 1, 2026 (partial before that)"],
            ["Mali", "January 1, 2026"],
            ["Niger", "January 1, 2026"],
            ["Sierra Leone", "January 1, 2026 (partial before that)"],
            ["South Sudan", "January 1, 2026"],
            ["Syria", "January 1, 2026"],
          ],
          note: "Source: Proclamation 10949 (June 4, 2025) and Proclamation 10998 (December 16, 2025). The 2026 proclamation also fully suspends entry for anyone travelling on a travel document issued or endorsed by the Palestinian Authority.",
        },
      ],
    },
    {
      id: "partial-list",
      heading: "Countries with a partial entry ban",
      blocks: [
        "For these countries, entry as an immigrant and on B-1, B-2, B-1/B-2 (visitor), F and M (student) and J (exchange) visas is suspended. Consular officers are told to shorten the validity of other nonimmigrant visas, such as H-1B or L-1, as far as the law allows, but those visas aren't banned.",
        {
          kind: "table",
          caption: "Partial suspension, Proclamation 10998",
          head: ["Country", "Restricted since"],
          rows: [
            ["Burundi", "June 9, 2025"],
            ["Cuba", "June 9, 2025"],
            ["Togo", "June 9, 2025"],
            ["Venezuela", "June 9, 2025"],
            ["Angola", "January 1, 2026"],
            ["Antigua and Barbuda", "January 1, 2026"],
            ["Benin", "January 1, 2026"],
            ["Côte d'Ivoire", "January 1, 2026"],
            ["Dominica", "January 1, 2026"],
            ["Gabon", "January 1, 2026"],
            ["The Gambia", "January 1, 2026"],
            ["Malawi", "January 1, 2026"],
            ["Mauritania", "January 1, 2026"],
            ["Nigeria", "January 1, 2026"],
            ["Senegal", "January 1, 2026"],
            ["Tanzania", "January 1, 2026"],
            ["Tonga", "January 1, 2026"],
            ["Turkmenistan", "Immigrant visas only since January 1, 2026"],
            ["Zambia", "January 1, 2026"],
            ["Zimbabwe", "January 1, 2026"],
          ],
          note: "Source: Proclamation 10998, Sections 3 and 5. Turkmenistan was on the 2025 partial list; the 2026 proclamation lifted its B, F, M and J suspension and kept the immigrant visa suspension.",
        },
      ],
    },
    {
      id: "who-it-applies-to",
      heading: "Who it applies to",
      blocks: [
        "The restrictions only cover nationals of these countries who were **outside the United States** on the effective date and **didn't have a valid visa** on that date. The proclamation says no visa issued before the effective date will be revoked because of it, and it doesn't apply to people already granted asylum or admitted as refugees.",
        "It's a limit on entering the country, aimed at visa applicants and travellers abroad. If you're from one of these countries and already in the U.S., the risk is mostly about travel: leaving and coming back may mean applying for a new visa that the ban blocks. Some USCIS cases for nationals of these countries were also put on hold under separate memos; see [why a USCIS case gets stuck](/blog/uscis-case-stuck).",
      ],
    },
    {
      id: "exceptions",
      heading: "Who is exempt",
      blocks: [
        "Proclamation 10998 lists six exceptions that apply to every country on both lists:",
        [
          "Lawful permanent residents (green card holders).",
          "Dual nationals travelling on a passport from a country that isn't on the list.",
          "Diplomats and staff of international organizations and NATO travelling on A-1, A-2, C-2, C-3, G-1 to G-4 or NATO-1 to NATO-6 visas.",
          "Athletes, coaches, necessary support staff and their immediate relatives travelling for the World Cup, the Olympics or another major sporting event the Secretary of State names.",
          "Special immigrant visas for U.S. government employees.",
          "Immigrant visas for ethnic and religious minorities facing persecution in Iran.",
        ],
        "Beyond these, the Attorney General, the Secretary of State or the Secretary of Homeland Security can make case-by-case exceptions when travel serves a U.S. national interest, for example a witness in a criminal case.",
        {
          kind: "callout",
          tone: "warning",
          title: "Family visas are no longer a blanket exception",
          text: "The 2025 proclamation exempted immigrant visas for spouses, children and parents of U.S. citizens (with clear evidence of the relationship), adoptions and Afghan special immigrant visas. The 2026 proclamation replaced that list with the six exceptions above, and says immigrant visas for family members of people in the U.S. will no longer be a broad categorical exception. A family case can still ask for a case-by-case exception.",
        },
      ],
    },
    {
      id: "how-long",
      heading: "How long it lasts",
      blocks: [
        "Neither proclamation has an end date. Every 180 days the Secretary of State has to report to the President on whether each country's restrictions should continue, end or change, and keep working with each country on the screening and information-sharing steps the U.S. wants. Countries can be added or removed by a new proclamation. We'll update this page when that happens.",
      ],
    },
    {
      id: "what-to-do",
      heading: "If you or a relative is from a listed country",
      blocks: [
        [
          "**Green card holders** are exempt, so the ban itself doesn't stop you travelling. Carry your green card and a valid passport.",
          "**On a visa in the U.S.**: think hard before travelling abroad. Your current visa stays valid, but if it expires while you're away, a new one may be blocked.",
          "**Sponsoring a relative abroad**: USCIS can still approve the petition, but the visa abroad may be refused under the ban unless an exception applies. Ask an [immigration lawyer](/lawyers) about a national interest exception.",
          "**Dual nationals**: travel on the passport of the country that isn't listed.",
        ],
        "If you have a USCIS case pending, [save the receipt number with us](/sign-up) and we check it every day and explain each status in plain English.",
      ],
    },
  ],
  faq: [
    {
      q: "Which countries are on the U.S. travel ban list in 2026?",
      a: "Full ban: Afghanistan, Burma, Chad, Republic of the Congo, Equatorial Guinea, Eritrea, Haiti, Iran, Libya, Somalia, Sudan, Yemen, Burkina Faso, Laos, Mali, Niger, Sierra Leone, South Sudan and Syria. Partial ban: Burundi, Cuba, Togo, Venezuela, Angola, Antigua and Barbuda, Benin, Côte d'Ivoire, Dominica, Gabon, The Gambia, Malawi, Mauritania, Nigeria, Senegal, Tanzania, Tonga, Turkmenistan, Zambia and Zimbabwe.",
    },
    {
      q: "Does the travel ban apply to green card holders?",
      a: "No. Lawful permanent residents are exempt from both proclamations.",
    },
    {
      q: "Does the travel ban cancel visas I already have?",
      a: "No. The proclamation says no visa issued before its effective date will be revoked because of it. It applies to people outside the U.S. without a valid visa on the effective date.",
    },
    {
      q: "Can a U.S. citizen still bring a spouse from a travel ban country?",
      a: "USCIS can approve the I-130, but the immigrant visa may be refused. Since January 1, 2026, immediate relative visas are no longer a categorical exception, so the case needs a case-by-case national interest exception.",
    },
    {
      q: "Is Nigeria on the travel ban list?",
      a: "Yes, on the partial list since January 1, 2026. Nigerian nationals can't get immigrant visas or B, F, M or J visas, unless an exception applies. Other visas, such as H-1B, aren't banned but may be issued for a shorter time.",
    },
  ],
  sources: [
    { label: "Federal Register: Proclamation 10998, Restricting and Limiting the Entry of Foreign Nationals (90 FR 59717, December 19, 2025)", href: P10998 },
    {
      label: "Federal Register: Proclamation 10949, Restricting the Entry of Foreign Nationals (90 FR 24497, June 10, 2025)",
      href: "https://www.federalregister.gov/documents/2025/06/10/2025-10669/restricting-the-entry-of-foreign-nationals-to-protect-the-united-states-from-foreign-terrorists-and-other-national",
    },
  ],
  links: [
    { href: "/blog/uscis-case-stuck", label: "Why a USCIS case gets stuck" },
    { href: "/blog/nvc-case-status", label: "NVC case status" },
    { href: "/blog/i-130-case-status", label: "I-130 case status" },
    { href: "/blog/travel-on-opt-2026", label: "Travelling on OPT" },
    { href: "/lawyers", label: "Find an immigration lawyer" },
  ],
};
