/** The statuses a person can pick under the logo in the dashboard. Saved in user_metadata.visa_status. */
export const VISA_STATUSES = [
  { value: "f1", label: "F-1 student" },
  { value: "f1-opt", label: "F-1 OPT" },
  { value: "f1-stem-opt", label: "F-1 STEM OPT" },
  { value: "h1b", label: "H-1B" },
  { value: "h4", label: "H-4" },
  { value: "l1", label: "L-1" },
  { value: "o1", label: "O-1" },
  { value: "gc-pending", label: "Green card pending" },
  { value: "gc-holder", label: "Green card holder" },
  { value: "other", label: "Other" },
] as const;

export type VisaStatus = (typeof VISA_STATUSES)[number]["value"];

export function asVisaStatus(value: unknown): VisaStatus | null {
  return VISA_STATUSES.some((s) => s.value === value) ? (value as VisaStatus) : null;
}
