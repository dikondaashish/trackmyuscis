/**
 * Read USCIS case timelines out of Reddit posts collected by scripts/reddit-collect.mjs, and keep
 * only what the decision-date prediction needs: the form, its kind (as in filing-category.ts),
 * the day USCIS received it, the day it was approved or denied, and whether it was on premium
 * processing. No username, text or receipt number is kept.
 *
 * Strict on purpose: a timeline counts only when one form has both a received (or filed) date
 * and a later decision date that the post states. Lines about priority dates, biometrics,
 * evidence requests, interviews or card delivery are not read as either.
 *
 * Usage: node --env-file=.env.local scripts/reddit-timelines.mjs <posts.json> [<timelines.json>] [--show N] [--store]
 * --store saves them to public.community_timelines (Supabase, secret key), dated today; a timeline
 * already stored is left as it is, so reruns only add new ones.
 */
import fs from "node:fs";

const DAY = 86_400_000;
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, sept: 8, oct: 9, nov: 10, dec: 11 };
const MON = "(jan|feb|mar|apr|may|jun|jul|aug|sept|sep|oct|nov|dec)[a-z]*\\.?";

/** Every date in a piece of text, in order: { index, end, y (or null), m, d }. */
function findDates(text) {
  const found = [];
  const add = (index, end, y, m, d) => {
    if (m < 0 || m > 11 || d < 1 || d > 31) return;
    if (found.some((f) => index < f.end && end > f.index)) return;
    found.push({ index, end, y, m, d });
  };
  const year = (s) => (s ? (s.length === 2 ? 2000 + Number(s) : Number(s)) : null);
  for (const r of text.matchAll(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g)) add(r.index, r.index + r[0].length, Number(r[1]), Number(r[2]) - 1, Number(r[3]));
  for (const r of text.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MON},?\\s+(20\\d{2})\\b`, "gi")))
    add(r.index, r.index + r[0].length, Number(r[3]), MONTHS[r[2].toLowerCase()], Number(r[1]));
  for (const r of text.matchAll(new RegExp(`\\b${MON}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(20\\d{2})\\b)?`, "gi")))
    add(r.index, r.index + r[0].length, year(r[3]), MONTHS[r[1].toLowerCase()], Number(r[2]));
  for (const r of text.matchAll(/(?<![\w/.-])(\d{1,2})[/.](\d{1,2})(?:[/.](20\d{2}|\d{2}))?(?![\w/])/g))
    add(r.index, r.index + r[0].length, year(r[3]), Number(r[1]) - 1, Number(r[2]));
  for (const r of text.matchAll(/(?<![\w/.-])(\d{1,2})-(\d{1,2})-(20\d{2}|\d{2})(?![\w/-])/g))
    add(r.index, r.index + r[0].length, year(r[3]), Number(r[1]) - 1, Number(r[2]));
  return found.sort((a, b) => a.index - b.index);
}

// What a date is about, from the words next to it. Checked in this order.
const NOT_AN_EVENT =
  /\b(priority date|pd|biometrics?|bio|fingerprints?|interview|rfe|rfie|noid|request for (initial )?evidence|transfer\w*|fta0|congress\w*|senator|e-?request|expedite\w*|emma|ombudsman|oath|mailed|delivered|in hand|picked up|arrived|shipped|tracking|card received|card (was )?mailed|visa (bulletin|appointment|interview)|current|expire\w*|valid|graduat\w*|start date|travel|entered|port of entry|i-?94|passport|license|ssn|social security|married|wedding|moved)\b/i;
const APPROVED = /\b(approved|approval|card (?:was |is being )?produced|card production|new card is being produced)\b/i;
const DENIED = /\b(denied|denial)\b/i;
const RECEIVED = /\b(filed|filing date|file date|submitted|sent in|received|receipt|rd|nd|noa ?1?|notice date|applied)\b/i;

// Forms, written the way people write them. Aliases count only when the line names no form.
const FORM = /\b(?:i|form i)[- ]?(765|485|130|140|129f|129|539|131|360|751|90|821d|821|730|601|290b)\b|\bn[- ]?(400)\b/gi;
const ALIASES = [
  [/\b(stem opt|opt|ead|work permit|c ?\(?9\)?|c09|c3c|c3b)\b/i, "I-765"],
  [/\b(advance parole|ap|combo card)\b/i, "I-131"],
  [/\b(green card|aos|adjustment of status|gc)\b/i, "I-485"],
  [/\b(roc|removal of conditions)\b/i, "I-751"],
  [/\b(citizenship|naturalization)\b/i, "N-400"],
  [/\b(k-?1|fianc[eé]e? visa petition)\b/i, "I-129F"],
  [/\b(daca)\b/i, "I-821D"],
  [/\b(niw|eb-?1a|eb-?1b|eb-?1c)\b/i, "I-140"],
  [/\b(h-?1b)\b/i, "I-129"],
  [/\b(h-?4 (extension|cos|change of status))\b/i, "I-539"],
];
const formName = (m) => (m[2] ? `N-${m[2]}` : `I-${m[1].toUpperCase()}`);

function formsIn(text) {
  const named = new Set([...text.matchAll(FORM)].map(formName));
  // A supplement on its own ("I-485J approved") is not the form it supports.
  if (!named.size && /\bi-?485 ?j\b|\bi-?130 ?a\b/i.test(text)) return ["supplement"];
  if (named.size) return [...named];
  const alias = ALIASES.find(([re]) => re.test(text));
  return alias ? [alias[1]] : [];
}

/** Kinds of case per form (as in filing-category.ts) and the words that point to each. */
const KINDS = {
  "I-765": [
    ["c3c", /\bstem\b|\bc ?\(?3\)? ?\(?c\)?\b|\bc3c\b/],
    ["c3a", /\bpre-?completion\b|\bc3a\b/],
    ["c3b", /^(?!.*\bstem\b)(?!.*\bpre-?completion\b).*(\bopt\b|\bc3b\b|\bpost-?completion\b)/s],
    ["c26", /\bh-?4 ?ead\b|\bc ?\(?26\)?\b/],
    ["a18", /\bl-?2\b/],
    ["c33", /\bdaca\b|\bc ?\(?33\)?\b/],
    ["tps", /\btps\b/],
    ["c8", /\basylum\b|\bc ?\(?8\)?\b/],
    ["c9", /\bi-?485\b|\baos\b|\badjustment of status\b|\bc ?\(?9\)?\b|\bc09\b/],
  ],
  "I-485": [
    ["i485-employment", /\beb-?[1-5][abc]?\b|\bniw\b|\bperm\b|\bi-?140\b|\bemployment[- ]based\b/],
    ["i485-asylum", /\basylee\b|\bgranted asylum\b|\basylum (was )?granted\b/],
    ["i485-refugee", /\brefugee\b/],
    ["i485-diversity", /\bdiversity visa\b|\bdv-?20\d{2}\b|\blottery\b/],
    ["i485-family", /\bmarriage\b|\bspouse\b|\bwife\b|\bhusband\b|\busc\b|\bi-?130\b|\bfamily[- ]based\b/],
  ],
  "I-130": [
    ["i130-family-lpr", /\bf2a\b|\b(green card holder|lpr|permanent resident) (spouse|husband|wife)\b/],
    ["i130-adult-child-lpr", /\bf2b\b/],
    ["i130-sibling-citizen", /\bf4\b|\bsibling\b/],
    ["i130-married-child-citizen", /\bf3\b/],
    ["i130-adult-child-citizen", /\bf1 (category|preference)\b/],
    ["i130-spouse-citizen", /^(?!.*\b(f2a|lpr|green card holder)\b).*(\bmarriage\b|\bspouse\b|\bwife\b|\bhusband\b|\bcr-?1\b|\bir-?1\b)/s],
    ["i130-parent-citizen", /\bir-?5\b|\bfor (my|our) (mom|mother|dad|father|parents)\b/],
  ],
  "I-140": [
    ["i140-eb2niw", /\bniw\b|\bnational interest\b/],
    ["i140-eb1a", /\beb-?1a\b|\bextraordinary ability\b/],
    ["i140-eb1b", /\beb-?1b\b/],
    ["i140-eb1c", /\beb-?1c\b/],
    ["i140-eb3", /\beb-?3\b/],
    ["i140-eb2perm", /^(?!.*\bniw\b).*\beb-?2\b/s],
  ],
  "I-129": [
    ["i129-h1b-transfer", /\bh-?1b?\b.*\b(transfer|new employer)\b/s],
    ["i129-h1b-extension", /\bh-?1b?\b.*\bextension\b/s],
    ["i129-h1b-amendment", /\bh-?1b?\b.*\bamendment\b/s],
    ["i129-h1b-cos", /\bh-?1b?\b.*(\bcos\b|\bchange of status\b|\bf-?1\b|\bopt\b|\bcap\b)/s],
    ["i129-l1", /\bl-?1[ab]?\b/],
    ["i129-o1", /\bo-?1\b/],
    ["i129-tn", /\btn (visa|status|petition)\b/],
    ["i129-e3", /\be-?3 (visa|status|petition)\b/],
  ],
  "I-539": [
    ["i539-h4", /^(?!.*\b(cos|change of status)\b).*\bh-?4\b/s],
    ["i539-h4-cos", /\bh-?4\b.*\b(cos|change of status)\b|\b(cos|change of status)\b.*\bh-?4\b/s],
    ["i539-l2", /^(?!.*\b(cos|change of status)\b).*\bl-?2\b/s],
    ["i539-f1-j1", /\b(cos|change of status)\b.*\b[fj]-?1\b|\b[fj]-?1\b.*\b(cos|change of status)\b/s],
    ["i539-visitor", /^(?!.*\b(cos|change of status)\b).*(\bb-?[12]\b|\bvisitor\b|\btourist\b)/s],
    ["i539-b-cos", /\bb-?[12]\b.*\b(cos|change of status)\b|\b(cos|change of status)\b.*\bb-?[12]\b/s],
  ],
  "I-131": [
    ["i131-reentry", /\bre-?entry permit\b/],
    ["i131-refugee", /\brefugee travel\b/],
    ["i131-advance-parole", /\badvance parole\b|\bcombo card\b|\bi-?485\b/],
  ],
  "N-400": [
    ["n400-military", /\bmilitary\b/],
    ["n400-3year", /\b3[- ]year\b|\bthree[- ]year\b/],
    ["n400-5year", /\b5[- ]year\b|\bfive[- ]year\b/],
  ],
  "I-751": [["i751-joint", /^(?!.*\b(waiver|divorce)\b).*(\bjoint\b|\bwith my (wife|husband|spouse)\b)/s]],
  "I-821D": [
    ["i821d-renewal", /\brenewal\b/],
    ["i821d-initial", /\binitial\b|\bfirst[- ]time\b/],
  ],
  "I-129F": [
    ["i129f-k1", /^(?!.*\bk-?3\b).*(\bk-?1\b|\bfianc[eé]e?\b)/s],
    ["i129f-k3", /\bk-?3\b/],
  ],
  "I-90": [
    ["i90-replacement", /\blost\b|\bstolen\b|\bdamaged\b|\breplace\w*\b/],
    ["i90-renewal", /\brenew\w*\b|\bexpir\w*\b/],
  ],
};

/** The site's kind of case for a form: only when exactly one kind fits the post, else null. */
function categoryFor(form, t) {
  const fits = (KINDS[form] ?? []).filter(([, re]) => re.test(t)).map(([kind]) => kind);
  return fits.length === 1 ? fits[0] : null;
}

const PREMIUM_FORMS = new Set(["I-129", "I-140", "I-765", "I-539"]);

/** The timelines one post states: one per form with both a received and a decision date. */
export function timelines(post) {
  const posted = Math.floor((post.created * 1000) / DAY) * DAY;
  const postYear = new Date(posted).getUTCFullYear();
  const text = `${post.title}\n${post.text}`.replace(/\\([*_#>\-])/g, "$1").replace(/\*\*|__|`/g, "");
  const lower = text.toLowerCase();
  const segments = text.split(/\n+|\s[•●▪◦]\s|(?:^|\s)\|\s|(?<=[.;])\s+(?=[A-Z0-9*•-])/).filter((s) => s.trim());
  const postForms = new Set(formsIn(text));
  const events = []; // { form, kind, t }
  let lastYear = null;
  let lastT = null;
  for (const segment of segments) {
    const dates = findDates(segment);
    if (!dates.length) continue;
    const segForms = formsIn(segment);
    const forms = segForms.length ? segForms : postForms.size === 1 ? [...postForms] : [];
    // "5/4 – Filed" (date first) reads the words after a date; "Filed: 5/4" reads the words before it.
    const dateFirst = segment.slice(0, dates[0].index).replace(/[\s\-–—*•●:#>|()[\]]/g, "") === "";
    dates.forEach((dt, i) => {
      let y = dt.y;
      if (y === null) {
        y = lastYear ?? postYear;
        let t = Date.UTC(y, dt.m, dt.d);
        if (lastT !== null && t < lastT - 45 * DAY) y += 1;
        t = Date.UTC(y, dt.m, dt.d);
        if (t > posted + DAY) y -= 1;
      } else lastYear = y;
      const t = Date.UTC(y, dt.m, dt.d);
      if (new Date(t).getUTCDate() !== dt.d) return;
      lastT = t;
      const before = segment.slice(i ? dates[i - 1].end : 0, dt.index);
      const after = segment.slice(dt.end, i + 1 < dates.length ? dates[i + 1].index : undefined);
      const near = dateFirst ? after : before.trim() ? before : after;
      if (!forms.length) return;
      const kind = APPROVED.test(near) ? "decided" : DENIED.test(near) ? "decided" : NOT_AN_EVENT.test(near) ? null : RECEIVED.test(near) ? "received" : null;
      if (!kind) return;
      const outcome = DENIED.test(near) ? "denied" : "approved";
      // A line naming several forms ("I-485, I-765 and I-131 filed") dates each of them; a decision names its own.
      const nearForms = formsIn(near);
      for (const form of kind === "decided" && nearForms.length ? nearForms : forms) events.push({ form, kind, t, outcome });
    });
  }
  const out = [];
  for (const form of new Set(events.map((e) => e.form).filter((f) => f !== "supplement"))) {
    const mine = events.filter((e) => e.form === form);
    const received = mine.filter((e) => e.kind === "received").map((e) => e.t);
    if (!received.length) continue;
    const start = Math.min(...received);
    const decision = mine.filter((e) => e.kind === "decided" && e.t > start).sort((a, b) => a.t - b.t)[0];
    if (!decision || decision.t > posted + DAY) continue;
    const days = Math.round((decision.t - start) / DAY);
    if (days < 1 || days > 3650 || start < Date.UTC(2019, 0, 1)) continue;
    const premium = PREMIUM_FORMS.has(form) && /\bpremium\b|\bpp\b/i.test(text);
    // Regular processing almost never takes under two weeks; a shorter one is a misread line.
    if (!premium && days < 14) continue;
    out.push({
      source: "reddit",
      source_id: post.id,
      subreddit: post.subreddit,
      posted_on: new Date(posted).toISOString().slice(0, 10),
      form_type: form,
      filing_category: categoryFor(form, lower),
      received_on: new Date(start).toISOString().slice(0, 10),
      decided_on: new Date(decision.t).toISOString().slice(0, 10),
      outcome: decision.outcome,
      premium,
    });
  }
  return out;
}

if (process.argv[1]?.endsWith("reddit-timelines.mjs")) {
  const args = process.argv.slice(2);
  // Paths only: flags (and the number after --show) are never read as a file name.
  const [input, output] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--show");
  const show = process.argv.includes("--show") ? Number(process.argv[process.argv.indexOf("--show") + 1]) : 0;
  const posts = JSON.parse(fs.readFileSync(input, "utf8"));
  const rows = posts.flatMap((p) =>
    timelines({ id: p.id, subreddit: p.subreddit ?? p.sub, created: p.created ?? p.c, title: p.title ?? p.t, text: p.text ?? p.s }),
  );
  if (output) fs.writeFileSync(output, JSON.stringify(rows, null, 0));
  const byForm = {};
  for (const r of rows) byForm[`${r.form_type}|${r.filing_category ?? "-"}`] = (byForm[`${r.form_type}|${r.filing_category ?? "-"}`] ?? 0) + 1;
  console.log(`${rows.length} timelines from ${posts.length} posts`);
  console.log(
    Object.entries(byForm)
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => `${k} ${n}`)
      .join("\n"),
  );
  for (const r of rows.slice(0, show)) console.log(JSON.stringify(r));
  if (process.argv.includes("--store")) await store(rows);
}

/** Save to Supabase in batches; existing (source, source_id, form_type) rows are left untouched. */
async function store(rows) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY are needed to store");
  const today = new Date().toISOString().slice(0, 10);
  const records = rows.map((r) => ({ ...r, subreddit: undefined, collected_on: today }));
  let sent = 0;
  for (let i = 0; i < records.length; i += 500) {
    const batch = records.slice(i, i + 500);
    const r = await fetch(`${url}/rest/v1/community_timelines?on_conflict=source,source_id,form_type`, {
      method: "POST",
      headers: { apikey: key, "content-type": "application/json", prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(batch),
    });
    if (!r.ok) throw new Error(`Store failed: ${r.status} ${await r.text()}`);
    sent += batch.length;
  }
  console.log(`stored ${sent} timelines (new ones dated ${today})`);
}
