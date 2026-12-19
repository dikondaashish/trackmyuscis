type ShareSource = "facebook" | "linkedin" | "x" | "whatsapp" | "email" | "copy" | "native";

/** Only public canonical pages. A shared tracker link never includes the sender's case or query. */
export function shareUrl(url: string, source: ShareSource) {
  const page = new URL(url);
  if (page.origin !== "https://trackmyuscis.com" || !/^\/(?:blog\/[a-z0-9-]+|lawyers\/[a-z0-9-]+)?$/.test(page.pathname)) {
    return "https://trackmyuscis.com/";
  }
  const tags = new URLSearchParams({ utm_source: source, utm_medium: "share", utm_campaign: "site_share" });
  return page.origin + page.pathname + "?" + tags.toString();
}
