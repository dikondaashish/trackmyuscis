"use client";

import { track } from "@vercel/analytics";

// Fixed labels only. No dates, form values, receipt numbers, results or user identifiers.
export function toolUsed(tool: "premium" | "stem" | "milestones" | "india") {
  try {
    track("Tool used", { tool });
  } catch {
    // A blocked analytics script must never prevent a calculation.
  }
}
