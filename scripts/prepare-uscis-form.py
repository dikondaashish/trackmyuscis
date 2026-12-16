"""
Prepare an official USCIS form PDF for the form fill (see docs/form-fill-plan.md).

USCIS PDFs come encrypted (no password to open; the form's own permissions allow filling the
fields), with an Adobe XFA layer and Adobe JavaScript. pdf-lib can't open encrypted files, Adobe
Reader shows the XFA layer instead of our answers, and the scripts can reset fields. So once per
edition, this writes a copy that is:
  - decrypted (nothing else on the page changes),
  - without the XFA layer,
  - without document, page and field JavaScript,
  - without Adobe's usage-rights signature (/Perms), which a filled copy would break.

Run it with pikepdf installed (pip install pikepdf), on the PDF downloaded from uscis.gov:
    python3 scripts/prepare-uscis-form.py i-765.pdf src/assets/forms/i-765-08-21-25.pdf
Then check the field map and its test (tests/form-fill) against the new file.
"""

import sys

import pikepdf


def strip_actions(obj):
    for key in ("/AA", "/A"):
        if key in obj:
            action = obj[key]
            # Keep plain links (the "USPS ZIP Code Lookup" link is a /URI action); drop scripts.
            if key == "/A" and action.get("/S") == "/URI":
                continue
            del obj[key]


def main(src, dst):
    pdf = pikepdf.open(src)
    acro = pdf.Root.get("/AcroForm")
    if acro is None:
        sys.exit("No form fields in this PDF.")
    if "/XFA" in acro:
        del acro["/XFA"]
    acro.NeedAppearances = False
    # Adobe's "extended features" signature stops matching once the form is filled.
    for key in ("/OpenAction", "/AA", "/Perms"):
        if key in pdf.Root:
            del pdf.Root[key]
    if "/Names" in pdf.Root and "/JavaScript" in pdf.Root.Names:
        del pdf.Root.Names["/JavaScript"]
    for page in pdf.pages:
        strip_actions(page.obj)
        for annot in page.obj.get("/Annots", []):
            strip_actions(annot)

    def walk(fields):
        for f in fields:
            strip_actions(f)
            if "/Kids" in f:
                walk(f.Kids)

    walk(acro.Fields)
    pdf.save(dst, encryption=False)
    print(f"Wrote {dst}: {len(pdf.pages)} pages, encryption, XFA and scripts removed.")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
