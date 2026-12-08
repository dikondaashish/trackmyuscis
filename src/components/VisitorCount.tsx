"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { captureVisitSource } from "@/lib/visit-source";

// Note where this visit came from while the first page is still the one in the address bar.
// Memory only; saved if the person creates an account in this visit (see visit-source.ts).
captureVisitSource();

/** Account, case and lawyer-application IDs in a path. */
const ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/**
 * What a counted page view may carry. The Cookie Policy (section 2) and the Privacy Policy describe
 * exactly this, so change them together:
 * - nothing at all from a browser that sends Global Privacy Control, or from /admin;
 * - the page's path with any ID replaced, so a case can't be told apart from another;
 * - no query string (sign-in links and unsubscribe links carry tokens there), except campaign tags.
 */
export function countedPageView(event: BeforeSendEvent, optedOut: boolean): BeforeSendEvent | null {
  if (optedOut) return null;
  const url = new URL(event.url);
  if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return null;
  const tags = new URLSearchParams();
  for (const [key, value] of url.searchParams) if (key.startsWith("utm_")) tags.set(key, value);
  url.pathname = url.pathname.replace(ID, "id");
  url.search = tags.toString();
  url.hash = "";
  return { ...event, url: url.toString() };
}

/** Cookieless page-view counting (Vercel Web Analytics). Sends nothing outside a Vercel deployment. */
export function VisitorCount() {
  return (
    <Analytics
      beforeSend={(event) =>
        countedPageView(event, (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true)
      }
    />
  );
}
