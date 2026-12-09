/**
 * An optional second reader: a language model asked to pull the same four facts out of a post
 * (form, received date, decision date, outcome), with a quote from the post for each. Its answer
 * is never trusted as given. Every case goes through checks here before it counts:
 *
 * - each quote must be in the post, word for word;
 * - the form quote must name the form, the received quote must hold the received date as
 *   written, the decision quote must hold the decision date and say approved or denied;
 * - then the same limits as the rules reader (dates in order, not after the post was written,
 *   short timelines held for review).
 *
 * So the model can find a timeline the rules miss, but it cannot add a date the post doesn't
 * state. It runs only where GOOGLE_API_KEY is set and COMMUNITY_AI is "on".
 */
import { dayOf, dayOfTime, isoDay } from "./days.ts";
import { premiumOffered, reading, type Office, type RawPost, type ReviewReason, type Timeline } from "./parse.ts";

export const AI_MODEL = "gemini-3.8-flash";

export type AiConfig = {
  apiKey: string;
  model?: string;
  fetch?: typeof fetch;
  /** Reasoning effort, for models that take one. */
  thinking?: "low" | null;
  /** Give up on an answer after this long. */
  timeoutMs?: number;
};

/**
 * An answer takes about 7 seconds when 16 are asked for at once, and the slowest of 98 measured
 * took 31 (2026-12-02). One that has not come by now counts as a failed request: the sync must
 * end inside its function's time limit, and a request with no limit could hold it past that.
 */
export const AI_TIMEOUT_MS = 45_000;

type AiCase = {
  form: string;
  form_quote: string;
  received_date: string;
  received_quote: string;
  decision_date: string;
  decision_quote: string;
  outcome: "approved" | "denied";
};

