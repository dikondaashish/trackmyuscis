---
name: trackmyuscis-ui-system
description: TrackMyUSCIS UI/UX system — the type scale, font setup, spacing, sizes, layout, components, photographs, motion and accessibility rules every page must follow. Load before building or changing any page, component, form or style in TrackMyUSCIS, together with trackmyuscis-brand (colors and logo).
---

# TrackMyUSCIS UI system — "simple first"

The main goal of this product is **the simplest possible UI and UX**. Users are anxious people checking an immigration case; clarity beats density every time. Benchmarks: **GOV.UK** (one thing per page, plain words), **Stripe** and **Linear** (restraint, precise type), **Apple** (generous space, 44pt targets), **Google search** (one input up front).

Colors and the logo come from the `trackmyuscis-brand` skill. Everything about size, type, spacing and behaviour comes from here. Other design skills (ui-ux-pro-max, design-taste-frontend, frontend-design) may inform layout ideas but never override these tokens.

## 1. Principles (in order)

1. **One job per screen.** Each page or section has one main action. If a second action competes, demote it to a text link.
2. **Remove before you style.** Prefer deleting an element over adding a border, badge, icon or colour to it.
3. **Plain words.** Headings name the thing ("Processing times"), buttons are a verb + object ("Check time", "Find lawyers"). No slogans, all-caps labels, eyebrows or exclamation marks. Never "Learn more".
4. **One of each.** One primary button, one secondary button, one card style, one link style, one heading scale. Extend `src/lib/ui.ts`; never invent a one-off.
5. **Honest UI.** Never show fake data as real (example data is labelled "Example"), never promise features that aren't live, always cite the official USCIS source (as a quiet citation, see §6a).

## 2. Font

- **Inter** variable via `next/font/google` in `src/app/layout.tsx` with `axes: ["opsz"]`. Optical sizing is on (`font-optical-sizing: auto`), so text ≥ 32px renders in Inter's tighter *Display* cut automatically — the same approach as Linear and Vercel.
- Weights: **400** text, **500** nav/meta emphasis, **600** headings, titles, labels and buttons. Never 700+ (too loud) or < 400.
- `antialiased`, `text-rendering: optimizeLegibility`. Headings `text-wrap: balance`; paragraphs `text-wrap: pretty` (global in `globals.css`).
- Numbers that line up (receipt numbers, dates, steps): add `tabular-nums`.

## 3. Type scale — nine roles, nothing else

Defined once in `src/app/globals.css` (`@theme inline`). Tailwind's default sizes are **removed** (`--text-*: initial`), so `text-sm`, `text-lg`, `text-[15px]` etc. no longer exist. Each role carries its own line-height, tracking (Inter dynamic metrics) and weight — don't add `leading-*` or `tracking-*` on top.

| Class | Size | Line height | Tracking | Weight | Use for |
|---|---|---|---|---|---|
| `text-display` | 32 → 40px (fluid) | 1.2 | -0.022em | 600 | Homepage hero h1 only (two lines, second line blue) |
| `text-h1` | 30 → 36px (fluid) | 1.15 | -0.022em | 600 | Page titles (`PageIntro`) |
| `text-h2` | 24 → 28px (fluid) | 1.2 | -0.021em | 600 | Section headings |
| `text-h3` | 20px | 1.3 | -0.019em | 600 | Sub-section headings, prices, big form codes |
| `text-title` | 18px | 1.4 | -0.014em | 600 | Card titles, list items, FAQ questions, result headings |
| `text-lead` | 17px | 1.6 | -0.014em | 400 | Line under a heading, long-form reading (guides) |
| `text-body` | 16px | 1.5 | -0.011em | 400 | Default text, buttons, **all inputs** (≥16px stops iOS zoom) |
| `text-small` | 14px | 1.43 | -0.006em | 400 | Helper text, nav links, meta, footer links |
| `text-caption` | 12px | 1.33 | 0 | 400 | Badges, pills and the footer disclaimer only — the floor; nothing smaller |

