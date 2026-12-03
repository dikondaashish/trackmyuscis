#!/usr/bin/env python3
"""
Builds src/lib/civics-data.json from USCIS's official civics test lists.

  pdftotext -layout 2025-Civics-Test-128-Questions-and-Answers.pdf q2025.txt
  pdftotext -layout OoC_100_Questions_2008_Civics_Test_V1.pdf q2008.txt
  python3 -I scripts/civics-questions.py q2025.txt q2008.txt reading_vocab.txt writing_vocab.txt <YYYY-MM-DD read>

Sources (uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test):
  - 128 Civics Questions and Answers (2025 version), M-1778 (09/25)
  - Civics Questions and Answers (2008 version), rev. 08/21
  - Reading and Writing Vocabulary for the Naturalization Test, rev. 07/14 (text-only versions)

Answers that change with elections and appointments are not in the PDFs (2025) or are out of date
(2008). They come from USCIS "Check for Test Updates" (uscis.gov/citizenship/testupdates), copied
into CURRENT below. Update CURRENT whenever that page changes, then rerun.

The script refuses anything it can't read: a question count other than 128 or 100, a 65/20 count
other than 20, a question with no answer, or a CURRENT entry whose question text doesn't match.
"""
import json
import re
import sys

# From uscis.gov/citizenship/testupdates (last updated 09/18/2025), read 2026-12-02.
# Keyed by test, then question number: (words the question must contain, answers).
CURRENT = {
    "2025": {
        30: ("Speaker of the House", ["Mike Johnson", "Johnson", "James Michael Johnson (birth name)"]),
        38: ("President of the United States now", ["Donald J. Trump", "Donald Trump", "Trump"]),
        39: ("Vice President of the United States now", ["JD Vance", "Vance"]),
        57: ("Chief Justice of the United States now", ["John Roberts", "John G. Roberts, Jr.", "Roberts"]),
    },
    "2008": {
        28: ("President of the United States now", ["Donald J. Trump", "Donald Trump", "Trump"]),
        29: ("Vice President of the United States now", ["JD Vance", "Vance"]),
        39: ("How many justices are on the Supreme Court", ["nine (9)"]),
        40: ("Chief Justice of the United States now", ["John Roberts", "John G. Roberts, Jr."]),
        46: ("political party of the President now", ["Republican (Party)"]),
        47: ("Speaker of the House of Representatives now", ["Mike Johnson", "Johnson", "James Michael Johnson (birth name)"]),
    },
}

QUESTION = re.compile(r"^\s*(\d{1,3})\.\s+(.*)$")
BULLET = re.compile(r"^\s*[•▪]\s*(.*)$")
SUBSECTION = re.compile(r"^\s*([A-C]): (.+?)\s*$")
SECTION = re.compile(r"^\s*([A-Z][A-Z ]{6,}[A-Z])\s*$")
NOISE = re.compile(
    r"(\d+ of 19\s+uscis\.gov/citizenship|^\s*-\d+-\s+www\.uscis\.gov|^\s*M-1778|^\s*\(rev\.|"
    r"^\*\s*\x07?\s*If you are 65|^\s+may study just the questions)"
)


def clean(s: str) -> str:
    s = s.replace("\x07", "").replace("\t", " ").replace("’", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip()


def parse(path: str, expected: int, year: str):
    lines = open(path, encoding="utf-8").read().splitlines()
    out, section, sub, cur, last = [], None, None, None, None
    started = False
    for raw in lines:
        if NOISE.search(raw) or not raw.strip():
            continue
        if m := SECTION.match(raw):
            started, section, sub = True, m.group(1).title(), None
            continue
        if not started:
            continue
        if m := SUBSECTION.match(raw):
            sub = clean(m.group(2))
            continue
        if m := QUESTION.match(raw):
            text = clean(m.group(2))
            star = text.endswith("*")
            cur = {"n": int(m.group(1)), "q": clean(text.rstrip("*")), "a": [], "star": star, "section": section, "topic": sub}
            out.append(cur)
            last = "q"
            continue
        if m := BULLET.match(raw):
            cur["a"].append(clean(m.group(1)))
            last = "a"
            continue
        if raw.strip() == "*" and last == "q":
            cur["star"] = True
            continue
        # A wrapped line belongs to whatever came just before it.
        if last == "a":
            cur["a"][-1] = clean(cur["a"][-1] + " " + raw)
        elif last == "q":
            text = clean(cur["q"] + " " + raw)
            cur["star"] = cur["star"] or text.endswith("*")
            cur["q"] = clean(text.rstrip("*"))
        else:
            sys.exit(f"{path}: can't place line {raw!r}")

    nums = [q["n"] for q in out]
    if nums != list(range(1, expected + 1)):
        sys.exit(f"{path}: expected questions 1-{expected}, got {len(nums)}")
    if sum(q["star"] for q in out) != 20:
        sys.exit(f"{path}: expected 20 questions marked for 65/20, got {sum(q['star'] for q in out)}")
    for q in out:
        if not q["a"]:
            sys.exit(f"{path}: question {q['n']} has no answer")
        q["varies"] = q["a"][0].startswith("Answers will vary")
        q["now"] = False
    for n, (must, answers) in CURRENT[year].items():
        q = out[n - 1]
        if must.lower() not in q["q"].lower():
            sys.exit(f"{path}: question {n} is {q['q']!r}, expected it to mention {must!r}")
        q["a"], q["now"] = answers, True
    for q in out:
        if any("testupdates" in a for a in q["a"]):
            sys.exit(f"{path}: question {q['n']} still points to the updates page")
    return out


def vocab(path: str):
    groups, cur = [], None
    for raw in open(path, encoding="cp1252").read().splitlines():
        s = raw.strip()
        if not s or s.startswith("(rev.") or "Vocabulary for the Naturalization Test" in s:
            continue
        if s[0] in "••":
            cur["words"].append(clean(s[1:]))
        elif s.isupper() or s.startswith("OTHER"):
            cur = {"group": s.title().replace("(Function)", "(function words)").replace("(Content)", "(content words)"), "words": []}
            groups.append(cur)
        else:
            sys.exit(f"{path}: can't place line {raw!r}")
    if not groups or not all(g["words"] for g in groups):
        sys.exit(f"{path}: no word groups found")
    return groups


def main():
    if len(sys.argv) != 6:
        sys.exit(__doc__)
    q2025, q2008, reading, writing, read = sys.argv[1:]
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", read):
        sys.exit("read date must be YYYY-MM-DD")
    data = {
        "checked": read,
        "tests": {"2025": parse(q2025, 128, "2025"), "2008": parse(q2008, 100, "2008")},
        "reading": vocab(reading),
        "writing": vocab(writing),
    }
    with open("src/lib/civics-data.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("2025:", len(data["tests"]["2025"]), "2008:", len(data["tests"]["2008"]), "reading groups:", len(data["reading"]), "writing groups:", len(data["writing"]))


if __name__ == "__main__":
    main()
