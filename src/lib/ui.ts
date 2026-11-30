/**
 * Shared class names: one button pair, one card, one link look, one heading scale.
 * Simplicity rule: if a new style is needed, extend these instead of inventing one.
 */

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

/** Page width and equal left/right gutters. */
export const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";

/**
 * Centred reading widths for text-only pages, so the page is balanced instead of
 * leaving the right side empty. docContainer: contents list + article (legal pages);
 * readContainer: one column of text or a list (hubs).
 */
export const docContainer = "mx-auto w-full max-w-5xl px-5 sm:px-8";
export const readContainer = "mx-auto w-full max-w-3xl px-5 sm:px-8";

/** Vertical rhythm for every section: 64px phone, 80px from 640px. */
export const section = "py-16 sm:py-20";

/** The content column of a signed-in app page (inside the sidebar layout). */
export const appPage = "mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8";
/** A wider content column for dashboards with charts (a case page). */
export const appPageWide = "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8";

export const btnPrimary = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue px-5 text-small font-semibold text-white transition-[background-color,scale] duration-200 hover:bg-midnight active:scale-[0.98] motion-reduce:active:scale-100 ${focusRing}`;

export const btnSecondary = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-border bg-white px-5 text-small font-semibold text-midnight transition-[border-color,translate,scale] duration-200 hover:border-blue active:scale-[0.98] motion-reduce:active:scale-100 ${focusRing}`;

/** Inline text link: underline draws in on hover. */
export const textLink = `link-draw inline-flex min-h-11 items-center gap-1.5 rounded font-semibold text-blue ${focusRing}`;

/** The one card style. */
export const card = "rounded-xl border border-border bg-white";

/** Rises in as it scrolls into view (CSS only; still where motion is reduced). */
export const reveal = "reveal";

export const display = "text-display text-midnight";
export const h1 = "text-h1 text-midnight";
export const h2 = "text-h2 text-midnight";
export const lead = "text-lead text-slate";

export const fieldLabel = "block text-small font-medium text-midnight";
export const field =
  "h-11 w-full min-w-0 rounded-lg border border-border bg-white px-3.5 text-body text-midnight transition-[border-color,box-shadow] duration-200 placeholder:text-slate/70 focus:border-blue focus:outline-none focus:ring-[3px] focus:ring-blue/15";

/** A linked card: lifts 2px and tints its border on hover. */
export const cardLink = `${card} ${reveal} transition-[border-color,translate,scale] duration-200 hover:-translate-y-0.5 hover:border-blue/50 motion-reduce:hover:translate-y-0 ${focusRing}`;

/** A linked catalog card (forms, guides, times): lifts 4px with a soft shadow and a blue border on hover. */
export const cardLift = `${card} ${reveal} group transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-1 hover:border-blue/50 hover:shadow-[0_18px_40px_-28px_rgb(16_34_61/0.45)] motion-reduce:hover:translate-y-0 ${focusRing}`;

/** The round arrow in the corner of a cardLift card: turns blue on the card's hover. */
export const cardArrow =
  "flex size-8 shrink-0 items-center justify-center rounded-full bg-cloud text-slate transition-[background-color,color] duration-200 group-hover:bg-blue group-hover:text-white";

/** A white panel for a block of reading or a tool. */
export const panel = `${card} ${reveal} p-5 sm:p-6`;

/**
 * A white panel of rows: every list of links, facts or steps. Rows share one inset
 * (rowPad) so text lines up down the panel; linked rows tint on hover.
 */
export const rows = `${card} ${reveal} divide-y divide-border overflow-hidden`;
export const rowPad = "px-4 sm:px-5";
export const rowLink = `group flex items-center justify-between gap-5 ${rowPad} py-4 transition-colors duration-200 hover:bg-cloud focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue`;
export const rowArrow =
  "size-4 shrink-0 text-slate transition-[color,translate] duration-200 group-hover:translate-x-0.5 group-hover:text-blue motion-reduce:transition-none";

/*
 * The signed-in app is denser than the marketing site, like Linear or Stripe's dashboard:
 * 36px controls on desktop (40px on phones), 14px text in controls, 12px-radius cards with
 * 16-20px padding. Use these inside (app) only; the public site keeps the larger sizes above.
 */
const appBtnBase = `inline-flex h-10 sm:h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-small font-semibold transition-[background-color,border-color,scale] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;
export const appBtnPrimary = `${appBtnBase} bg-blue text-white hover:bg-midnight`;
export const appBtnSecondary = `${appBtnBase} border border-border bg-white text-midnight hover:border-slate/40 hover:bg-cloud`;
export const appBtnDanger = `${appBtnBase} bg-red text-white hover:bg-red/90`;
/** Square icon-only button (copy, close). */
export const appIconBtn = `flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate transition-colors duration-200 hover:bg-cloud hover:text-midnight ${focusRing}`;

export const appCard = "rounded-xl border border-border bg-white";
export const appPanel = `${appCard} p-4 sm:p-5`;
/** Page title inside the app (18px); section titles inside panels (14px). */
export const appTitle = "text-title text-midnight";
export const appSectionTitle = "text-small font-semibold text-midnight";

export const appFieldLabel = "block text-small font-medium text-midnight";
/** 16px text on phones (stops iOS zooming into the field), 14px from 640px. */
export const appField =
  "h-10 sm:h-9 w-full min-w-0 rounded-lg border border-border bg-white px-3 text-body sm:text-small text-midnight transition-[border-color,box-shadow] duration-200 placeholder:text-slate/70 focus:border-blue focus:outline-none focus:ring-[3px] focus:ring-blue/15 disabled:opacity-60";
/** Small inline link with an arrow. */
export const appLink = `inline-flex min-h-8 items-center gap-1 rounded text-small font-medium text-blue underline-offset-2 hover:underline ${focusRing}`;
