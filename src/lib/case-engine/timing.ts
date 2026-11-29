import { cacheLife } from "next/cache";
import { caseEngineEnabled, engine, type EngineCohort } from "@/lib/case-engine/client";

/**
 * How long real cases took, by kind, from the case engine: day-by-day counts only. Read at
 * most about once an hour; null when the engine is off or didn't answer (the page then
 * falls back to USCIS's posted time).
 */
export async function engineTiming(): Promise<Record<string, EngineCohort> | null> {
  "use cache";
  if (!caseEngineEnabled()) {
    cacheLife("minutes");
    return null;
  }
  try {
    const { cohorts } = await engine.timing();
    cacheLife("hours");
    return cohorts && typeof cohorts === "object" ? cohorts : null;
  } catch {
    cacheLife("minutes");
    return null;
  }
}
