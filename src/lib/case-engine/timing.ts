import { cache } from "react";
import { unstable_cache } from "next/cache";
import { caseEngineEnabled, engine, type EngineActivity, type EngineCohort, type EngineNext } from "@/lib/case-engine/client";

export type Timing = { cohorts: Record<string, EngineCohort>; next: Record<string, EngineNext>; activity: Record<string, EngineActivity> };

/**
 * The engine takes several seconds to work these numbers out, so the answer is kept in Next's
 * data cache, which outlives a request, a server instance and a deploy. (`"use cache"` keeps its
 * results in memory, and on serverless that memory is rarely the one the next request lands on:
 * every case page then waited for the engine.) After an hour the saved answer is still handed
 * out at once and a fresh one is fetched behind it, so only the very first reader ever waits.
 * A failed read throws, so it is never saved.
 */
const read = unstable_cache(
  async (): Promise<Timing> => {
    const { cohorts, next, activity } = await engine.timing();
    if (!cohorts || typeof cohorts !== "object") throw new Error("case engine sent no timing");
    return { cohorts, next: next && typeof next === "object" ? next : {}, activity: activity && typeof activity === "object" ? activity : {} };
  },
  ["case-engine-timing"],
  { revalidate: 60 * 60 },
);

/**
 * How long real cases took and where they went after each status, from the case engine:
 * counts, plus the received date, decision date and outcome of its newest decided cases.
 * About an hour old at most while people are using the site; null when the engine is off or
 * didn't answer (the page then falls back to USCIS's posted time). Asked once per request,
 * however many parts of the page use it.
 */
export const engineTiming = cache(async (): Promise<Timing | null> => {
  if (!caseEngineEnabled()) return null;
  try {
    return await read();
  } catch {
    return null;
  }
});
