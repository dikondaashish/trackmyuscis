import { cacheLife } from "next/cache";
import { caseEngineEnabled, engine, type EngineCohort, type EngineNext } from "@/lib/case-engine/client";

export type Timing = { cohorts: Record<string, EngineCohort>; next: Record<string, EngineNext> };

/**
 * How long real cases took and where they went after each status, from the case engine:
 * counts only. Read at most about once an hour; null when the engine is off or didn't
 * answer (the page then falls back to USCIS's posted time).
 */
export async function engineTiming(): Promise<Timing | null> {
  "use cache";
  if (!caseEngineEnabled()) {
    cacheLife("minutes");
    return null;
  }
  try {
    const { cohorts, next } = await engine.timing();
    cacheLife("hours");
    if (!cohorts || typeof cohorts !== "object") return null;
    return { cohorts, next: next && typeof next === "object" ? next : {} };
  } catch {
    cacheLife("minutes");
    return null;
  }
}
