import { PDFDocument, StandardFonts } from "pdf-lib";
import type { FormValues } from "./i765.ts";
import { finishForAdobe } from "./pdf-finish.ts";

/**
 * Writes the answers into the prepared official PDF (see scripts/prepare-uscis-form.py) and
 * returns the filled file. Server only. Runs in memory: nothing is saved or logged, because the
 * values can include a Social Security number.
 *
 * The fields stay editable, so a person can fix a typo in their PDF reader. The signature and
 * its date stay blank: USCIS only accepts a handwritten signature.
 */
export async function fillPdf(template: Uint8Array, values: FormValues): Promise<Uint8Array> {
  const doc = await PDFDocument.load(template);
  const form = doc.getForm();
  for (const [name, value] of Object.entries(values.text)) form.getTextField(name).setText(value);
  for (const name of values.checks) form.getCheckBox(name).check();
  for (const [name, value] of Object.entries(values.dropdowns)) form.getDropdown(name).select(value);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  form.updateFieldAppearances(font);
  finishForAdobe(doc, font);
  return doc.save();
}
