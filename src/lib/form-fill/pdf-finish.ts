import { PDFDict, PDFHexString, PDFName, PDFString, type PDFDocument, type PDFFont } from "pdf-lib";

/**
 * The last step before a filled official form is saved, so Adobe Reader opens and edits it
 * without complaint (other readers don't mind either way). Server only.
 *
 * - The original file's Adobe "extended features" signature (/Perms, UR3 on the I-765) no longer
 *   matches once we've filled it, and Adobe Reader then warns that the document was changed and
 *   may lock its fields. So it goes, with the append-only flag that came with it.
 * - pdf-lib writes the font of every field it draws as "Helvetica" but doesn't list that font in
 *   the form's resources, where Adobe looks when someone clicks a field to type in it; it's added.
 * - pdf-lib leaves checkboxes with a placeholder font name; they get Zapf Dingbats back, which
 *   every form already lists as /ZaDb.
 */
export function finishForAdobe(doc: PDFDocument, font: PDFFont) {
  doc.catalog.delete(PDFName.of("Perms"));
  const acro = doc.getForm().acroForm.dict;
  acro.delete(PDFName.of("SigFlags"));

  const ctx = doc.context;
  let dr = acro.lookupMaybe(PDFName.of("DR"), PDFDict);
  if (!dr) {
    dr = ctx.obj({});
    acro.set(PDFName.of("DR"), dr);
  }
  let fonts = dr.lookupMaybe(PDFName.of("Font"), PDFDict);
  if (!fonts) {
    fonts = ctx.obj({});
    dr.set(PDFName.of("Font"), fonts);
  }
  fonts.set(PDFName.of(font.name), font.ref);

  const fix = (d: PDFDict) => {
    const da = d.get(PDFName.of("DA"));
    const text = da instanceof PDFString || da instanceof PDFHexString ? da.decodeText() : "";
    if (text.includes("/dummy__noop")) d.set(PDFName.of("DA"), PDFString.of(text.replace("/dummy__noop", "/ZaDb")));
  };
  for (const field of doc.getForm().getFields()) {
    fix(field.acroField.dict);
    for (const w of field.acroField.getWidgets()) fix(w.dict);
  }
}
