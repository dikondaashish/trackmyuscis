/**
 * Blog posts are typed data rendered by one template (src/app/(site)/blog/[slug]/page.tsx),
 * so adding a post means adding one file in src/lib/blog/posts and listing it in index.ts.
 *
 * Inline syntax in any text: [link text](/path or https://…).
 */
import type { StaticImageData } from "next/image";
import type { AuthorId } from "./authors";

export type BlogTopic = "Visa Bulletin" | "Students & OPT" | "Green card" | "Employment-based" | "Citizenship" | "Case status";

export type Block =
  /** A paragraph. */
  | string
  /** A bullet list. */
  | string[]
  /** Numbered steps with a short title each. */
  | { kind: "steps"; items: { title: string; text: string }[] }
  /** A data table. The first column is the row label. */
  | { kind: "table"; caption: string; head: string[]; rows: string[][]; note?: string; /** Short cells only: fits a phone without sideways scrolling. */ compact?: boolean }
  /** A highlighted note: info (blue), warning (amber) or tip (teal). */
  | { kind: "callout"; tone: "info" | "warning" | "tip"; title: string; text: string };

export type BlogSection = {
  /** Anchor id, used by the contents list. */
  id: string;
  heading: string;
  blocks: Block[];
};

export type BlogPost = {
  slug: string;
  /** The h1. */
  title: string;
  /** Search title when it should differ from the h1 (under ~60 characters). */
  seoTitle?: string;
  /** Search and social description, 140–160 characters. */
  description: string;
  topic: BlogTopic;
  /**
   * Only on the post for one month's Visa Bulletin. `out` is the day this post got that month's
   * dates: setting it is what sends the email to the Visa Bulletin list (src/lib/bulletin), so
   * leave it off while the post still says the bulletin isn't published.
   */
  bulletin?: { month: string; out?: string };
  /** ISO dates (YYYY-MM-DD). */
  published: string;
  /** Byline, from authors.ts. */
  author: AuthorId;
  updated: string;
  cover: { src: StaticImageData; alt: string; ogSlug?: string };
  /** The direct answer, two or three sentences. Shown first; AI assistants quote it. */
  answer: string;
  takeaways: string[];
  sections: BlogSection[];
  faq: { q: string; a: string }[];
  sources: { label: string; href: string }[];
  /**
   * The form a reader of this post is about to file, when our form fill does it: shows a short
   * "fill it in here" box after the post. Only for posts about filing (not waiting on a case).
   */
  fill?: "i-765" | "i-983";
  /** Other pages on this site worth reading next (forms, answers, tools). */
  links: { href: string; label: string }[];
};
