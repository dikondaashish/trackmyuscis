"""
Turn USCIS's per-form quarterly files into src/lib/uscis-detail-data.json, so a case page can show
the numbers for its own kind of petition instead of the whole form.

Usage: python3 -I scripts/uscis-detail-to-json.py <folder>

The folder holds the newest file and last year's fourth-quarter file of each of these, from
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data :
  - "Nonimmigrant Worker Petitions by Case Status and Request for Evidence (RFE)"
    (i129_quarterly_request_for_evidence_fy<YYYY>_q<N>….xlsx): Form I-129 by classification
    (H-1B, L-1, O, P, R-1, TN, H-2A, H-2B), by month, with how many decisions had an RFE.
  - "Form I-140 by Fiscal Year, Quarter and Case Status" (i140_fy<YYYY>_q<N>….xlsx): Form I-140
    by preference (EB-1A … EB-3 other workers), by quarter.
  - "Deferred Action for Childhood Arrivals (DACA) Quarterly Report"
    (daca_performance_data_fy<YYYY>_q<N>….xlsx): Form I-821D, initial and renewal, by quarter.
Only counts are kept. Quarters are keyed like "FY2026 Q1" so they line up with
uscis-quarterly-data.json. See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-detail-data.json")
MONTH_Q = {"october": 1, "november": 1, "december": 1, "january": 2, "february": 2, "march": 2, "april": 3, "may": 3, "june": 3, "july": 4, "august": 4, "september": 4}
# Sheet name endings in the I-129 file to our keys.
I129_SHEETS = {"h1b": "h1b", "h2a": "h2a", "h2b": "h2b", "blanket_l": "blanketl", "l1a": "l1a", "l1b": "l1b", "o": "o", "p": "p", "r1": "r1", "tn": "tn"}
I140_ROWS = {"(E11)": "E11", "(E12)": "E12", "(E13)": "E13", "(E21)": "E21", "(NIW)": "NIW", "(E31)": "E31", "(E32)": "E32", "(EW3)": "EW3"}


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
    return int(round(float(text))) if re.fullmatch(r"-?\d+(\.\d+)?(E-?\d+)?", text) else None


def file_quarter(name):
    m = re.search(r"fy(\d{4})_q(\d)", name)
    return (int(m.group(1)), int(m.group(2))) if m else None


def files(folder, prefix):
    """Files starting with prefix, oldest quarter first, so newer files overwrite older counts."""
    found = [(file_quarter(f), os.path.join(folder, f)) for f in os.listdir(folder) if f.startswith(prefix) and f.endswith(".xlsx")]
    return [p for q, p in sorted(found) if q]


def i129(folder):
    """{classification: {quarter id: [received, approved, denied, pending, decided, decided with RFE, approved after RFE]}}."""
    out = {}
    for path in files(folder, "i129_quarterly_request_for_evidence_"):
        for name, rows in book(path):
            key = I129_SHEETS.get(re.sub(r"^i129_fy\d+q\d_", "", name.lower()))
            if not key:
                continue
            title = re.sub(r"\s+", " ", rows[0][0]) if rows else ""
            quarters, fy = {}, None
            for r in rows:
                if len(r) < 11:
                    continue
                if re.fullmatch(r"\d{4}", r[0]):
                    fy = int(r[0])
                q = MONTH_Q.get(r[1].lower())
                if not fy or not q or count(r[2]) is None:
                    continue
                qid = f"FY{fy} Q{q}"
                received, approved, denied, pending, decided, rfe, rfe_approved = (count(r[i]) for i in (2, 3, 4, 6, 5, 8, 10))
                if qid not in quarters:
                    quarters[qid] = [0, 0, 0, None, 0, 0, 0]
                t = quarters[qid]
                for i, n in ((0, received), (1, approved), (2, denied), (4, decided), (5, rfe), (6, rfe_approved)):
                    t[i] += n or 0
                t[3] = pending  # Waiting at the end of the quarter: the last month's count.
            entry = out.setdefault(key, {"title": title, "q": {}})
            entry["title"] = title
            entry["q"].update(quarters)
    return out


def i140(folder):
    """{preference: {quarter id: [received, approved, denied, pending]}}."""
    out = {}
    for path in files(folder, "i140_fy"):
        fy, last = file_quarter(os.path.basename(path))
        name, rows = book(path)[0]
        for r in rows:
            key = next((v for k, v in I140_ROWS.items() if r and r[0].endswith(k)), None)
            if not key or len(r) < 17:
                continue
            entry = out.setdefault(key, {"title": re.sub(r"\s+", " ", r[0]), "q": {}})
            for q in range(1, last + 1):
                cells = [count(c) for c in r[1 + (q - 1) * 4 : 5 + (q - 1) * 4]]
                if any(c is not None for c in cells):
                    entry["q"][f"FY{fy} Q{q}"] = cells
    return out


def daca(folder):
    """{"initial" | "renewal": {quarter id: [received, approved, denied, pending]}}."""
    out = {"initial": {}, "renewal": {}}
    for path in files(folder, "daca_performance_data_"):
        fy, _ = file_quarter(os.path.basename(path))
        for name, rows in book(path):
            if "quarter" not in name.lower():
                continue
            for r in rows:
                m = re.match(r"Q(\d)\..*\b(Initial|Renewal)$", r[0] if r else "")
                if m and len(r) >= 7:
                    # Received (accepted at the lockbox), approved, denied, pending.
                    out[m.group(2).lower()][f"FY{fy} Q{m.group(1)}"] = [count(r[1]), count(r[4]), count(r[5]), count(r[6])]
    return out


def main(folder):
    data = {
        "source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
        "i129": i129(folder),
        "i140": i140(folder),
        "daca": daca(folder),
    }
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    for part in ("i129", "i140", "daca"):
        rows = data[part]
        quarters = sorted({q for r in rows.values() for q in (r["q"] if "q" in r else r)})
        print(f"{part}: {len(rows)} rows, {quarters[0] if quarters else '-'} to {quarters[-1] if quarters else '-'}")
    print(f"-> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
