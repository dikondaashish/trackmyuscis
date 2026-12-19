"""
Turn USCIS's quarterly data files into src/lib/uscis-quarterly-data.json for the case page.

Usage: python3 -I scripts/uscis-quarterly-to-json.py <folder of .xlsx files>

The folder holds, for each quarter, the two files USCIS posts on
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data :
  quarterly_all_forms_fy<YYYY>_q<N>[_v1].xlsx              "Number of Service-wide Forms by Quarter, Form Status, and Processing Time"
  i765_application_for_employment_fy<YYYY>_q<N>[_v1].xlsx  "Form I-765 ... by Eligibility Category and Filing Type"
Keep the last six quarters. The script reads them with the standard library only, and stores
counts only: received, approved, denied and pending (and processing months for the forms).
See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-quarterly-data.json")
QUARTER_MONTHS = {1: ("10-01", "12-31", -1), 2: ("01-01", "03-31", 0), 3: ("04-01", "06-30", 0), 4: ("07-01", "09-30", 0)}


def sheet_rows(path):
    """The first sheet's rows, as lists of cell text."""
    z = zipfile.ZipFile(path)
    strings = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            strings.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    book = ET.fromstring(z.read("xl/workbook.xml"))
    rels = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    first = book.find("m:sheets", NS)[0]
    target = rels[first.get("{%s}id" % NS["r"])].lstrip("/")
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


def number(text):
    text = (text or "").replace(",", "").strip()
    if re.fullmatch(r"-?\d+(\.\d+)?", text):
        return float(text)
    return None


def count(text):
    n = number(text)
    return None if n is None else int(round(n))


def months(text):
    n = number(text)
    return None if n is None or n <= 0 else round(n, 1)


def quarter_of(name):
    m = re.search(r"fy(\d{4})_q(\d)", name)
    return (int(m.group(1)), int(m.group(2))) if m else None


def form_rows(rows):
    """{key: {form, title, row}} from the all-forms file. Form codes carry footnote digits (I-5269 is I-526, note 9)."""
    out = {}
    for r in rows:
        if len(r) < 8:
            continue
        m = re.fullmatch(r"([A-Z]+-\d{3}[A-Z]?)\d*", r[0])
        if not m or count(r[2]) is None:
            continue
        form, title = m.group(1), re.sub(r"\s+", " ", r[1])
        key = form + "|" + re.sub(r"[^a-z]", "", title.lower())
        # USCIS renamed the I-131 advance parole row in FY2026; keep one history for it.
        if form == "I-131" and "advance parole" in title.lower():
            key = "I-131|advanceparole"
        out[key] = {"form": form, "title": title, "q": [count(r[2]), count(r[3]), count(r[4]), count(r[6]), months(r[7])]}
    return out


def i765_rows(rows):
    """{code: {name, total, initial, renewal}} from the I-765 file: each a [received, approved, denied, pending]."""
    out = {}
    for r in rows:
        if len(r) < 22 or not re.fullmatch(r"[AC]\d+[A-Z0-9]*", r[0]):
            continue
        part = lambda start: [count(r[start + i]) for i in range(4)]
        out[r[0]] = {"name": re.sub(r"\s+", " ", r[1]), "total": part(18), "initial": part(2), "renewal": part(6)}
    return out


def main(folder):
    files = {}
    for name in os.listdir(folder):
        q = quarter_of(name)
        if not q or not name.endswith(".xlsx"):
            continue
        kind = "forms" if name.startswith("quarterly_all_forms") else "i765" if name.startswith("i765_application_for_employment") else None
        if kind:
            files.setdefault(q, {})[kind] = os.path.join(folder, name)
    quarters = sorted(q for q, f in files.items() if "forms" in f and "i765" in f)[-6:]
    if not quarters:
        sys.exit("No quarter has both files.")

    meta, forms, i765 = [], {}, {}
    for i, (fy, qn) in enumerate(quarters):
        start, end, shift = QUARTER_MONTHS[qn]
        year = fy + shift
        meta.append({"id": f"FY{fy} Q{qn}", "from": f"{year}-{start}", "to": f"{year}-{end}"})
        for key, row in form_rows(sheet_rows(files[(fy, qn)]["forms"])).items():
            entry = forms.setdefault(key, {"form": row["form"], "title": row["title"], "q": [None] * len(quarters)})
            entry["title"] = row["title"]
            entry["q"][i] = row["q"]
        for code, row in i765_rows(sheet_rows(files[(fy, qn)]["i765"])).items():
            entry = i765.setdefault(code, {"name": row["name"], "q": [None] * len(quarters)})
            entry["name"] = row["name"]
            entry["q"][i] = row["total"]
            if i == len(quarters) - 1:
                entry["initial"], entry["renewal"] = row["initial"], row["renewal"]

    # Until FY2026 Q3 some I-765 codes carried a footnote digit (A185 is A18, note 5; C086 is C08,
    # note 6). From FY2026 Q4 USCIS dropped it. Keep one history per category, under the current code:
    # join an old code into the new one when the new code plus one digit is the old code and the two
    # never hold the same quarter. Real sub-codes such as C031 are kept, as they still appear.
    for new in [c for c in i765 if re.fullmatch(r"[AC]\d\d", c)]:
        olds = [c for c in i765 if len(c) == len(new) + 1 and c.startswith(new) and c[-1].isdigit()]
        if len(olds) != 1:
            continue
        old = i765[olds[0]]
        if any(a is not None and b is not None for a, b in zip(old["q"], i765[new]["q"])):
            continue
        i765[new]["q"] = [b if b is not None else a for a, b in zip(old["q"], i765[new]["q"])]
        for k in ("initial", "renewal"):
            if k not in i765[new] and k in old:
                i765[new][k] = old[k]
        del i765[olds[0]]

    data = {
        "source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
        "quarters": meta,
        "forms": forms,
        "i765": i765,
    }
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"{len(quarters)} quarters ({meta[0]['id']} to {meta[-1]['id']}), {len(forms)} form rows, {len(i765)} I-765 categories -> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
