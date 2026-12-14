# Form fill: plan

Status: plan only, nothing built. Written 2026-12-13.

## The idea in one line

People answer plain questions on TrackMyUSCIS and get the official USCIS form filled in, ready to sign and mail, plus the same answers laid out for filing online. We never file for them and never give legal advice.

## Why we should build it ourselves

- **We already have the data.** We have the person's saved cases and receipt numbers. The document vault already reads EAD cards, I-94s and I-797 notices with AI (`src/lib/documents/ai.ts`). Most of an I-765 renewal can be filled in before the person types anything. A tool like forms. (formsdot.com) starts from a blank page inside ChatGPT.
- **It's the natural next step after tracking.** An EAD renewal, the STEM OPT extension after OPT, and the I-765 and I-131 filed with an I-485 are all forms our users file next. `/dashboard/ead-renewal` already tells people *when* to renew. This feature helps them *do* it.
- **It keeps people on our site**, unlike sending them to another company's checkout.

## First form: I-765 only

Start with one form and do it well.

- **Edition:** 08/21/25 (`src/lib/form-facts.ts`). Check it again on uscis.gov on the day we build.
- **Categories in v1:**
  - (c)(3)(B) OPT
  - (c)(3)(C) STEM OPT
  - (c)(9) for people with a pending I-485, first card and renewal
  - (c)(26) H-4 EAD
  - Every other category shows a short "not yet supported" note, and the person can still use the free guide.
- **Online filing:** USCIS lets several I-765 categories, including OPT and STEM OPT, be filed online for less money ($470 online, $520 on paper). So every filled form also produces an **online answers sheet**: the same answers in the order the myUSCIS form asks them. That way the feature is still useful for people who file online. Confirm the current list of online categories in Phase 0.

Later forms, in order, if I-765 works: **I-131** (advance parole with an I-485), **I-539** (H-4 and F-1 extensions), **I-90** (green card renewal), **N-400** (mostly filed online, so it would only get an answers sheet).

## How it works for the person

The UI follows the trackmyuscis-ui-system and trackmyuscis-brand skills: one question per screen, plain words and a progress line. Paid parts use `Locked.tsx` and `Upgrade.tsx`.

1. **Start.** The person starts from the public `/forms/i-765` page or from a case or EAD reminder in the dashboard. They need to sign in, because we save their answers.
2. **Category.** "Why do you need a work permit?" offers plain choices (OPT, STEM OPT, pending green card, H-4 spouse). Each choice maps to one category code. If the person isn't sure, they see the free guide and the Lawyers page. We never pick a category for them.
3. **Prefill.** We offer to fill answers from their saved documents: name, A-number, USCIS account number, I-94 number, last EAD and receipt numbers. Every prefilled answer is shown, and the person confirms or edits it.
4. **Questions.** Only the questions their category needs, about 25 to 40 screens. Each question has a one-line "what this means" note taken from USCIS's own form instructions, never our opinion.
5. **Review.** All answers on one page, grouped the way the form is. The person can edit any answer.
6. **Download.**
   - The filled official PDF to print, sign and mail.
   - The online answers sheet.
   - A filing checklist: what to sign, the fee for their category from `form-facts.ts`, what to attach (USCIS's evidence checklist), and where to send it (a link to USCIS's "Where to file" page, never an address we typed ourselves).
7. **After.** When the receipt arrives, they add it as a case. Their answers stay saved, so they can reuse them for the next renewal.

## How it's built

- **PDF filling:** add `pdf-lib`. The USCIS PDF goes in the repo (`public/forms/` or `src/assets/forms/`, never fetched at runtime). A field map in `src/lib/form-fill/i-765.ts` lists question id → PDF field name → how to write the value.
- **Phase 0 spike:** USCIS PDFs often carry an XFA layer on top of their normal form fields. Check that `pdf-lib` can fill the normal fields after the XFA layer is removed, and that the result opens correctly in Adobe Reader, Chrome and macOS Preview. If it can't, the fallback is to write the text at fixed positions on the page. That is slower to build and breaks with each new edition.
- **Spike result (2026-12-13):** it works, with one extra step. See "Phase 0 PDF test results" below.
- **Questions as data:** one definition per form, covering the questions, the conditions that decide which ones show, validation and help text. When a new edition comes out, we update one file.
- **Storage:** a new table `form_drafts` with columns `user_id`, `form`, `edition`, `answers jsonb`, `status` (draft or done) and `updated_at`.
  - The vault passcode lock (`document_vault_unlocked()`) protects it, the same way it protects documents.
  - Drafts are deleted 90 days after the last edit unless the person keeps them.
- **SSN:** the I-765 asks for one. Never store it. The person types it on the download screen, it goes into that one PDF, and it is never saved or logged.
- **Generation:** the PDF is generated in a server route, in memory, and streamed straight back. Nothing is written to storage and no answers go into logs or Sentry.
- **Edition guard:** each draft records the edition it was filled on. When `form-facts.ts` moves to a new edition, old drafts show a note to check them again, and we update the field map before the new edition is accepted. Add this check to `docs/uscis-quarterly-refresh.md`.
- **Tests:** in `tests/`, a filled-PDF round trip for each category: fill the form, read the fields back and compare.

## Phase 0 PDF test results (2026-12-13)

Tested on the official I-765 PDF from uscis.gov (edition 08/21/25, 7 pages, 467 KB), filled with made-up answers in a scratch folder. Nothing was added to the repo.

