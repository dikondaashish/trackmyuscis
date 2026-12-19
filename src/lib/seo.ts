/**
 * Search and AI-assistant metadata in one place: page metadata (title, description,
 * canonical, Open Graph, Twitter) and schema.org JSON-LD builders.
 */
import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { PAID_PLANS_LIVE, PLANS, type PlanId } from "@/lib/billing/plans";

export const SITE_NAME = COMPANY.product;
export const SITE_URL = COMPANY.siteUrl;
/** Date the site content was last reviewed. Sitemap lastmod and Article dateModified use it. */
export const CONTENT_UPDATED = "2026-12-01";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path === "/" ? "" : path}`);

type PageMetaInput = {
  /** Title before " | TrackMyUSCIS". Lead with the words people search for. */
  title: string;
  /** 120–160 characters, plain words, says what the page gives you. Longer text is cut in search results. */
  description: string;
  path: string;
  type?: "website" | "article";
  /** Use for pages that should not appear in search (sign-in). */
  noindex?: boolean;
  /** true on the homepage: the title is used as-is, without the site-name suffix. */
  absoluteTitle?: boolean;
};

/** Google cuts titles at about 60 characters, so the site name is added only when it fits. */
const TITLE_MAX = 60;

export function pageMetadata({ title, description, path, type = "website", noindex, absoluteTitle }: PageMetaInput): Metadata {
  const withName = `${title} | ${SITE_NAME}`;
  const fullTitle = absoluteTitle || withName.length > TITLE_MAX ? title : withName;
  return {
    title: { absolute: fullTitle },
    description,
    // The blog feed on every page, so feed readers and AI crawlers find new posts from anywhere.
    alternates: { canonical: path, types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `${SITE_NAME} blog` }] } },
    openGraph: { title: fullTitle, description, url: path, siteName: SITE_NAME, type, locale: "en_US" },
    twitter: { card: "summary_large_image", title: fullTitle, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/* ------------------------------------------------------------ JSON-LD */

/** The one sentence that says what the product is. About, llms.txt and the schema all use it, so search engines and AI assistants read the same thing everywhere. */
export const SITE_SUMMARY =
  "TrackMyUSCIS is an independent USCIS case tracker: save a receipt number in a free account to see the case's status, checked with USCIS about once a day, and when a decision is likely, estimated from USCIS's processing times and real decided cases.";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

/** Other ways people write the name, so search engines and AI assistants tie them to one brand. */
const ALTERNATE_NAMES = ["Track My USCIS", "TrackMyUSCIS.com"];

export const organizationSchema = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: ALTERNATE_NAMES,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: abs("/brand/logo-app.png"), width: 1024, height: 1024 },
  image: abs("/brand/logo-app.png"),
  email: COMPANY.email.support,
  slogan: "Track your case. Know when to expect a decision.",
  description: `${SITE_SUMMARY} Not affiliated with USCIS or the U.S. government.`,
  foundingDate: COMPANY.founded,
  areaServed: { "@type": "Country", name: "United States" },
  knowsAbout: [
    "USCIS case status",
    "USCIS receipt numbers",
    "USCIS processing times",
    "Visa Bulletin priority dates",
    "Green card applications",
    "U.S. citizenship and naturalization",
    "F-1 OPT and STEM OPT",
    "H-1B visas",
    "USCIS forms and fees",
  ],
  ...(COMPANY.profiles.length ? { sameAs: [...COMPANY.profiles] } : {}),
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: COMPANY.email.support, availableLanguage: "English" },
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": SITE_ID,
  name: SITE_NAME,
  alternateName: ALTERNATE_NAMES,
  url: SITE_URL,
  inLanguage: "en-US",
  publisher: { "@id": ORG_ID },
};

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

export function webPageSchema({
  name,
  description,
  path,
  type = "WebPage",
  speakable,
  dateModified,
}: {
  name: string;
  description: string;
  path: string;
  type?: string;
  /** ISO date the page content was last checked. */
  dateModified?: string;
  /** CSS selectors of the parts a voice assistant should read aloud. */
  speakable?: string[];
}) {
  return {
    "@type": type,
    "@id": `${abs(path)}#webpage`,
    url: abs(path),
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": SITE_ID },
    publisher: { "@id": ORG_ID },
    ...(dateModified ? { dateModified } : {}),
    ...(speakable ? { speakable: { "@type": "SpeakableSpecification", cssSelector: speakable } } : {}),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function itemListSchema(name: string, items: { name: string; path: string }[]) {
  return {
    "@type": "ItemList",
    name,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.path) })),
  };
}

