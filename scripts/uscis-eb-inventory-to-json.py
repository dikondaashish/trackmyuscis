"""
Turn USCIS's inventory of pending employment-based I-485s into src/lib/uscis-eb-inventory-data.json,
so an employment-based I-485 case can see how many pending applications in its line have an
earlier priority date.

Usage: python3 -I scripts/uscis-eb-inventory-to-json.py <eb_inventory_<month>_<year>….xlsx>

The file is "Pending Applications for Employment-Based Preference Categories as of <date>" on
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data . One sheet per
country of chargeability (India has two: EB-2 and EB-3 cover older years). Each row is a preference
category, a visa status (a visa number is available now, or the case is waiting for one under the
visa bulletin USCIS used) and a priority-date month, with one column per priority-date year and one
for every year before them. USCIS hides small counts with "D"; those are kept as null. Counts only.
See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-eb-inventory-data.json")
MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
COUNTRIES = {"rest of the world": "row", "china": "china", "india": "india", "mexico": "mexico", "philippines": "philippines"}
# The code in brackets at the end of USCIS's category name to ours. Every EB-5 line is one "eb5".
PREFS = {"EB1": "eb1", "EB2": "eb2", "EB3": "eb3", "EW3": "ew3", "EB4": "eb4", "CRW": "crw", "EB5": "eb5"}


def book(path):
    """[(sheet name, rows)] for every sheet, each row a list of cell text."""
    z = zipfile.ZipFile(path)
    strings = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            strings.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    out = []
    for sheet in wb.find("m:sheets", NS):
        target = rels[sheet.get("{%s}id" % NS["r"])].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter("{%s}row" % NS["m"]):
            cells = {}
            for c in row.findall("m:c", NS):
                index = 0
                for ch in re.match(r"[A-Z]+", c.get("r")).group():
                    index = index * 26 + ord(ch) - 64
                v, kind = c.find("m:v", NS), c.get("t")
                if kind == "inlineStr":
                    value = "".join(x.text or "" for x in c.iter("{%s}t" % NS["m"]))
                elif v is None:
                    continue
                elif kind == "s":
                    value = strings[int(v.text)]
                else:
                    value = v.text
                cells[index - 1] = value.strip()
            if cells:
                rows.append([cells.get(i, "") for i in range(max(cells) + 1)])
        out.append((sheet.get("name"), rows))
    return out


def count(text):
    text = (text or "").replace(",", "").strip()
    if text == "-":
        return 0
    return int(round(float(text))) if re.fullmatch(r"-?\d+(\.\d+)?", text) else None


def add(a, b):
    """Add two counts where null means hidden: hidden plus anything stays hidden unless the other is 0."""
    if a is None or b is None:
        return a if b == 0 else b if a == 0 else None
    return a + b


def main(path):
    sheets = book(path)
    as_of = None
    for _, rows in sheets:
        for r in rows[:4]:
            m = re.search(r"As of (\w+) (\d{1,2}), (\d{4})", r[0] if r else "")
            if m:
                as_of = f"{m.group(3)}-{MONTHS.index(m.group(1).lower()) + 1:02d}-{int(m.group(2)):02d}"
                label = f"{m.group(1)} {int(m.group(2))}, {m.group(3)}"
    if not as_of:
        sys.exit("No 'As of …' line found.")

    # lines["india|eb2"] = {"before": first year with its own column, "prior": [available, waiting], "months": {"2013-04": [available, waiting]}}
    lines = {}
    for name, rows in sheets:
        header = next((r for r in rows if r and r[0] == "Country Of Chargeability"), None)
        if not header:
            continue
        years = [h.replace("Priority Date Year - ", "") for h in header[4:]]
        first = min(int(y) for y in years if y.isdigit())
        for r in rows:
            if len(r) < 4 + len(years) or r[3].lower() not in MONTHS:
                continue
            country = COUNTRIES.get(r[0].strip().lower())
            code = re.search(r"\((EB\d|EW3|CRW)\)\s*$", r[1])
            if not country or not code:
                continue
            key = f"{country}|{PREFS[code.group(1)]}"
            slot = 0 if r[2].lower().startswith("available") else 1
            month = MONTHS.index(r[3].lower()) + 1
            line = lines.setdefault(key, {"before": first, "prior": [0, 0], "months": {}})
            line["before"] = min(line["before"], first)
            for y, cell in zip(years, r[4:]):
                n = count(cell)
                if not y.isdigit():
                    # India's two sheets both have a "prior years" column; only the older one is before the other's years.
                    if first == line["before"]:
                        line["prior"][slot] = add(line["prior"][slot], n)
                    continue
                pair = line["months"].setdefault(f"{y}-{month:02d}", [0, 0])
                pair[slot] = add(pair[slot], n)

    # India EB-2 and EB-3 come from the older sheet only; drop the empty newer years so "prior" means what it says.
    for line in lines.values():
        line["months"] = {k: v for k, v in sorted(line["months"].items()) if v != [0, 0]}

    data = {"source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data", "asOf": as_of, "label": label, "lines": lines}
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    total = lambda l: sum(n or 0 for p in [l["prior"], *l["months"].values()] for n in p)
    print(f"{label}: {len(lines)} lines -> {os.path.normpath(OUT)}")
    for k in sorted(lines):
        print(f"  {k}: {total(lines[k]):,} pending (at least), years before {lines[k]['before']} grouped")


if __name__ == "__main__":
    main(sys.argv[1])
