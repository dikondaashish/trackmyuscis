import processingTimesArt from "@/assets/nav/processing-times.jpg";
import { BLOG_POSTS } from "@/lib/blog";
import { FORMS } from "@/lib/content";
import { PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { TRACK_CASE_HREF, type NavEntry } from "@/lib/site";

/**
 * The header links and menus. Sign in and Sign up (or Dashboard) sit beside them; Case Alerts, Avoid
 * Scams, Help, About, Contact and the policies live in the footer. Built on the server so the form list
 * comes from content.ts without shipping the whole file to the browser.
 */
export const HEADER_NAV: NavEntry[] = [
  { kind: "link", label: "Home", href: "/" },
  { kind: "link", label: "Find a Lawyer", href: "/lawyers" },
  {
    kind: "menu",
    label: "Track",
    items: [
      { href: TRACK_CASE_HREF, label: "Track Case", note: "Check your receipt number and follow it", icon: "track" },
      { href: "/status-explained", label: "Case Statuses", note: "What each USCIS status means", icon: "statuses" },
      { href: "/processing-times", label: "Processing Times", note: "How long your form usually takes", icon: "times" },
    ],
    featured: {
      label: `Updated ${longDate(PT_CHECKED)}`,
      title: "See how long USCIS is taking for your form",
      href: "/processing-times",
      cta: "Check times",
      image: {
        src: processingTimesArt,
        alt: "A woman at her desk checks her laptop beside a wall calendar, a clock and a stack of forms",
      },
    },
  },
  {
    kind: "menu",
    label: "Forms",
    columns: 2,
    items: FORMS.map((f) => ({ href: `/forms/${f.slug}`, label: f.form, note: f.label })),
    footer: { href: "/forms", label: "All USCIS forms" },
  },
  {
    kind: "menu",
    label: "Resources",
    items: [
      { href: "/answers", label: "Answers", note: "Quick answers to USCIS questions", icon: "answers" },
      { href: "/guides", label: "Guides", note: "Step-by-step explainers in plain English", icon: "guides" },
      { href: "/blog", label: "Blog", note: "Visa Bulletin, fees and USCIS updates", icon: "blog" },
      { href: "/visa-bulletin", label: "Visa Bulletin", note: "Check if your priority date is current", icon: "bulletin" },
      { href: "/citizenship-test", label: "Citizenship Test", note: "Practice the civics questions", icon: "civics" },
      { href: "/citizenship-date-calculator", label: "Citizenship Date", note: "The first day you can file Form N-400", icon: "filing" },
      { href: "/opt-date-calculator", label: "OPT Dates", note: "When to apply for OPT and STEM OPT", icon: "opt" },
    ],
    featured: {
      label: "Latest from the blog",
      title: BLOG_POSTS[0].title,
      href: `/blog/${BLOG_POSTS[0].slug}`,
      cta: "Read post",
      image: BLOG_POSTS[0].cover,
    },
  },
  { kind: "link", label: "Pricing", href: "/pricing" },
];