/** "2026-11-20" → "November 20, 2026", fixed to UTC so server and browser agree. */
export const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function articleSchema({
  headline,
  description,
  path,
  image,
  published,
  modified,
}: {
  headline: string;
  description: string;
  path: string;
  image?: string;
  /** Real first-published and last-changed days (YYYY-MM-DD), never the site-wide review date. */
  published: string;
  modified: string;
}) {
  return {
    "@type": "Article",
    headline,
    description,
    url: abs(path),
    mainEntityOfPage: abs(path),
    ...(image ? { image: abs(image) } : {}),
    datePublished: published,
    dateModified: modified,
    inLanguage: "en-US",
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

const planOffer = (id: PlanId) => ({
  "@type": "Offer",
  name: PLANS[id].name,
  price: (PLANS[id].cents / 100).toFixed(2),
  priceCurrency: "USD",
  url: abs("/pricing"),
});

/** A free tool that runs on the site after sign-in, such as the Form I-765 form fill. */
export function toolAppSchema({ name, path, description, features }: { name: string; path: string; description: string; features: string[] }) {
  return {
    "@type": "WebApplication",
    name,
    url: abs(path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    browserRequirements: "Requires a modern web browser",
    description,
    featureList: features,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", url: abs(path) },
    publisher: { "@id": ORG_ID },
  };
}

export const webApplicationSchema = {
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  browserRequirements: "Requires a modern web browser",
  description: `${SITE_SUMMARY} Plain-English status meanings and official processing times for every office are free to read.`,
  featureList: [
    "USCIS case status for each saved receipt number, checked about once a day",
    "Status history with plain-English meanings",
    "USCIS's estimate of when a case like yours is usually decided",
    "A check of whether a case is past USCIS's normal processing time",
    "Form I-765 filled in from plain questions, for OPT, STEM OPT, a pending green card (c)(9) and H-4 spouses (c)(26)",
    ...(PAID_PLANS_LIVE
      ? [
          "Decision-date estimates and charts from real decided cases, for kinds of case with enough data",
          "Email alerts when a case status changes",
          "Steps for a case that is past USCIS's normal processing time",
        ]
      : []),
  ],
  offers: [
    { "@type": "Offer", name: "Free account", price: "0", priceCurrency: "USD", url: abs("/pricing") },
    ...(PAID_PLANS_LIVE ? (["pass", "monthly", "family"] as PlanId[]).map(planOffer) : []),
  ],
  publisher: { "@id": ORG_ID },
};

export function definedTermSetSchema(name: string, path: string, terms: { name: string; description: string }[]) {
  return {
    "@type": "DefinedTermSet",
    name,
    url: abs(path),
    hasDefinedTerm: terms.map((t) => ({ "@type": "DefinedTerm", name: t.name, description: t.description, inDefinedTermSet: abs(path) })),
  };
}

/** A blog post: real published and modified dates, the cover image, the byline as author and the site as publisher. */
export function blogPostingSchema({
  headline,
  description,
  path,
  image,
  published,
  modified,
  section,
  author,
  wordCount,
}: {
  headline: string;
  description: string;
  path: string;
  image: string;
  published: string;
  modified: string;
  section: string;
  /** The byline's name; the site stays the publisher. */
  author: string;
  wordCount?: number;
}) {
  return {
    "@type": "BlogPosting",
    "@id": `${abs(path)}#article`,
    headline,
    description,
    url: abs(path),
    mainEntityOfPage: { "@id": `${abs(path)}#webpage` },
    image: abs(image),
    datePublished: published,
    dateModified: modified,
    articleSection: section,
    ...(wordCount ? { wordCount } : {}),
    inLanguage: "en-US",
    isPartOf: { "@id": `${SITE_URL}/blog#blog` },
    author: author === COMPANY.product ? { "@id": ORG_ID } : { "@type": "Person", name: author },
    publisher: { "@id": ORG_ID },
  };
}