Rules:
- One `h1` per page. Heading levels go in order (h1 → h2 → h3).
- Reading width: paragraphs `max-w-2xl` (~65 characters); hero lines `max-w-xl`.
- Text colour: `text-midnight` for headings and primary text, `text-slate` for secondary. Never grey on grey; never `text-slate` below 14px on a tinted ground.
- Prefer the shared constants: `display`, `h1`, `h2`, `lead` from `src/lib/ui.ts`.

## 4. Spacing (4px base, 8px rhythm)

| Where | Value | Class |
|---|---|---|
| Section padding (top & bottom) | 64px phone, 80px ≥640px | `section` (`py-16 sm:py-20`) |
| Section h2 → its line | 12px | `mt-3` |
| Section intro → content | 40px | `mt-10` |
| Sub-section h3 → content | 32px | `mt-8` |
| Between sub-sections on a page | 48px | `mt-12` |
| Grid gap between cards | 16px (12px on dense phone grids) | `gap-4` / `gap-3` |
| Card padding | 20px phone, 24px ≥640px | `p-5 sm:p-6` |
| Label → field | 8px | `mt-2` |
| Between form fields | 16px | `gap-4` |

Separate sections with a background change (`bg-white` ↔ `bg-cloud`, one `bg-midnight` band) — never with rules or shadows between sections.

## 5. Sizes

