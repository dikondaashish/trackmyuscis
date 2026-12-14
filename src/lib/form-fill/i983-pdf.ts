import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage, type PDFTextField } from "pdf-lib";
import { I983_EDITION, type I983Values } from "./i983.ts";

/**
 * Writes the answers into the prepared ICE Form I-983 (see scripts/prepare-uscis-form.py) and
 * returns the filled file. Server only, in memory: nothing is saved or logged.
 *
 * - Text is set at a fixed, readable size (10 pt, 9 pt in boxes with several lines) and only
 *   shrinks, down to 6 pt, when an answer would not fit its box otherwise.
 * - A Section 5 answer longer than its box fills the box line by line, ends it with a note, and
 *   carries on, in full sentences, on continuation pages added after page 5. Those pages repeat
 *   the student's name and SEVIS ID, so a loose page can be matched to the form.
 * - Signatures, the dates next to them and the evaluation page stay blank: they are filled in
 *   when the form is signed.
 * - The fields stay editable, so a typo can be fixed in a PDF reader.
 */

const SINGLE = 10;
const MULTI = 9;
const MIN = 6;
const CONTINUED = "(Continued on the attached continuation page.)";

type Line = { text: string; endsParagraph: boolean };

/** Characters Helvetica can't print would stop the file being made: use the plain letter, or "?". */
function printable(font: PDFFont, text: string) {
  const ok = new Set(font.getCharacterSet());
  return [...text]
    .map((c) => {
      if (c === "\n" || ok.has(c.codePointAt(0)!)) return c;
      const plain = c.normalize("NFKD").replace(/[̀-ͯ]/g, "");
      return [...plain].every((p) => ok.has(p.codePointAt(0)!)) && plain ? plain : "?";
    })
    .join("");
}

/** Wraps text to a width, word by word, keeping its own line breaks. */
function wrap(text: string, font: PDFFont, size: number, width: number): Line[] {
  const out: Line[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push({ text: "", endsParagraph: true });
      continue;
    }
    let line = "";
    for (const whole of words) {
      // A word wider than the box (a long email or web address) is broken where it reaches the edge.
      const pieces: string[] = [];
      let rest = whole;
      while (font.widthOfTextAtSize(rest, size) > width && rest.length > 1) {
        let cut = rest.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(rest.slice(0, cut), size) > width) cut--;
        pieces.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      pieces.push(rest);
      for (const word of pieces) {
        const next = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= width || !line) line = next;
        else {
          out.push({ text: line, endsParagraph: false });
          line = word;
        }
      }
    }
    out.push({ text: line, endsParagraph: true });
  }
  return out;
}

const lineHeight = (font: PDFFont, size: number) => font.heightAtSize(size) * 1.2;

/** The space inside a field's box that pdf-lib writes into (its border and 1 pt padding taken off). */
function inner(field: PDFTextField) {
  const widget = field.acroField.getWidgets()[0];
  const { width, height } = widget.getRectangle();
  const edge = (widget.getBorderStyle()?.getWidth() ?? 0) + 1;
  return { width: width - edge * 2, height: height - edge * 2 };
}

/** The largest size from `max` down to 6 pt at which the text fits the box. */
function fitSize(field: PDFTextField, text: string, font: PDFFont) {
  const box = inner(field);
  const multi = field.isMultiline();
  for (let size = multi ? MULTI : SINGLE; size > MIN; size--) {
    if (multi) {
      if (wrap(text, font, size, box.width).length * lineHeight(font, size) <= box.height) return size;
    } else if (font.widthOfTextAtSize(text, size) <= box.width && font.heightAtSize(size) <= box.height) return size;
  }
  return MIN;
}

/** Joins wrapped lines back into text, keeping paragraph breaks. */
const unwrap = (lines: Line[]) => lines.map((l, i) => l.text + (i === lines.length - 1 ? "" : l.endsParagraph ? "\n" : " ")).join("");

/** Fills a Section 5 box: all of it when it fits, else as many lines as fit plus the note. Returns the rest. */
function fillLong(field: PDFTextField, text: string, font: PDFFont): string {
  const box = inner(field);
  const lines = wrap(text, font, MULTI, box.width);
  const room = Math.floor(box.height / lineHeight(font, MULTI));
  field.setFontSize(MULTI);
  if (lines.length <= room) {
    field.setText(text);
    return "";
  }
  const keep = Math.max(room - 1, 0);
  field.setText([...lines.slice(0, keep).map((l) => l.text), CONTINUED].join("\n"));
  return unwrap(lines.slice(keep));
}

/** Adds continuation pages after the form for the parts of Section 5 that didn't fit. */
function addContinuation(doc: PDFDocument, header: string, parts: { label: string; text: string }[], font: PDFFont, bold: PDFFont) {
  const [W, H, M] = [612, 792, 54];
  const size = 10;
  const step = size * 1.35;
  let page: PDFPage | null = null;
  let y = 0;
  let count = 0;
  const newPage = () => {
    page = doc.addPage([W, H]);
    count++;
    y = H - M;
    page.drawText(`ICE Form I-983 (${I983_EDITION}), continuation page ${count}`, { x: M, y, size: 12, font: bold, color: rgb(0, 0, 0) });
    y -= 18;
    page.drawText(header, { x: M, y, size, font, color: rgb(0, 0, 0) });
    y -= step * 2;
  };
  const line = (text: string, f: PDFFont) => {
    if (!page || y < M) newPage();
    page!.drawText(text, { x: M, y, size, font: f, color: rgb(0, 0, 0) });
    y -= step;
  };
  newPage();
  for (const part of parts) {
    line(`${part.label} (continued)`, bold);
    for (const l of wrap(part.text, font, size, W - M * 2)) line(l.text, font);
    y -= step;
  }
}

export async function fillI983(template: Uint8Array, values: I983Values): Promise<Uint8Array> {
  const doc = await PDFDocument.load(template);
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  for (const [name, raw] of Object.entries(values.text)) {
    const field = form.getTextField(name);
    const text = printable(font, raw);
    const size = fitSize(field, text, font);
    field.setFontSize(size);
    // pdf-lib only wraps at spaces, so a word wider than a box with several lines (a long email
    // address) gets its line breaks here. Anything else is stored exactly as typed.
    const width = inner(field).width;
    const tooWide = field.isMultiline() && text.split(/\s+/).some((w) => font.widthOfTextAtSize(w, size) > width);
    field.setText(tooWide ? wrap(text, font, size, width).map((l) => l.text).join("\n") : text);
  }
  for (const name of values.checks) form.getCheckBox(name).check();

  const rest: { label: string; text: string }[] = [];
  for (const [name, { label, text }] of Object.entries(values.long)) {
    const more = fillLong(form.getTextField(name), printable(font, text), font);
    if (more) rest.push({ label, text: more });
  }

  form.updateFieldAppearances(font);
  if (rest.length) addContinuation(doc, printable(font, values.header), rest, font, bold);
  return doc.save();
}
