"""
Turn USCIS's premium processing files into src/lib/uscis-premium-data.json: how many premium
processing requests (Form I-907) came in each quarter for each form, split into those filed with
a new petition and upgrades of one already pending.

Usage: python3 -I scripts/uscis-premium-to-json.py <folder>

The folder holds one file per quarter of "Form I-907, Request for Premium Processing Service By
Underlying Form Number and Request Type" (i907_premium_processing_fy<YYYY>_q<N>….xlsx) from
https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data . Keep the same
six quarters as the all-forms file. Counts only. See docs/uscis-quarterly-refresh.md.
"""
import json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-premium-data.json")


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
    return int(round(float(text))) if re.fullmatch(r"-?\d+(\.\d+)?", text) else None


def main(folder):
    quarters = {}
    for name in sorted(os.listdir(folder)):
        m = re.match(r"i907_premium_processing_fy(\d{4})_q(\d).*\.xlsx$", name)
        if not m:
            continue
        forms = {}
        for r in first_sheet(os.path.join(folder, name)):
            if len(r) >= 5 and re.fullmatch(r"[A-Z]+-\d{3}[A-Z]?", r[0]):
                # [filed with the petition, upgrade of a pending one]
                forms[r[0]] = [count(r[2]), count(r[3])]
        quarters[f"FY{m.group(1)} Q{m.group(2)}"] = forms
        print(f"FY{m.group(1)} Q{m.group(2)}: {', '.join(f'{k} {sum(n or 0 for n in v):,}' for k, v in forms.items())}")
    data = {"source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data", "quarters": dict(sorted(quarters.items()))}
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"{len(quarters)} quarters -> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