**Result: filling works.**
- **Round trip:** 22 test values (text, two checkboxes, the state dropdown) were filled and read back with 0 mismatches.
- **Display:** the filled form displays correctly in Apple PDFKit (Preview and Safari), Poppler, and PDFium (Chrome's engine). That includes the eligibility category boxes ( c ) ( 3 ) ( B ), the boxed A-number and I-94 digits, dates, the address and checkboxes.
- **Edition:** the printed footer "Edition 08/21/25" and "Expires 08/31/2027" stay on every page.

**What the PDF is**
- It's made in Adobe Designer, with an **XFA layer and normal form fields both present**. That gives 161 fields: 119 text, 38 checkbox and 4 dropdown.
- **Encrypted** with AES, with no password needed to open it. Its own permissions allow **filling form fields** ("modify form: yes") but not other changes.
- `pdf-lib` **can't open it as it comes.** It fails on the encryption.

**What the build needs**
1. **Decrypt once, at build time, not on each request.** Save an unlocked copy of the form in the repo (`qpdf --decrypt` or `pikepdf`). At runtime, `pdf-lib` fills that copy. We only fill fields, which the form's own permissions allow. Mention this step in the lawyer review.
2. **Remove the XFA layer.** `pdf-lib` does this on save. Without it, Adobe Reader shows the XFA layer and ignores our values. The form also carries Adobe JavaScript. Remove that too, so Adobe can't reset fields or show script errors.
3. **Map fields by where they sit on the page, not by their names.** The internal names come from older editions and don't match the printed item numbers:
   - `Line17a_CountryOfBirth` is item 14.a, *Country of Citizenship*.
   - `Line19_DOB` is item 16.
   - `Line20a_I94Number` is item 17.
   - Checkbox indexes don't follow screen order either: `Pt2Line7_Unit[0]` is "Ste.", not "Apt.".

   So the field map needs to be checked against a rendered page, field by field, and checked again for each new edition.
4. **The barcode stays blank.** The PDF417 barcode at the bottom of each page is the blank form's barcode. In Adobe, the XFA script would encode the answers into it. Ours won't, which matches a form filled by hand. Ask the lawyer whether that matters.

**Still to check**
- **Adobe Reader:** not installed on this Mac, so not tested yet. Open a filled copy in Adobe Reader before Phase 1 ships.
- **Print test:** print one copy on paper. In Chrome's engine the selected state ("IL") looked faintly coloured, though the field's text colour is set to black. "Type or print in black ink" applies.
- **Online filing list:** confirm the current list of I-765 categories that can be filed online.

## Price

My recommendation: **free for v1, behind sign-in.**

- **Legal:** federal rules (8 CFR 1.2) treat filling in the blanks on DHS forms as "not practice" only when the pay is "nominal" and the helper doesn't present themselves as an immigration expert. Free is the safest place to start while a lawyer reviews it.
- **Demand:** free shows us real demand before we put a price on it.
- **Growth:** it brings sign-ups and saved cases, which is where Case Pass sales come from.

Once the lawyer clears it, the options are a small per-form price (forms. charges $4.90), or including it with Case Pass and Family Pass so plans are worth more. Decide this after a month of real use.

## Legal and trust (Phase 0, before any code ships)

- **Have an immigration lawyer review the flow and copy.** In particular:
  - Whether a paid version would make us an "immigration consultant" under state laws such as California's Immigration Consultant Act (Bus. & Prof. Code §22440 and after), New York's GBL §460, and Illinois's.
  - How the applicant and "preparer" sections should be answered when the person answers every question themselves.
  - Whether our help text counts as advice.
- **Copy rules:** "We fill in the form from your answers. We don't give legal advice or file anything for you." Say plainly that the official form is free on uscis.gov.
  - No "guaranteed", no "approval".
  - A clear "Talk to a lawyer" link (our Lawyers page) on every category screen and when someone isn't sure.
- **Documents:** the Terms and Privacy pages get a form-fill section covering what we keep, for how long, and that the SSN is never stored.

## Phases

| Phase | What | Done when |
| --- | --- | --- |
| 0. Checks | PDF spike (done 2026-12-13, it works), Adobe Reader and print check, confirm the online-filing categories, lawyer review, decide free or paid | Adobe and the print look right, and the lawyer has replied |
| 1. I-765 OPT and STEM OPT (built on branch `feat/i765-form-fill`, 2026-12-13: the table migration is not applied yet, and the Privacy Policy section is still to write) | Questions, prefill, PDF, answers sheet, checklist, `form_drafts` table, tests | A filled form passes the round-trip test and is checked line by line against USCIS's instructions |
| 2. I-765 (c)(9) and (c)(26) (built 2026-12-13: the two categories, a category-specific "Before you file" list, and links from the H-4 EAD and renewal tools) | Add the two categories, plus entry points from the EAD reminder and `/dashboard/ead-renewal` | The same checks pass |
| 3. Public page and launch (built 2026-12-14: public page `/forms/i-765/fill` with WebApplication and FAQ schema, a "Fill in Form I-765 here" panel on `/forms/i-765`, llms.txt, sitemap and search entries, a sidebar link for F-1, H-4 and pending green card statuses, and sign-up that returns people to the form fill; the note to users is not sent yet) | A "Fill Form I-765" section on `/forms/i-765` with JSON-LD and an llms.txt line, plus a short note to users | Live, and showing in Vercel Analytics |
| 4. Next form | Form I-983, the STEM OPT training plan (planned 2026-12-14, see `docs/i983-plan.md`), then I-131 | Same as Phase 1 |

## What we measure

- Starts, finished drafts and downloads, by category.
- How many answers came from prefill instead of typing.
- Sign-ups that came from the form pages.
- Case Pass purchases from people who used the form fill.
- Any report of a USCIS rejection caused by how we filled the form. That stops new downloads until it's fixed.

## Open decisions

1. Free in v1, or priced from the start?
2. Which lawyer reviews it, and how much budget is there?
3. Is I-765 the right first form, or is there a form your own users ask about more?
