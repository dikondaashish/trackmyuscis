/** Stripe can schedule an end via cancel_at even with cancel_at_period_end false.
 * A later scheduled stop may still have renewals before it. These plans have one item. */
type Schedule = {
  cancel_at_period_end: boolean;
  cancel_at: number | null;
  items: { data: { current_period_end: number }[] };
};

export function renewalFields(sub: Schedule) {
  const end = sub.items.data[0]?.current_period_end;
  const stop = sub.cancel_at;
  const ending = sub.cancel_at_period_end || (stop != null && (!end || stop <= end));
  const date = ending && stop != null && (!end || stop <= end) ? stop : end;
  return {
    cancel_at_period_end: ending,
    current_period_end: date ? new Date(date * 1000).toISOString() : null,
  };
}

export function nextRenewal(dates: (string | null)[]) {
  return dates.filter((d): d is string => Boolean(d)).sort((a,b) => Date.parse(a) - Date.parse(b))[0] ?? null;
}
