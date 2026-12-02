/**
 * Which blog posts are a month's Visa Bulletin, and which one is the newest that is out.
 * A post counts as out once its `bulletin.out` date is set and has arrived (see types.ts).
 */
import { BLOG_POSTS, type BlogPost } from "@/lib/blog";

export type BulletinPost = BlogPost & { bulletin: NonNullable<BlogPost["bulletin"]> };

const isBulletin = (p: BlogPost): p is BulletinPost => p.bulletin !== undefined;

/** Today's date in U.S. Eastern time, the clock the State Department publishes on. */
export function easternToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** The newest Visa Bulletin post whose dates are out, or null before the first one. */
export function newestBulletinOut(today = easternToday(), posts: BlogPost[] = BLOG_POSTS): BulletinPost | null {
  const out = posts.filter(isBulletin).filter((p) => p.bulletin.out !== undefined && p.bulletin.out <= today);
  return out.reduce<BulletinPost | null>((best, p) => (best === null || p.bulletin.out! > best.bulletin.out! ? p : best), null);
}

/** Text as it reads in an email: [link text](/path) becomes the link text. */
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
