/**
 * Site identity and contact details. Every legal page, the footer and the contact page
 * read from here, so a change is made once.
 *
 * Keep the company low-profile: lead with TrackMyUSCIS everywhere. `legalName` appears only
 * where the law needs the operator named (Terms §1 and Privacy §1), never in UI, schema,
 * metadata, share images or llms.txt.
 */
export const COMPANY = {
  legalName: "Zyene, Inc.",
  incorporation: "Delaware",
  location: "San Francisco, California",
  product: "TrackMyUSCIS",
  domain: "trackmyuscis.com",
  siteUrl: "https://trackmyuscis.com",
  /** Month the site went live, for the Organization schema. */
  founded: "2026-11",
  /**
   * TrackMyUSCIS's own public profiles (LinkedIn page, X account, Crunchbase…). They become the
   * Organization schema's `sameAs`, which helps Google and AI assistants recognise the brand.
   * Only add a profile that exists and is run by us; never a share link.
   */
  profiles: [] as readonly string[],
  email: {
    support: "support@trackmyuscis.com",
    privacy: "privacy@trackmyuscis.com",
    legal: "legal@trackmyuscis.com",
    security: "security@trackmyuscis.com",
  },
} as const;

/** Date shown as "Last updated" on every legal document. Change it whenever a policy changes. */
export const LEGAL_UPDATED = "December 18, 2026";

export const COPYRIGHT = `© 2026 ${COMPANY.product}`;