- **Container:** `container` = `max-w-7xl` (1280px) with equal gutters 20px phone / 32px ≥640px, so content is 1216px wide on desktop. Header, footer and every section use it so left and right edges line up. **Text-only pages are centred instead:** `docContainer` (`max-w-5xl`, 960px content: 224px contents list + 64px gap + 672px article) for policy pages, `readContainer` (`max-w-3xl`, 704px) for every one-column text page: `/legal`, `/answers` and each answer, `/help`, `/guides` and each guide, `/status-explained`, About, Contact, Case alerts, Sign in. Don't add an inner `max-w-*` inside it. A `PageIntro` photo still spans the full `container` (a wide banner under the centred title). Pass the same one to `<PageIntro width={…}>` so the title lines up with the content and the space left and right is equal; never leave text hugging the left of a 1216px container.
- **Touch targets:** every link, button, summary and control outside running text is **≥ 44px tall** (`min-h-11`). Primary/secondary buttons and inputs are **44px** with 14px button text (`min-h-11` / `h-11`); the hero receipt field and button and the big search fields are **48px** (`h-12`). Keep ≥ 8px between targets. This is the public site; the signed-in app is denser (next point).
- **Signed-in app (dashboard, case pages, Settings) is compact, like Linear or Stripe's dashboard.** Use the `app*` constants in `src/lib/ui.ts` only: `appBtnPrimary` / `appBtnSecondary` / `appBtnDanger` (36px desktop, 40px phone, 14px text), `appIconBtn` (32px), `appField` + `appFieldLabel` (36/40px, 16px text on phones so iOS doesn't zoom), `appCard` / `appPanel` (12px radius, 16–20px padding), `appTitle` (18px page title), `appSectionTitle` (14px semibold panel title), `appLink`, `<SelectField compact>`. Sidebar 240px with 36px nav rows; icons 14–16px; table rows ~48px. Never use the marketing `btnPrimary`, `field`, `card`, `text-h*` inside `(app)`.
- **Radius:** 8px controls (`rounded-lg`), 12px cards, panels and icon tiles (`rounded-xl`), full for pills/badges.
- **Icons:** lucide-react only (no emoji). 16px inline with text (`size-4`), 20px in icon tiles (`size-5`) inside a 44px `bg-ice` tile. Decorative icons get `aria-hidden`.
- **Header:** 64px at every width, sticky, white (`HeaderShell`): no border at the top of the page, a hairline border and light blur once the page scrolls. From 1024px it is a three-column grid (`1fr auto 1fr`) so the menus sit exactly in the middle of the page. Logo 28px tall below 390px, 32px from 390px (so logo, button and menu fit a 360px phone). Six header entries from `HEADER_NAV` (`src/lib/nav.ts`, types in `site.ts`), in this order: "Home" and "Find a Lawyer" (plain links), "Track", "Forms" and "Resources" (dropdown menus), "Pricing" (plain link). Case Alerts, Avoid Scams, Help Center, About, Contact and the policies are in the footer only. The "Track" menu starts with Track Case (the homepage receipt check). Each menu item is a label plus one short line of what the page is for, with a 40px `bg-ice` icon tile (icons named in `nav.ts`, mapped in `NavIcons.tsx`); Track and Resources also show a featured card on the right with a 16:9 image: the processing-times update date with `src/assets/nav/processing-times.jpg` (Gemini, brand palette, edges trimmed 0.5%), and the newest blog post with its own cover. The Forms menu lists every form in two columns, no icons, with "All USCIS forms" at the bottom. Nav triggers are 14px medium slate, hover `bg-cloud`. Menus open on click or keyboard and on mouse hover, close on Escape (focus returns to the button), an outside click or a page change; the menu holding the current page is shown in midnight and only the best-matching link is highlighted (`bestMatch`). The phone menu shows the same groups as tap-to-open sections. Search is `QuickSearch`: a 44px icon from 640px that becomes a "Search ⌘K" pill from 1280px; it (and ⌘K / Ctrl K anywhere) opens a quick-search dialog over the same index as `/search` (loaded once from `/search-index.json`, matching in `search-match.ts`, nothing typed leaves the browser). On phones search is the "Search the site" row at the top of the menu. The magnifier means search only; no header button carries an icon except Dashboard. The phone menu button is 44px. A "Skip to main content" link is the first focusable element on every page. Accounts are live (Supabase, project `zuzfgggfhojaklawefql`): `SiteAccount.tsx` checks the session in the browser (pages stay static). Signed out: two buttons after search, "Sign in" (white, bordered, from 1024px) and "Sign up" (blue, every width, `px-3` on phones); both stay hidden until the session check finishes so nothing flips. On phones the menu ends with the same two buttons side by side. Signed in: the blue button becomes "Dashboard" (grid icon from 640px), followed on desktop by a 40px avatar (initials, or the Google photo) that opens a menu with name, email, Settings, Help & Support and Sign out (Your Privacy Choices stays in the footer); on phones the same name, email and links sit at the bottom of the menu instead of the avatar. Account pages (`/sign-in`, `/sign-up`, `/forgot-password`, `/auth/reset-password`) live in the `src/app/(auth)` route group, whose layout has no site header or footer: a midnight brand panel on the left from 1024px (logo, one heading, three static points, the disclaimer; no carousel) and the form column on cloud on the right with a "Back to site" link and a Terms/Privacy/Help line. Each page puts its form in `AuthShell` (24px h1, one line with the link to the other account page, white card). Every account page fits one screen with no scrolling down to 1280×720 and 375×812: keep forms short (names side by side, password rules on the label row), and on desktop the small print sits in the panel. Every other page lives in `src/app/(site)`, whose layout adds the skip link, header and footer (404s from the catch-all render there too). The signed-in app lives in `src/app/(app)` with no site header or footer: a 256px white sidebar from 1024px (logo, Cases, Settings, a Guides group linking to site pages, the account with a sign-out button at the bottom) and a 64px top bar with a menu on smaller screens; pages sit on cloud in `appPage` with `text-h3` titles. `/dashboard` lists cases in one table card (columns stack into rows on phones) with an "Add case" dialog (`components/app/Dialog.tsx`, native `<dialog>`; mark the first field `data-autofocus`); `/dashboard/cases/[id]` shows status, the form's typical steps, receipt-number facts and "Check status on USCIS" (copies the receipt number, opens USCIS in a new tab); `/dashboard/settings` has name, sign-in method, sign out and how to delete the account. Never show a case status we don't have: unchecked cases say "Not checked yet" until automatic checks are live. Session reads go through `getAccount()` (`src/lib/account.ts`) inside `<Suspense>`; `src/proxy.ts` guards `/dashboard`. One label per action everywhere: "Track Case".
- **Footer:** midnight, `py-16`, five equal columns ≥768px (logo + one line, then the four `FOOTER_GROUPS`; gap 32px, 48px ≥1024px), two columns on phones. Headings 14px/600 white, links 14px `text-ice/80` in 32px rows on desktop (44px on phones). Then `mt-12 pt-8 border-t` and the bottom row: "© 2026 TrackMyUSCIS" (14px `text-ice/70`) left, the independence disclaimer right-aligned as quiet fine print (12px `text-caption leading-5 text-ice/60`, no icon, max-w-2xl).

