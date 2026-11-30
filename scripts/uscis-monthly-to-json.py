"""
Turn USCIS's newest monthly processing report into src/lib/uscis-monthly-data.json for the case page.

Usage: python3 -I scripts/uscis-monthly-to-json.py <appropriation_requirement_<month>_<year>….csv>

The file is "FY22 Appropriations Reporting Requirement - Application Processing Data for <Month>,
<Year>" on https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data . USCIS
posts one a month, a few weeks after the month ends. It covers Forms I-130, I-360, I-485 (by type),
I-751, I-765 and N-400. The script keeps counts only: received, approved, denied, pending, pending
over six months and the average processing time in months. See docs/uscis-quarterly-refresh.md.
"""
import csv, json, os, re, sys

OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "uscis-monthly-data.json")
MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]


def number(text):
    text = (text or "").replace(",", "").strip()
    return float(text) if re.fullmatch(r"-?\d+(\.\d+)?", text) else None


def count(text):
    n = number(text)
    return None if n is None else int(round(n))


def main(path):
    with open(path, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))

    month = None
    for r in rows[:8]:
        m = re.search(r"For the Month of (\w+) (\d{4})", r[0] if r else "")
        if m and m.group(1).lower() in MONTHS:
            month = f"{m.group(2)}-{MONTHS.index(m.group(1).lower()) + 1:02d}"
            label = f"{m.group(1).capitalize()} {m.group(2)}"
    if not month:
        sys.exit("No 'For the Month of …' line found.")

    header = next(i for i, r in enumerate(rows) if r and r[0].strip() == "Form Number")
    out = {}
    for r in rows[header + 1 :]:
        if len(r) < 8 or not re.fullmatch(r"[A-Z]+-\d{3}[A-Z]?", r[0].strip()):
            continue
        form = r[0].strip()
        kind = re.search(r"\(([^)]+)\)\s*$", r[1])
        key = f"{form}|{kind.group(1).lower() if kind else 'all'}"
        out[key] = {
            "received": count(r[2]),
            "approved": count(r[3]),
            "denied": count(r[4]),
            "pending": count(r[5]),
            "pendingOver6": count(r[6]),
            "avgMonths": number(r[7]),
        }

    queried = next((r[0] for r in rows if r and r[0].startswith(("ELIS", "CLAIMS"))), "")
    data = {
        "source": "https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data",
        "month": month,
        "label": label,
        "queried": re.sub(r"^.*queried\s*", "", queried).strip(),
        "rows": out,
    }
    with open(OUT, "w") as f:
        json.dump(data, f, separators=(",", ":"))
        f.write("\n")
    print(f"{label}: {len(out)} rows -> {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main(sys.argv[1])
