/**
 * Where a new account came from: the site that linked to the visit, its campaign tags and the
 * first page opened. Kept in the page's memory only (no cookie, no storage), so it covers the
 * visit in which the person signs up and is gone when the tab closes. Saved once, when the
 * account is created (`save_signup_source` in the database). The Privacy Policy (section 2)
 * describes exactly these fields, so change them together.
 */
export type VisitSource = {
  /** Host name of the linking site ("google.com"), or "direct" when there was none. */
  referrer: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  /** The first page opened, with any ID replaced and nothing after a "?". */
  landing_path: string;
};

const OWN_HOSTS = ["trackmyuscis.com", "localhost", "127.0.0.1"];
/** Coming back from these is part of signing in or paying, not where the visit started. */
const NOT_A_SOURCE = ["accounts.google.com", "checkout.stripe.com", "billing.stripe.com"];
const IDS = [/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, /[0-9a-f]{16,}/gi];

/**
 * The source of a visit that started with `href`, linked from `referrer` (document.referrer).
 * Null when it can't be told: the visit started on our own site (a new tab, a reload), on the
 * way back from Google sign-in or checkout, or on a page that isn't worth recording.
 */
export function readVisitSource(href: string, referrer: string): VisitSource | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const path = url.pathname;
  if (path.startsWith("/admin") || path.startsWith("/auth/") || path.startsWith("/api/")) return null;

  let from = "direct";
  if (referrer) {
    let host: string;
    try {
      host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      return null;
    }
    if (!host) return null;
    if (host === url.hostname.replace(/^www\./, "") || OWN_HOSTS.some((own) => host === own || host.endsWith(`.${own}`))) return null;
    if (NOT_A_SOURCE.includes(host)) return null;
    from = host.slice(0, 200);
  }

  const source: VisitSource = { referrer: from, landing_path: IDS.reduce((p, id) => p.replace(id, "id"), path).slice(0, 300) };
  for (const key of ["utm_source", "utm_medium", "utm_campaign"] as const) {
    const value = url.searchParams.get(key)?.trim().slice(0, 100);
    if (value) source[key] = value;
  }
  return source;
}

let captured: VisitSource | null | undefined;

/**
 * Read once, on the first page of the visit (the root layout calls this as the site loads).
 * Nothing at all from a browser that sends Global Privacy Control.
 */
export function captureVisitSource() {
  if (captured !== undefined || typeof window === "undefined") return;
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  captured = gpc ? null : readVisitSource(window.location.href, document.referrer);
}

/** This visit's source, for the sign-up form and Google sign-in. */
export function visitSource(): VisitSource | null {
  captureVisitSource();
  return captured ?? null;
}