## 6. Components (`src/lib/ui.ts` and `src/components/`)

- `btnPrimary` (blue, white text) — one per view. `btnSecondary` (white, border) for the rest. `textLink` for inline "See all …" links (underline draws in on hover).
- `card` / `cardLink` — the only card. Linked cards lift 2px and tint the border on hover.
- **White panels on the tinted page.** Page bodies sit on `bg-cloud`; content never floats on it as bare text. Lists of links, facts or steps go in `rows` (one white panel, `divide-y`, each row inset with `rowPad`; linked rows use `rowLink` + `rowArrow` and tint on hover). Use `<LinkRows items=… />` for any list of page links (`compact` for short lists inside a longer page). Reading content (answers, guides, policies, About, Contact) goes in `panel` (`sm:p-10` for articles). Section headings (`text-h3`) stay outside the panel, 20–24px above it. No rules-only lists (`border-y`) anymore.
- `field`, `fieldLabel`, `SelectField` — every field has a visible label above it; placeholder is only an example ("e.g. Houston, TX").
- `SectionIntro` (h2 + one line), `PageIntro` (back link, h1, lead) — start every section/page with these.
- `ExternalLink` — official sites open in a new tab with an arrow-up-right icon and screen-reader "(opens in a new tab)".
- `StatusBadge` tones: info = blue on ice, success = teal on teal/10, warning = amber on amber/10, error = red on red/10.
- `StatusFinder` (Case Statuses): a search field that hides non-matching statuses; every status stays in the HTML and has its own anchor id. Long pages with a side column (policies, form pages) get a sticky "On this page" list on desktop; add `jump-target` to anything linked by anchor so it is tinted on arrival. Add `no-print` to controls that make no sense on paper.
- Site search (`/search`, `SiteSearch`, index in `src/lib/search.ts`): one field over statuses, answers, forms, guides and help, built from the content files so new entries are searchable automatically. Matching runs in the browser; the query is never put in the URL or sent anywhere (people paste receipt numbers). The page is `noindex` and not in the sitemap.
- Search forms use `next/form` and `@container` queries so they stack in narrow cards and sit in one row in wide ones.

## 6a. Tool pages are not articles, and visitors stay here

Forms, case statuses and processing times are the product, so each has its own structure. Only answers, guides, blog posts and policies read as articles (`PageIntro` + one column).