const INSTRUCTIONS = `You read one public forum post about U.S. immigration and list the USCIS case timelines it states. Return only what the post says in its own words. Never guess.

A case is one USCIS form (for example I-485, I-765, I-130, I-140, I-129, I-129F, I-539, I-131, I-751, I-90, I-821D, I-821, I-360, N-400) for which the post states BOTH:
- the date USCIS received it, or the date the person filed or submitted it; and
- the date USCIS approved or denied it.

Rules:
1. Skip a case when either date is missing, partial ("in March", "June 2025"), relative ("today", "yesterday", "last week", "5 days later") or only implied. Never use the date of the post as a date.
2. Only an approval or a denial of the form itself is a decision. These are NOT decisions: requests for evidence, interviews, biometrics, transfers, "card is being produced", card mailed or delivered, oath ceremonies, expedite requests approved or denied, premium processing upgrades, motions, appeals, consular visa approvals, PERM or labor certification approvals.
3. If a form was denied and later approved (or the reverse), give the first decision only.
4. For the received date, prefer the date USCIS received the case (receipt date, RD, NOA1) over the date it was mailed or filed; use the filed or submitted date when that is the only one. A priority date is not a received date. The day a receipt notice, an RFE response, a premium request or any other paper arrived is not a received date either.
5. Name the form by its number. "EAD", "OPT", "STEM OPT" and "work permit" are I-765; "green card" and "AOS" are I-485; "advance parole" is I-131; "H-1B" is I-129; "K-1" is I-129F; "NIW", "EB-1A" petitions are I-140; "citizenship" is N-400; "DACA" is I-821D; "TPS" is I-821; "removal of conditions" is I-751. Skip the case if the post doesn't make the form clear.
6. Each quote must be copied exactly from the post, at most 160 characters, and the date quotes must contain the date as the post writes it. form_quote is the words that name the form (it may be in the title).
7. When a date is written without a year, work the year out from the other dates and from the day the post was written, and still quote it as written.
8. If the post gives two different cases of the same form (two people, or a refiling), list each.
9. Return an empty list when the post states no complete case. Most posts state none.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    cases: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          form: { type: "STRING" },
          form_quote: { type: "STRING" },
          received_date: { type: "STRING", description: "YYYY-MM-DD" },
          received_quote: { type: "STRING" },
          decision_date: { type: "STRING", description: "YYYY-MM-DD" },
          decision_quote: { type: "STRING" },
          outcome: { type: "STRING", enum: ["approved", "denied"] },
        },
        required: ["form", "form_quote", "received_date", "received_quote", "decision_date", "decision_quote", "outcome"],
      },
    },
  },
  required: ["cases"],
};

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Whether a quote holds this calendar day as written, and whether its year or order was inferred. */
function quoteHasDay(quote: string, day: number, order: string): { ok: boolean; inferredYear: boolean; ambiguous: boolean } {
  const want = new Date(day * 86_400_000);
  const [y, m, d] = [want.getUTCFullYear(), want.getUTCMonth(), want.getUTCDate()];
  const readings = order === "dmy" ? [true] : order === "unknown" ? [false, true] : [false];
  for (const dayFirst of readings) {
    for (const f of reading.findDates(quote, dayFirst)) {
      if (f.m !== m || f.d !== d || (f.y !== null && f.y !== y)) continue;
      // 03/04 with nothing in the post to show the order: either reading could be meant.
      const ambiguous = f.numeric && order === "unknown" && f.m + 1 <= 12 && f.d <= 12 && f.m + 1 !== f.d;
      return { ok: true, inferredYear: f.y === null, ambiguous };
    }
  }
  return { ok: false, inferredYear: false, ambiguous: false };
}

/** The cases from the model that the post itself backs up, as timelines. */
export function checkAiCases(post: RawPost, cases: AiCase[], offices: Office[]): Timeline[] {
  const text = reading.clean(post);
  const flat = squash(text);
  const order = reading.numericOrder(text);
  const written = dayOfTime(Math.max(post.created, post.editedAt ?? 0) * 1000);
  const segments = text.split(reading.SENTENCE).filter((s) => s && s.trim());
  const inPost = (q: unknown): q is string => typeof q === "string" && q.trim().length >= 3 && q.length <= 240 && flat.includes(squash(q));
  const out: Timeline[] = [];
  const kept = cases.filter((c) => {
    if (!c || !/^(I|N)-[0-9]{2,3}[A-Z]?$/.test(c.form ?? "")) return false;
    if (!inPost(c.form_quote) || !inPost(c.received_quote) || !inPost(c.decision_quote)) return false;
    if (!reading.formsIn(c.form_quote).includes(c.form)) return false;
    return c.outcome === "approved" || c.outcome === "denied";
  });
  const forms = [...new Set(kept.map((c) => c.form))];
  const offered = forms.filter((f) => premiumOffered(f, null) !== false);
  const office = offices.length ? reading.officeFor(text, offices) : null;
  for (const form of forms) {
    const mine = kept
      .filter((c) => c.form === form)
      .map((c) => ({ c, received: dayOf(c.received_date), decided: dayOf(c.decision_date) }))
      .filter((x): x is { c: AiCase; received: number; decided: number } => x.received !== null && x.decided !== null)
      .sort((a, b) => a.received - b.received || a.decided - b.decided);
    let caseIndex = 0;
    for (const { c, received, decided } of mine) {
      const r = quoteHasDay(c.received_quote, received, order);
      const d = quoteHasDay(c.decision_quote, decided, order);
      if (!r.ok || !d.ok) continue;
      // The received quote must say the case was filed or received; a mailing date is neither.
      if (!/\b(fil(?:ed|ing)|e-?filed|submit\w*|applied|rec(?:ei|ie)v\w*|receipts?|rd|noa)\b/i.test(c.received_quote)) continue;
      if (/\b(mailed|shipped|sent out|dropped off)\b/i.test(c.received_quote) && !/\b(rec(?:ei|ie)v\w*|receipts?|rd|noa)\b/i.test(c.received_quote)) continue;
      const words = [...c.decision_quote.matchAll(reading.DECISION)].map((m) => m[0].toLowerCase());
      if (!words.some((w) => (c.outcome === "denied" ? /^den/.test(w) : /^app/.test(w)))) continue;
      if (!reading.formsIn(c.decision_quote).length && reading.NOT_THE_CASE.test(c.decision_quote)) continue;
      const days = decided - received;
      if (days < 1 || days > 3650 || received < reading.FIRST_DAY || decided > written + 1) continue;
      const category = reading.categoryFor(
        form,
        mine.length > 1 ? `${c.form_quote}\n${c.received_quote}\n${c.decision_quote}`.toLowerCase() : text.toLowerCase(),
      );
      const premium = reading.premiumFor(form, category, segments, offered.length === 1, received, order === "dmy");
      const review: ReviewReason[] = [];
      if (r.ambiguous || d.ambiguous) review.push("ambiguous_date");
      if (premium !== true && days < 14) review.push("short_timeline");
      const notes = ["ai"];
      if (r.inferredYear || d.inferredYear) notes.push("year_inferred");
      out.push({
        form,
        caseIndex: caseIndex++,
        category,
        receivedOn: isoDay(received),
        decidedOn: isoDay(decided),
        days,
        outcome: c.outcome,
        premium,
        office: ["N-400", "I-485", "I-130"].includes(form) ? office : null,
        review,
        notes,
        evidence: { received: c.received_quote, decided: c.decision_quote },
      });
    }
  }
  return out;
}

/** Ask the model for the cases a post states. Throws on a failed request, so a caller can tell "none" from "couldn't ask". */
export async function aiCases(post: RawPost, config: AiConfig): Promise<AiCase[]> {
  const text = reading.clean(post).slice(0, 12_000);
  const posted = isoDay(dayOfTime(post.created * 1000));
  const edited = post.editedAt ? ` It was last edited on ${isoDay(dayOfTime(post.editedAt * 1000))}.` : "";
  const run = config.fetch ?? fetch;
  const res = await run(`https://generativelanguage.googleapis.com/v1beta/models/${config.model ?? AI_MODEL}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": config.apiKey },
    signal: AbortSignal.timeout(config.timeoutMs ?? AI_TIMEOUT_MS),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
      contents: [{ role: "user", parts: [{ text: `The post was written on ${posted}.${edited} The first line is its title.\n\n${text}` }] }],
      // Low reasoning effort: the task is copying, and the checks below catch what it gets wrong.
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
        responseSchema: SCHEMA,
        ...(config.thinking === null ? {} : { thinkingConfig: { thinkingLevel: "low" } }),
      },
    }),
  });
  if (!res.ok) throw new Error(`AI request failed: ${res.status}`);
  const body = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const raw = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const parsed = JSON.parse(raw) as { cases?: AiCase[] };
  return Array.isArray(parsed.cases) ? parsed.cases : [];
}

/** Checked timelines from the model for one post. */
export async function aiTimelines(post: RawPost, offices: Office[], config: AiConfig): Promise<Timeline[]> {
  return checkAiCases(post, await aiCases(post, config), offices);
}
