"use client";

import { track } from "@vercel/analytics";

// Fixed stages only. Never pass an input, error message, identity or case to analytics.
type Step = "Add later" | "Save case" | "Email started" | "Email submitted" | "Code requested" |
  "Email verified" | "Google popup returned" | "Google redirect" | "Google authenticated" |
  "Email error" | "Code error" | "Google error";

export function signupStep(step: Step) {
  try {
    if (typeof window === "undefined" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
    track("Signup step", { step });
  } catch {
    // Analytics failures must never interrupt registration.
  }
}
