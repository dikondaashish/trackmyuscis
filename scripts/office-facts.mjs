// Builds src/lib/office-facts-data.json from USCIS's field office locator file.
//
//   node scripts/office-facts.mjs <field_office_by_zip.csv> <YYYY-MM-DD of the file>
//
// The CSV is the file the locator on https://www.uscis.gov/about-us/find-a-uscis-office/field-offices
// loads (one row per ZIP code: its county, city and the field office that serves it). Download it
// from the URL that page requests; the date is in the file name. See docs/processing-times-refresh.md.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [csvPath, fileDate] = process.argv.slice(2);
if (!csvPath || !/^\d{4}-\d{2}-\d{2}$/.test(fileDate ?? "")) {
  console.error("Usage: node scripts/office-facts.mjs <field_office_by_zip.csv> <YYYY-MM-DD>");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "src/lib/processing-times-data");
const snapshot = readdirSync(dataDir).filter((f) => f.endsWith(".json")).sort().at(-1);
const forms = JSON.parse(readFileSync(join(dataDir, snapshot), "utf8")).forms;

/** Same rule as officeSlug() in src/lib/processing-times.ts. */
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Processing-times office name → locator office code, where the two files name the office differently. */
const CODE_FOR = {
  "Agana GU": "AGA",
  "Cranbury NJ": "NJC",
  "Fort Myers FL": "OFM",
  "Harlingen TX": "HLG",
  "Minneapolis-St. Paul MN": "SPM",
  "New York City NY": "NYC",
  "Raleigh NC": "RAL",
  "Washington DC": "WAS",
};

/** Spellings the locator file shortens or strips. */
const FIX = { "Federated States of Micro": "Federated States of Micronesia", "Prince Georges": "Prince George's", "Saint Marys": "St. Mary's", "Queen Annes": "Queen Anne's" };

function parseLine(line) {
  const out = [];
  let cell = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      out.push(cell);
      cell = "";
    } else cell += ch;
  }
  out.push(cell);
  return out.map((c) => c.trim());
}

const lines = readFileSync(csvPath, "utf8").replace(/^﻿/, "").split(/\r?\n/).filter(Boolean);
const head = parseLine(lines[0]);
const col = (name) => {
  const i = head.indexOf(name);
  if (i < 0) throw new Error(`Column ${name} is missing from the file`);
  return i;
};
const C = Object.fromEntries(
  ["IsRetired", "State", "County", "City", "FieldOfficeDesignation", "FieldOfficeName", "FieldOfficeStreetAddress", "FieldOfficeCity", "FieldOfficeState", "FieldOfficeZipCode", "DistrictName"].map((n) => [n, col(n)]),
);

const offices = {};
for (const line of lines.slice(1)) {
  const r = parseLine(line);
  if (r.length !== head.length) throw new Error(`Unexpected row: ${line}`);
  if (r[C.IsRetired] === "TRUE") continue;
  const code = r[C.FieldOfficeDesignation];
  const o = (offices[code] ??= {
    code,
    name: r[C.FieldOfficeName],
    street: r[C.FieldOfficeStreetAddress].replace(/\s+/g, " "),
    city: r[C.FieldOfficeCity],
    state: r[C.FieldOfficeState],
    zip: r[C.FieldOfficeZipCode].padStart(5, "0"),
    district: r[C.DistrictName],
    zips: 0,
    counties: {},
    cities: {},
  });
  o.zips++;
  const county = `${FIX[r[C.County]] ?? r[C.County]}|${r[C.State]}`;
  o.counties[county] = (o.counties[county] ?? 0) + 1;
  // Skips postal-only entries such as "Parcel Return Service".
  if (!/\b(service|facility)\b/i.test(r[C.City])) {
    const city = `${r[C.City]}|${r[C.State]}`;
    o.cities[city] = (o.cities[city] ?? 0) + 1;
  }
}

const byNameState = Object.fromEntries(Object.values(offices).map((o) => [`${o.name} ${o.state}`, o.code]));
const ranked = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

// Every office that has a page: any category reported office by office.
const names = new Set();
for (const categories of Object.values(forms))
  for (const c of categories) {
    const local = c.offices.filter((x) => !/^All Field Offices$|Service Center|National Benefits Center/i.test(x.name));
    if (local.length > 8) local.forEach((x) => names.add(x.name));
  }

const out = {};
const missing = [];
for (const name of [...names].sort()) {
  const o = offices[CODE_FOR[name] ?? byNameState[name]];
  if (!o) {
    missing.push(name);
    continue;
  }
  const counties = ranked(o.counties);
  const states = {};
  for (const [key] of counties) states[key.split("|")[1]] = (states[key.split("|")[1]] ?? 0) + 1;
  out[slug(name)] = {
    code: o.code,
    // The locator's own name for the office, which can differ from the processing-times name.
    name: o.name,
    street: o.street,
    city: o.city,
    state: o.state,
    zip: o.zip,
    district: o.district,
    zips: o.zips,
    countyCount: counties.length,
    // Most counties first.
    states: Object.entries(states).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    // Every county when there are 12 or fewer; otherwise the 10 with the most ZIP codes. "Name|ST".
    counties: (counties.length <= 12 ? counties : counties.slice(0, 10)).map(([key]) => key),
    // The 5 places with the most ZIP codes. "Name|ST".
    cities: ranked(o.cities).slice(0, 5).map(([key]) => key),
  };
}

if (missing.length) {
  console.error(`No locator office for: ${missing.join(", ")}. Add them to CODE_FOR.`);
  process.exit(1);
}

const target = join(root, "src/lib/office-facts-data.json");
writeFileSync(target, `${JSON.stringify({ source: fileDate, offices: out }, null, 1)}\n`);
console.log(`${Object.keys(out).length} offices from ${snapshot} written to ${target}`);
