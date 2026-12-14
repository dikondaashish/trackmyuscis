import { dayAfter, EAD_CARD, emptyI983, stemEnd, type I983Answers } from "./i983.ts";
import type { PrefillDoc, PrefillProfile } from "./i765-prefill.ts";

/**
 * First answers for a new I-983, read from what the person already saved: their profile, the
 * I-20 and the work permit the AI document reader read (src/lib/documents/ai.ts). Only used when
 * there is no draft yet, and every answer is shown for the person to check.
 *
 * The STEM OPT dates come from a post-completion OPT work permit ((c)(3)(B)): the period starts
 * the day after that card expires and runs 24 months.
 */

const get = (d: PrefillDoc, ...keys: string[]) => {
  for (const k of keys) {
    const v = d.fields?.[k]?.trim();
    if (v) return v;
  }
  return "";
};

/** Answers to start from, and which saved things they came from, ready for a sentence. */
export function prefillI983(docs: PrefillDoc[], profile: PrefillProfile): { answers: I983Answers; from: string[] } {
  const a = emptyI983();
  const from = new Set<string>();
  // Newest document of each type wins: the list comes newest first.
  const latest = (type: string) => docs.find((d) => d.category === type);

  if (profile.lastName?.trim() && profile.firstName?.trim()) {
    a.family = profile.lastName.trim();
    a.given = profile.firstName.trim();
    from.add("your profile");
  }
  if (profile.email?.trim()) {
    a.email = profile.email.trim();
    from.add("your profile");
  }

  const i20 = latest("i20");
  if (i20) {
    const sevis = get(i20, "sevis_id", "sevis_number").replace(/\D/g, "");
    if (sevis.length === 10) a.sevis = sevis;
    a.school = get(i20, "school_name", "school_or_program").slice(0, 80);
    const code = get(i20, "school_code").replace(/\s/g, "").toUpperCase();
    if (/^[A-Z0-9]{15}$/.test(code)) a.schoolCode = code;
    if (a.sevis || a.school) from.add("your I-20");
  }

  const ead = latest("ead_card");
  if (ead) {
    const card = get(ead, "card_number").replace(/\s/g, "").toUpperCase();
    if (EAD_CARD.test(card)) a.eadNumber = card;
    const category = get(ead, "category").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (/^C0?3B$/.test(category) && ead.expiry_date) {
      a.periodFrom = dayAfter(ead.expiry_date);
      a.periodTo = a.periodFrom ? stemEnd(a.periodFrom) : "";
    }
    if (a.eadNumber || a.periodFrom) from.add("your work permit");
  }

  return { answers: a, from: [...from] };
}
