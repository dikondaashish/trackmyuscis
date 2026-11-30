"""
Turn USCIS's field office files into src/lib/uscis-office-data.json, so a case page can show the
quarter's numbers for the office the owner says handles the case.

Usage: python3 -I scripts/uscis-offices-to-json.py <folder>

The folder holds the newest quarter of these three files, from
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data :
  - "Form N-400, Application for Naturalization, by Category of Naturalization, Case Status, and
    USCIS Field Office Location" (n400_performance_data_fy<YYYY>_q<N>….xlsx)
  - "I-130, Petition for Alien Relative, by Category, Case Status, and USCIS Field Office or
    Service Center Location" (i130_performance_data_fy<YYYY>_q<N>….xlsx)
  - "Application for Adjustment of Status (Form I-485) Quarterly Report"
    (i485_performance_data_fy<YYYY>_q<N>….xlsx)
Each row is an office (by its three-letter code) with received, approved, denied and pending for
each category. USCIS hides small counts with "D"; those are kept as null. Counts only.
See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-office-data.json")
QUARTER_LABEL = {1: ("Oct", "Dec", -1), 2: ("Jan", "Mar", 0), 3: ("Apr", "Jun", 0), 4: ("Jul", "Sep", 0)}
# File prefix -> (form, the categories in the order of the file's column groups, before the total).
FILES = {
    "n400_performance_data_": ("N-400", ["naturalization", "military"]),
    "i130_performance_data_": ("I-130", ["immediate", "other"]),
    "i485_performance_data_": ("I-485", ["family", "employment", "humanitarian", "other"]),
}


def first_sheet(path):
    """The first sheet's rows, as lists of cell text."""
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
    return int(round(float(text))) if re.fullmatch(r"-?\d+(\.\d+)?", text) else None


def groups(r, parts):
    """{category: [received, approved, denied, pending]} from columns 2 onwards, four per category."""
    return {p: [count(c) for c in (r[2 + i * 4 : 6 + i * 4] + [""] * 4)[:4]] for i, p in enumerate(parts)}


def main(folder):
    out, quarter = {}, None
    for prefix, (form, parts) in FILES.items():
        names = sorted(f for f in os.listdir(folder) if f.startswith(prefix) and f.endswith(".xlsx"))
        if not names:
            sys.exit(f"No {prefix}… file in {folder}")
        name = names[-1]
        m = re.search(r"fy(\d{4})_q(\d)", name)
        q = (int(m.group(1)), int(m.group(2)))
        if quarter and q != quarter:
            sys.exit(f"{name} is for FY{q[0]} Q{q[1]}, the other files for FY{quarter[0]} Q{quarter[1]}.")
        quarter = q
        offices, total = {}, None
        for r in first_sheet(os.path.join(folder, name)):
            if len(r) < 2 + 4 * len(parts):
                continue
            if r[0].lower() in ("total", "grand total"):
                total = groups(r, parts)
            elif re.fullmatch(r"[A-Z]{3}", r[1]):
                g = groups(r, parts)
                # Offices with nothing at all (closed or not yet open) say nothing useful.
                if any(n for v in g.values() for n in v if n):
                    offices[r[1]] = g
        out[form] = {"total": total, "offices": offices}
        print(f"{form}: {len(offices)} offices from {name}")

    fy, n = quarter
    start, end, shift = QUARTER_LABEL[n]
    data = {
        "source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
        "quarter": f"FY{fy} Q{n}",
        "label": f"{start}–{end} {fy + shift}",
        "forms": out,
    }
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"{data['label']} -> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
