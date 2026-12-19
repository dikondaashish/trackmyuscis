"""
Turn USCIS's count of approved family-based I-130s awaiting a visa into
src/lib/uscis-i130-awaiting-data.json, so a family preference case can see how many approved
petitions in its category and country are waiting for a visa number.

Usage: python3 -I scripts/uscis-i130-awaiting-to-json.py <i130_awaiting_a_visa_availability_fy<YYYY>_q<N>….xlsx>

The file is "Form I-130, (Awaiting Visa Availability)" on
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data . One row per
country of birth (China, India, Mexico, Philippines, rest of the world), one column per family
preference (F1, F2A, F2B, F3, F4). Principal beneficiaries only. Counts only.
See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-i130-awaiting-data.json")
MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
COUNTRIES = {"china": "china", "india": "india", "mexico": "mexico", "philippines": "philippines", "rest of the world": "row", "total": "total"}


def first_sheet(path):
    z = zipfile.ZipFile(path)
    strings = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            strings.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    target = rels[wb.find("m:sheets", NS)[0].get("{%s}id" % NS["r"])].lstrip("/")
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
    return rows


def count(text):
    text = (text or "").replace(",", "").strip()
    if text == "-":
        return 0
    return int(round(float(text))) if re.fullmatch(r"-?\d+(\.\d+)?", text) else None


def main(path):
    rows = first_sheet(path)
    as_of = bulletin = None
    for r in rows:
        line = " ".join(r)
        m = re.search(r"(?:As of|Through) (\w+) (\d{1,2}), (\d{4})", line)  # "Through …" from FY2026 Q4
        if m and not as_of:
            as_of = f"{m.group(3)}-{MONTHS.index(m.group(1).lower()) + 1:02d}-{int(m.group(2)):02d}"
            label = f"{m.group(1)} {int(m.group(2))}, {m.group(3)}"
        m = re.search(r"based on (\w+ \d{4}) Visa Bulletin", line)
        if m:
            bulletin = m.group(1)
    if not as_of:
        sys.exit("No 'As of …' or 'Through …' line found.")

    header = next(r for r in rows if r and r[0].startswith("Beneficiary"))
    codes = [re.match(r"(F\d[AB]?|TOTAL)", h.strip()).group(1) for h in header[1:] if h.strip()]
    out = {}
    for r in rows:
        key = COUNTRIES.get(r[0].strip().lower()) if r else None
        if key and len(r) > len(codes):
            out[key] = {c: count(v) for c, v in zip(codes, r[1:]) if c != "TOTAL"}
    data = {
        "source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
        "asOf": as_of,
        "label": label,
        "bulletin": bulletin,
        "rows": out,
    }
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"{label} (visa bulletin {bulletin}): {sorted(out)} x {[c for c in codes if c != 'TOTAL']} -> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
