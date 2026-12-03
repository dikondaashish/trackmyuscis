#!/usr/bin/env python3
"""
Keep src/lib/visa-bulletin-data.json: every Visa Bulletin cut-off date since January 2023, which
the priority date checker (/visa-bulletin) reads.

travel.state.gov blocks automated reads, so each month open the new bulletin in a normal browser,
save it ("Save Page As… > Webpage, HTML Only") and run:

    python3 scripts/visa-bulletin-history.py add <saved bulletin.html> <YYYY-MM> <YYYY-MM-DD read on>

It reads all four charts (family and employment, final action and dates for filing), appends the
month and sets `checked`. Nothing is estimated: a chart, row or cell it can't read stops it with an
error, and so does a month that isn't the one after the newest month in the file. Then update
USCIS_CHART in src/lib/visa-bulletin.ts from USCIS's filing-charts page (see
docs/visa-bulletin-refresh.md).

`from-dump` rebuilt the file once from a compact dump of the 48 bulletins (January 2023 to
December 2026) read in Chrome on 2026-12-02; it is kept so that read can be repeated.
"""
import html
import json
import os
import re
import sys

OUT = os.path.join(os.path.dirname(__file__), "..", "src", "lib", "visa-bulletin-data.json")
COUNTRIES = ["row", "china", "india", "mexico", "philippines"]
CATEGORIES = ["F1", "F2A", "F2B", "F3", "F4", "EB1", "EB2", "EB3", "EW3", "EB4", "SR", "EB5U", "EB5R", "EB5H", "EB5I"]
MONTHS = {m: i + 1 for i, m in enumerate("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split())}


def category(label):
    label = label.strip()
    if re.fullmatch(r"F(1|2A|2B|3|4)", label):
        return label
    for pattern, code in [
        (r"^1st", "EB1"), (r"^2nd", "EB2"), (r"^3rd", "EB3"), (r"^Other Workers", "EW3"), (r"^4th", "EB4"),
        (r"^Certain Religious", "SR"), (r"^5th Unreserved", "EB5U"), (r"Rural", "EB5R"),
        (r"High Unemployment", "EB5H"), (r"Infrastructure", "EB5I"),
    ]:
        if re.search(pattern, label):
            return code
    return None


def country(header):
    h = header.upper()
    if "ALL CHARGEABILITY" in h:
        return "row"
    if "SALVADOR" in h:
        return None  # The El Salvador, Guatemala and Honduras column some older charts had.
    for c in ["china", "india", "mexico", "philippines"]:
        if h.startswith(c.upper()):
            return c
    sys.exit(f"Unknown column {header!r}.")


def value(cell, where):
    v = re.sub(r"\s", "", cell).upper()
    if v in ("C", "U"):
        return v
    m = re.fullmatch(r"(\d\d)([A-Z]{3})(\d\d)", v)
    if m and m.group(2) in MONTHS:
        return f"20{m.group(3)}-{MONTHS[m.group(2)]:02d}-{m.group(1)}"
    sys.exit(f"Can't read {cell!r} in {where}. Fix the saved page or enter this month by hand.")


def tables(path):
    page = open(path, encoding="utf-8", errors="replace").read()
    out = []
    for table in re.findall(r"<table.*?</table>", page, re.S | re.I):
        rows = []
        for tr in re.findall(r"<tr.*?</tr>", table, re.S | re.I):
            cells = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", c))).strip() for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
            if cells:
                rows.append(cells)
        if len(rows) >= 6 and re.match(r"(family|employment)", rows[0][0], re.I):
            out.append(rows)
    return out


def read_bulletin(path):
    found = tables(path)
    family = [t for t in found if t[0][0].lower().startswith("family")]
    employment = [t for t in found if t[0][0].lower().startswith("employment")]
    if len(family) != 2 or len(employment) != 2:
        sys.exit(f"{path}: expected two family and two employment charts, found {len(family)} and {len(employment)}.")
    month = {"final": {}, "filing": {}}
    for table, chart in [(family[0], "final"), (family[1], "filing"), (employment[0], "final"), (employment[1], "filing")]:
        columns = [country(h) for h in table[0][1:]]
        for row in table[1:]:
            code = category(row[0])
            if code is None:
                sys.exit(f"{path}: unknown row {row[0]!r}.")
            if len(row) != len(table[0]):
                sys.exit(f"{path}: row {row[0]!r} has {len(row)} cells, the header has {len(table[0])}.")
            month[chart][code] = {c: value(v, f"{chart} {code} {c}") for c, v in zip(columns, row[1:]) if c}
    for chart in month:
        for code in CATEGORIES:
            if set(month[chart].get(code, {})) != set(COUNTRIES):
                sys.exit(f"{path}: {chart} chart is missing {code} or one of its countries.")
    return month


def load():
    return json.load(open(OUT, encoding="utf-8"))


def save(data):
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)
        f.write("\n")


def empty(checked):
    return {"checked": checked, "months": [], "final": {c: {k: [] for k in COUNTRIES} for c in CATEGORIES}, "filing": {c: {k: [] for k in COUNTRIES} for c in CATEGORIES}}


def append(data, ym, month):
    """Each line keeps only the months its cut-off changed: [[month, value], ...]."""
    data["months"].append(ym)
    for chart in ("final", "filing"):
        for code in CATEGORIES:
            for c in COUNTRIES:
                runs = data[chart][code][c]
                v = month[chart][code][c]
                if not runs or runs[-1][1] != v:
                    runs.append([ym, v])


def next_month(ym):
    y, m = map(int, ym.split("-"))
    return f"{y + m // 12}-{m % 12 + 1:02d}"


def cmd_add(path, ym, checked):
    data = load()
    if ym in data["months"]:
        sys.exit(f"{ym} is already in the file.")
    if ym != next_month(data["months"][-1]):
        sys.exit(f"The next month to add is {next_month(data['months'][-1])}, not {ym}.")
    append(data, ym, read_bulletin(path))
    data["checked"] = checked
    save(data)
    print(f"Added {ym}. The file now runs {data['months'][0]} to {ym}.")


def cmd_from_dump(path, checked):
    lines = open(path, encoding="utf-8").read().splitlines()
    head = lines[0].split()
    y, m = map(int, head[1].split("-"))
    months = []
    for _ in range(int(head[2])):
        months.append(f"{y}-{m:02d}")
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    series = {}
    for line in lines[1:]:
        chart, code, c, *runs = line.split()
        values, current = [], None
        points = {int(i): v for i, v in (r.split(":") for r in runs)}
        for i in range(len(months)):
            current = points.get(i, current)
            values.append(current if current in ("C", "U") else f"20{current[:2]}-{current[2:4]}-{current[4:]}")
        series[({"fa": "final", "df": "filing"}[chart], code, c)] = values
    data = empty(checked)
    for i, ym in enumerate(months):
        month = {"final": {}, "filing": {}}
        for (chart, code, c), values in series.items():
            month[chart].setdefault(code, {})[c] = values[i]
        append(data, ym, month)
    save(data)
    print(f"Wrote {len(months)} months, {months[0]} to {months[-1]}.")


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) == 4 and args[0] == "add":
        cmd_add(*args[1:])
    elif len(args) == 3 and args[0] == "from-dump":
        cmd_from_dump(*args[1:])
    else:
        sys.exit(__doc__)
