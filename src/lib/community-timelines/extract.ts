/**
 * How one post is read into timelines: by the rules reader, optionally checked against the AI
 * reader. See docs/community-timelines.md for the comparison that decides whether the AI reader
 * may be switched on.
 */
import { aiTimelines, type AiConfig } from "./ai.ts";
import { EXTRACTOR, parsePost, type Office, type Parsed, type RawPost, type Timeline } from "./parse.ts";

const key = (t: Timeline) => `${t.form}|${t.receivedOn}|${t.decidedOn}|${t.outcome}`;

/**
 * Rules and AI together. A timeline both readers state the same way is published. One only the
 * rules state, or that the AI reads differently, is held for review ("readers_disagree"). One only
 * the AI states (already checked against the post's own words) is added.
 */
export function combine(rules: Parsed, ai: Timeline[]): Parsed {
  const aiKeys = new Set(ai.map(key));
  const out: Timeline[] = rules.timelines.map((t) => (aiKeys.has(key(t)) ? t : { ...t, review: [...t.review, "readers_disagree" as const] }));
  const forms = new Map<string, number>();
  for (const t of out) forms.set(t.form, Math.max(forms.get(t.form) ?? -1, t.caseIndex));
  const ruleKeys = new Set(rules.timelines.map(key));
  for (const t of ai) {
    if (ruleKeys.has(key(t))) continue;
    // The rules read this form differently: theirs is already held for review, and the AI's stays out.
    if (rules.timelines.some((r) => r.form === t.form)) continue;
    const index = (forms.get(t.form) ?? -1) + 1;
    forms.set(t.form, index);
    out.push({ ...t, caseIndex: index });
  }
  return { timelines: out, pending: rules.pending && !out.length ? true : rules.pending };
}

/** Worth asking the AI reader: the post mentions a decision and at least two dates. */
export function worthAsking(post: RawPost): boolean {
  const text = `${post.title}\n${post.text}`;
  if (!/\b(approv\w+|denied|denial)\b/i.test(text)) return false;
  const dates = text.match(
    /\b\d{1,2}[/.-]\d{1,2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d{1,2}\b|\b\d{1,2}(?:st|nd|rd|th)? (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/gi,
  );
  return (dates?.length ?? 0) >= 2;
}

export type ExtractOptions = { offices: Office[]; ai?: AiConfig | null; onAi?: (ok: boolean) => void };

/** The reader the sync uses. If the AI can't be asked, the rules' own answer stands unchanged. */
export function extractor(options: ExtractOptions) {
  return async (post: RawPost): Promise<{ parsed: Parsed; extractor: string }> => {
    const rules = parsePost(post, options.offices);
    if (!options.ai || !worthAsking(post)) return { parsed: rules, extractor: EXTRACTOR };
    try {
      const ai = await aiTimelines(post, options.offices, options.ai);
      options.onAi?.(true);
      return { parsed: combine(rules, ai), extractor: `${EXTRACTOR}+ai-1` };
    } catch {
      options.onAi?.(false);
      return { parsed: rules, extractor: EXTRACTOR };
    }
  };
}
