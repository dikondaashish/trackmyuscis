import test from "node:test";
import assert from "node:assert/strict";
import { addBusinessDays, businessDaysBetween, calendarDay, excludedDay, optWindow, DAY_MS } from "../../src/lib/filing-calendar.ts";
const day = (iso: string) => calendarDay(iso)!;

test("reject malformed, overflow and impossible dates", () => {
  for (const date of ["", "2026-02-29", "2026-04-31", "2026-13-31", "2026-12-18T00:00"]) {
    assert.equal(optWindow("stem", date, day("2026-12-18")), null);
  }
});

test("STEM extension counts calendar days after expiry including leap day", () => {
  const r = optWindow("stem","2026-07-01",day("2026-12-18"))!;
  assert.equal(r.end, day("2026-12-28"));
  assert.equal(r.remaining, 10);
  assert.equal(optWindow("stem","2027-12-31",day("2028-06-28"))!.remaining, 0);
  assert.equal(optWindow("stem","2027-12-31",day("2028-06-29"))!.remaining, -1);
  assert.equal(r.end - r.start, 180 * DAY_MS);
});

test("premium count excludes the start, weekends, observed holidays and extra closures", () => {
  assert.equal(addBusinessDays(day("2026-11-20"),4),day("2026-11-27"));
  assert.equal(addBusinessDays(day("2026-12-23") + 3600000,1),day("2026-12-28"));
  assert.equal(addBusinessDays(day("2026-12-23"),1),day("2026-12-28"));
  assert.equal(addBusinessDays(day("2027-12-30"),1),day("2028-01-03"));
  assert.equal(excludedDay(day("2027-06-18")), "Federal closure");
  assert.equal(excludedDay(day("2027-07-05")), "Federal closure");
  assert.equal(excludedDay(day("2026-12-19")), "Weekend");
  const r = optWindow("premium","2026-12-18",day("2026-12-21"))!;
  assert.equal(r.end,day("2027-02-04"));
  assert.equal(r.remaining,29);
  assert.equal(businessDaysBetween(r.start,r.end),30);
  assert.equal(businessDaysBetween(r.end,r.end),0);
});
