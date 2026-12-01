import { cacheLife } from "next/cache";
import { caseEngineEnabled, engine, type EngineActivity, type EngineCohort, type EngineNext } from "@/lib/case-engine/client";

export type Timing = { cohorts: Record<string, EngineCohort>; next: Record<string, EngineNext>; activity: Record<string, EngineActivity> };

/**
 * How long real cases took and where they went after each status, from the case engine:
 * counts, plus the received date, decision date and outcome of its newest decided cases.
 * Read at most about once an hour; null when the engine is off or didn't answer (the page
 * then falls back to USCIS's posted time).
 */
export async function engineTiming(): Promise<Timing | null> {
  "use cache";
  if (!caseEngineEnabled()) {
    cacheLife("minutes");
    return null;
  }
  try {
    const { cohorts, next, activity } = await engine.timing();
    cacheLife("hours");
    if (!cohorts || typeof cohorts !== "object") return null;
    return { cohorts, next: next && typeof next === "object" ? next : {}, activity: activity && typeof activity === "object" ? activity : {} };
  } catch {
    cacheLife("minutes");
    return null;
  }
}
