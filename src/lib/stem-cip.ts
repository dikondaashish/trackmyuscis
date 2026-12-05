import list from "./stem-cip-data.json" with { type: "json" };

/**
 * The DHS STEM Designated Degree Program List (ICE, "Last Updated: July 22, 2024"), read from
 * ice.gov/doclib/sevis/pdf/stemList2024.pdf on 2026-12-05. Study in the States says later changes are
 * published in the Federal Register; none was found when the blog post checked on 2026-11-24.
 * Every code in the 14, 26, 27 and 40 series counts, including codes added later.
 */
export const STEM_LIST_UPDATED = "2024-07-22";
export const STEM_LIST_CHECKED = "2026-12-05";

export const STEM_CIPS: { code: string; title: string }[] = list;

/** The four series DHS includes in full. */
export const WHOLE_SERIES: Record<string, string> = {
  "14": "Engineering",
  "26": "Biological and Biomedical Sciences",
  "27": "Mathematics and Statistics",
  "40": "Physical Sciences",
};

/** "11.0701", "110701" or "11.07" → "11.0701" (or a shorter prefix while typing). */
export function normalizeCip(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  return digits.length > 2 ? `${digits.slice(0, 2)}.${digits.slice(2)}` : digits;
}

export type CipResult =
  { kind: "listed"; code: string; title: string } | { kind: "series"; code: string; series: string } | { kind: "not-listed"; code: string };

/** Whether a full 6-digit CIP code is on the list. */
export function checkCip(raw: string): CipResult | null {
  const code = normalizeCip(raw);
  if (!/^\d{2}\.\d{4}$/.test(code)) return null;
  const hit = STEM_CIPS.find((c) => c.code === code);
  if (hit) return { kind: "listed", code, title: hit.title };
  const series = WHOLE_SERIES[code.slice(0, 2)];
  if (series) return { kind: "series", code, series };
  return { kind: "not-listed", code };
}

/** Listed fields whose title or code contains every word typed, up to `limit`. */
export function searchCips(query: string, limit = 8) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return STEM_CIPS.filter((c) => {
    const hay = `${c.code} ${c.title}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  }).slice(0, limit);
}