- **Start with `ToolHero`** (`components/ui/ToolHero.tsx`): title on the left, the page's own answer on the right (`aside`), key facts as `<Stats>` tiles underneath. Long pages add `<SectionTabs>` (sticky section bar with scroll-spy) instead of a side "On this page" list; section headings use `jump-target scroll-mt-36 text-h2`.
- **Form page** = form profile: stat tiles (fee, time, steps, edition), "Who files it" on ice, notes as a two-column card grid, fee tiles, `<DocumentChecklist>` (ticks saved in the browser only), `<Journey>` (each step links to its status page), a time card, `<Questions>`.
- **Processing-time pages** = data pages: the big number and range bar in the hero, `<TimeCheck>` first (pick category and office, add the received date, see whether the case is past USCIS's case inquiry date; worked out in the browser), then `OfficeTimes` tables with `share` bars. The office page shows where the office sits between the shortest and longest.
- **Status page** = the short answer beside an "In a typical case" rail of the five statuses around it, then one icon card per section.
- **Indexes are catalogs**: card grids with real facts on each card (fee and time on forms, range bar on times, tone and order on statuses), never a plain list of links.
- **Keep the visitor on the site.** No button or primary action may lead to uscis.gov or any other site. Every tool page carries `<TrackCard>` (the receipt check) in its side column or at the end. A valid receipt number leads to "Track this case": the number is kept in `sessionStorage` (`lib/pending-receipt.ts`, never in a URL) and the dashboard opens "Add a case" with it filled in. When a step can only be done at USCIS, link our own answer page that explains it.
- **Official sources are citations**: `<SourceNote>` at the end of the page (small underlined text under "Checked against"), never `ExternalLink` buttons. `OfficialSources` stays only in blog posts and the dashboard.

## 6b. Company and legal pages

- **Low-profile company.** Lead with TrackMyUSCIS everywhere. The operating company's legal name appears only where the law needs it: Terms §1 and Privacy §1 (via `legalName` in `src/lib/company.ts`). Never put it in the header, footer, About, Contact, legal hub, page intros, metadata, JSON-LD, share images or llms.txt. Copyright line is "© 2026 TrackMyUSCIS". Emails, site URL, "Last updated" date and the copyright line live in `src/lib/company.ts` only; never hard-code them in a page.
- Policies and long-form trust pages live in `src/lib/legal.ts` (`LEGAL_DOCS`, `POLICY_ORDER`) and render through `<LegalDocument>` via the catch-all route: title + one-line summary + "Last updated", a sticky "On this page" list on desktop, short `text-title` sections at `max-w-2xl`, then "Other policies". `/legal` lists every policy.
- Lawyer directory (`/lawyers/join`, `src/lib/directory.ts`): lawyers and DOJ-accredited representatives apply with a form; applications are saved server-side in `lawyer_applications` (no public access) and nothing is listed until a person has checked the license. The fee, the launch-free switch and the notice period live in `DIRECTORY` only; the page, the Advertising policy, Terms §7 and llms.txt read them. The fee is a flat advertising fee: never write per-lead, per-client or fee-sharing pricing (bar rules on referral fees), and never say paying improves position. `/lawyers` shows rows whose status is `listed` (read by `listedLawyers()` in `src/lib/directory-listings.ts`, public columns only, cached for about a minute); `new`, `verified`, `rejected` and `withdrawn` stay hidden. Website links use `nofollow` while listings are free and `sponsored` once the fee starts. Each listed lawyer has a profile at `/lawyers/[slug]` (photo, rating, tags, contact first, then About, Details and Reviews); list cards stay short (photo, name, firm, rating, city, up to 4 tags) and link to it. Ratings come only from published `lawyer_reviews` (signed-in members, checked by hand before `status = 'published'`); never show a rating, review or count that isn't from that table.
- Inline links in copy use `[text](href)`; email addresses link automatically (`<RichText>`).
- Write policies in plain US English, describe only what is live today and label anything "when it launches". Any policy change: edit `legal.ts`, bump `LEGAL_UPDATED`.
- Never mention or link a sister product in this site.

## 6c. Search and AI assistants (most users arrive from Google and chatbots)

- Every page exports `pageMetadata({ title, description, path })` from `src/lib/seo.ts`: a keyword-led title ("USCIS Processing Times by Form and Office", under ~60 characters before " | TrackMyUSCIS"), a 140–160 character description, a canonical path, Open Graph and Twitter tags. Guides and text pages can set a `seoTitle` phrased the way people search.
- Every page renders `<JsonLd data={[…]} />` with schema builders from `seo.ts`: the root layout adds Organization + WebSite; pages add WebPage (or CollectionPage/AboutPage/ContactPage), BreadcrumbList, and FAQPage, Article, ItemList, DefinedTermSet or WebApplication where the content matches. Only mark up what is visible on the page.
- Every section has a share card from `ogImage()` (`src/lib/og.tsx`): logo, title, one line, and the page photo (crops in `src/assets/og/`) or the brand illustration. Catch-all pages use `/og/[page]`. Keep asset reads synchronous and path-scoped so images prerender.
- `robots.ts` names and allows search engines and AI crawlers; never block a public page there (use `noindex` instead, as on /sign-in). `sitemap.ts` uses fixed dates (`CONTENT_UPDATED`, `LEGAL_UPDATED`), never "now". `llms.txt` is generated from the same content; new pages should appear there too.
- Answer pages (`src/lib/answers.ts`, `/answers/[slug]`): one real question per page, answered in the first one or two sentences (the "Short answer" panel, marked speakable), then 2–4 short sections, official sources and three related questions. Check every fact against uscis.gov before publishing and bump `ANSWERS_UPDATED`. Adding an entry automatically adds the page, share card, sitemap and llms.txt lines.
- Case status pages (`src/lib/statuses.ts`, `/status-explained/[slug]`): one page per USCIS status with the short answer, what it means, what to do, what comes next, two questions and official sources. A status that a guide or answer already covers sets `covered` to that page instead of getting its own (no two pages for one search). Adding a status adds the page, share card, sitemap, search and llms.txt lines, and the dashboard shows its meaning.
- Form pages read `src/lib/form-facts.ts` for who files, the fee table, what to send and the edition. Fees come only from the USCIS Fee Schedule (G-1055), with its edition and the date read shown on the page.
- Processing times: a page per form (`/processing-times/[slug]`) and, for forms USCIS reports office by office, a page per field office (`/processing-times/[slug]/[office]`) with that office's time, case inquiry date and how it compares. All are built from the newest snapshot; see `docs/processing-times-refresh.md`.
- Internal links: form and processing-time pages list related blog posts through `postsForForm()` (`src/lib/related.ts`); a post is related when its `links` include that form's page. Blog "related posts" rotate (`relatedPosts`) so every post is linked from others.
- Admin area (`src/app/(admin)`, `/admin`): compact `app*` styles under a plain top bar; every page wraps its content in `<Suspense><AdminOnly>` (signed-out → sign in, not in `admins` → 404, no second step → authenticator screen) and every action in `src/app/(admin)/admin/actions.ts` calls `requireAdmin()`, writes `audit()` and calls `updateTag(LAWYERS_TAG)` when public pages change. Never link to `/admin` from public pages and never put an admin's email in the repo. How-to: `docs/admin.md`.
- The product is described in one place each: the one-sentence `SITE_SUMMARY` (`seo.ts`, used by the schema and llms.txt), `/alerts` (what is free and what a plan adds) and `/estimates` (how estimates are worked out, with the 30-case minimum). When the case page gains or loses something, update the FAQ, About, `/alerts`, `/estimates`, the homepage `ProductShots` and plan lists, the pricing lists and llms.txt together. Never promise an estimate "for every case": say "for kinds of case where we have enough real cases".
- Say only what is live about tracking: saved cases are checked about once a day and shown in the dashboard; email alerts are described as not on yet until SMTP is configured in production. When that changes, update the FAQ, About, `/alerts` and llms.txt lines together.
- New images: `node --env-file=.env.local scripts/generate-image.mjs "<prompt>" out.png [aspect]` (Gemini; key in `.env.local`, never committed). Generated art is on-palette with no text, flags or seals. Blog covers are the exception to "abstract only": they must show the post's subject (illustrated people, documents, calendars) and are made with `scripts/blog-cover.sh`, which also trims 0.5% off each edge and makes the share crop. Real people in page photos stay Unsplash photos.

## 7. Photographs

- **Source:** Unsplash, free Unsplash License only (never Unsplash+). Download through the official link `https://unsplash.com/photos/<id>/download?force=true&w=3840&q=78` (paid photos return 403). Originals are **3840px wide (4K)**, landscape, saved in `src/assets/photos/<slot>.jpg`.
- **Register every photo in `src/lib/photos.ts`** (static import + `alt` + `focus`), with its Unsplash id and photographer in a comment. Pages use `PHOTOS`, `FORM_PHOTOS`, `GUIDE_PHOTOS`, `TEXT_PAGE_PHOTOS`. Never put an `<img>` or a remote URL in a page.
- **Show photos only with `<Photo>`** (`src/components/ui/Photo.tsx`): rounded frame, fixed aspect ratio, `object-cover` with the photo's `focus`, blur-up placeholder, a correct `sizes`. `next.config.ts` serves AVIF then WebP at quality 75 with an extra 2560 step.
- **Where photos go:** at most one wide banner per content page via `PageIntro photo=` (4:3 phone → 16:9 tablet → 21:9 desktop); 16:10 covers on linked cards (`zoomOnHover`, 1.03); 4:3 thumbnails in lists. Homepage (redesigned 2026-12-03 to show the product, like Linear or Stripe): no photos; pictures of the signed-in app drawn in code (`src/components/home/ProductShots.tsx`, framed by `AppWindow`, every window labelled "Example", made-up values only, hidden from screen readers with a `description` in words). Ten sections: (1) centred hero, h1 + lead + `ReceiptForm` + three ticks, then `HeroDemo` below: a working demo case page that stays pinned while the page scrolls (a 260vh track, `sticky`) and scrolls its own page inside from the status to "When to expect a decision" (`DecisionBars`, hover a bar), recent decisions and "Real cases like yours" (`PaceChart`, `OutcomeRing`, both answer the mouse); its tabs jump like the real case page and the plan email slides in at the end. Reduced motion: no pinning, the window scrolls by itself; (2) four trust facts on white; (3) "How tracking a USCIS case works", three steps with small pictures (`HowItWorks`); (4) "Inside your account", alternating `Feature` rows (case list, decision estimate, real cases) and two cards (status email, late-case plan); (5) "Free to track. A plan from about 8¢ a day." `PlanCalculator`: a months slider (1–24, starts at 6) and every plan (Free, Case Pass, Monthly, Family Pass) with its cost per day of waiting from `PLANS`; the cheaper of Case Pass and Monthly for that many months is marked "Lowest cost for one case"; (6) "Free USCIS tools", eight `cardLift` cards (`ToolGrid`) whose small pictures use live data (processing-time ranges, Visa Bulletin dates, civics rules); (7) "Find your form" tiles; (8) top answers and the six newest posts side by side; (9) FAQ; (10) `TrackBand`. When the case page changes, change `ProductShots` with it. Never put a photo above a page's main action: tool and reference pages (processing times, lawyers, case statuses, forms) have no banner photo; About and guides may have one. Legal, sign-in, contact, pricing and help pages stay text-only.
- **What a photo must be:** the page's real subject (family → I-130, airport → I-131), sharp, natural light, calm and warm. **People should reflect immigrant communities** (South Asian, East Asian, Latino, Black/African, Middle Eastern, mixed families). No readable logos, brand names, signs or text; **no U.S. flags, seals, eagles, government buildings or passports with emblems** (implies government affiliation); no distressed people; no photo used twice.
- **Alt text** is written fresh: what is visible, 8–16 words, no names. **No captions** on or under photos. No photo credit line in the footer (the Unsplash License doesn't require one).
- Verify: check `currentSrc` picks a sensible width (about 2x the frame) and nothing loads an original JPEG.

## 8. Motion

Calm, quick and purposeful: things *arrive* (fade + 8–14px rise); nothing bounces, spins for show or auto-rotates. All classes live in `globals.css` and sit behind `prefers-reduced-motion: no-preference`, so reduced-motion users get a still page. Use these classes; don't write new keyframes in components.

| Class / piece | What it does | Where it's used |
|---|---|---|
| `.enter` (+ `.enter-delay`, `.enter-delay-2`) | 640ms rise on load | `PageIntro`, hero, auth heading, dashboard headers |
| `.page-in` | 280ms fade on every navigation | `(site)/template.tsx`, `(app)/template.tsx` |
| `.stagger` | children rise 50ms apart; set `--stagger-base` for the first delay | case rows, case panels, hero receipt tiles, auth points, menu items, guide cards |
| `reveal` (in `cardLink`, `panel`, `rows`) | rises in as it scrolls into view (CSS scroll-driven; shows instantly where unsupported) | every linked card, panel and row list |
| `.swap` | short re-entry when a result changes (re-key the element) | receipt check result, lawyer search result, copied message |
| `.pop` | scale-in for small confirmations | copy tick, timeline step numbers, result check icon |
| `.grow-x` / `.grow-y` | bars and connector lines fill in | usage meter, step connectors |
| `.skeleton` / `<Skeleton>` | shimmering placeholder shaped like the real content | every Suspense fallback and `loading.tsx` |
| `<LoadingBar>` | thin blue bar at the top while a route loads | `(app)` `loading.tsx` files |
| `<Spinner>` | spinning circle before a "Saving…" label | every busy button |
| `dialog.modal` | modal scales in, backdrop dims and blurs; eases out on close | `components/app/Dialog.tsx` |
| `.menu-in` | menu panel drops in when opened | both phone menus |
| `details.disclosure` | FAQ and menu sections open smoothly (height: auto) | `FaqList`, `MobileMenu` |
| `<InView>` + `mo-rise` `mo-fade` `mo-pop` `mo-grow-x` `mo-grow-y` `mo-type` `mo-draw` `mo-spin` (`delay(ms)` from `components/home/delay.ts`) | a homepage part plays once as it scrolls into view; hidden only after the script arms it, so no-JS, print and reduced motion show everything; `<CountUp>` counts a number up | every homepage section, demo window and feature picture |
| `<FlowLines>` | decorative "journey" lines that draw in, with a teal dot travelling them | auth panel (lower part), homepage hero (≥640px only); never behind body text |

Rules:
- Hover: cards lift 2px, arrows nudge 2px, links draw an underline, buttons darken; press scales buttons to 0.98. Tailwind v4 moves things with the `translate` and `scale` properties, so transitions must name those (`transition-[border-color,translate,scale]`), not `transform`.
- Durations: 200ms hover, 220–360ms UI feedback, 480–640ms arrivals. Never longer than ~1s for anything that blocks reading.
- No `loading.tsx` in `(site)`: those pages are prerendered, and a loading boundary makes missing pages stream as 200 instead of 404.
- No live-looking motion (pulsing "live" dots) on statuses we don't fetch automatically (honest UI).
- Print styles switch every animation off and show final states.

## 9. Accessibility checklist (WCAG 2.2 AA)

- Visible focus ring on everything (`focusRing`: 2px blue outline, 2px offset; white on midnight).
- Labels on every field; errors under the field with `aria-invalid` and `aria-describedby`; results in an `aria-live="polite"` region.
- Contrast ≥ 4.5:1 for text (brand palette pairs already pass).
- No horizontal scroll at 320px; mobile menu closes on Escape and returns focus.

## 10. Before you finish any UI change

1. `npx tsc --noEmit` and `npm run lint`.
2. Check the page at **1440×900** and **390×844** in the preview browser: no overflow, nothing under 12px, no target under 44px. Quick in-page check:
   ```js
   [...document.querySelectorAll('a,button,summary,input,select')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height<44&&!e.closest('p')})
   ```
3. If new classes don't appear (Turbopack serves stale CSS after `globals.css` edits): stop the dev server, `rm -rf .next`, start it again.
4. `npx next build` must pass (Cache Components: no `new Date()` in prerendered UI; pages that read `params` use `export const instant = false` to keep real 404s).
