# Form I-983 (STEM OPT training plan): plan

Status: All five phases live by 2026-12-14. Online signing (Phase 4) went live before the lawyer and DSOs replied, by the owner's choice, with a DSO check on each signature; their answers still matter. Written 2026-12-14.

## The idea in one line

A STEM OPT student and their employer fill in Form I-983 on TrackMyUSCIS, each doing their own part, and get the official ICE form filled in, ready to sign and give to the school's DSO. After that, we keep them on track with the 12-month and final evaluations and with updates when the job changes.

## Why this form, and why next

- **Every STEM OPT student needs one.** The DSO won't recommend the 24-month extension in SEVIS until the student hands in a signed I-983, so the I-983 comes before the STEM OPT Form I-765 we already fill in (`docs/form-fill-plan.md`).
- **It's the hard form.** Unlike the I-765, the I-983 asks for writing: the student's role, goals, how the employer supervises, and how progress is measured. DSOs send vague plans back, and many HR teams don't know their part.
- **It keeps coming back for two years.**
  - A self-evaluation is due within 12 months of the STEM OPT start.
  - A final evaluation is due at the end, each within 10 days.
  - A modified plan is needed whenever something material changes.
  - A final evaluation is due within 10 days of leaving an employer.

  All of these are reasons to come back to the site.
- **It completes the STEM OPT path:** I-983 → DSO → new I-20 → our STEM OPT I-765 form fill → track the receipt.

This replaces I-131 as the next form after I-765.

## What the form is (Phase 0, 2026-12-14)

- **The form and its edition**
  - **Who owns it:** ICE (SEVP), not USCIS. It goes to the school's DSO, not to USCIS.
  - **Where we got it:** downloaded from `https://www.ice.gov/doclib/sevis/pdf/i983.pdf` (222,830 bytes). SEVP's form overview page links to that file.
  - **Edition:** "ICE Form I-983 (7/16)" in the footer of every page. OMB 1653-0054, expires 4/30/2029. SEVP's pages give no edition rule; DSOs must keep every version.
- **The PDF**
  - **Size:** 5 pages. 74 fields: 66 text, 7 signature and 1 checkbox ("Based on Prior Degree?").
  - **Encryption:** AES-256, no password to open. Its own permissions allow form filling, the same as the I-765.
  - **No XFA layer and no JavaScript.** This makes it simpler than the I-765.
  - **Field names:** they follow the printed labels. Only the repeated ones (Date (1)–(7), the signature fields and the printed-name fields) needed checking on a rendered page. Those are mapped below.

### Filling test

- **Prepare step works:** `scripts/prepare-uscis-form.py` turns it into an unencrypted copy, with the same fields and nothing else changed.
- **Round trip:** pdf-lib filled all 66 text fields and the checkbox and read them back with 0 mismatches. The pages render correctly in Poppler.
- **Fixed font size needed.** Left to auto-size, short answers come out at uneven sizes (the school code prints very large). A few small boxes (school names, DSO name and email, EIN, site address) are set as multi-line, so long text shrinks badly in them. Build with a fixed size, about 10 pt, and limit those boxes.
- **The four Section 5 boxes on page 3 hold about 700 to 800 characters each** at a readable size. Plans are often longer, so the build adds continuation pages: each long answer is printed in full on extra pages at the end, and its box says "Continued on attached page". Ask the DSO question below before relying on this.

### Where each part sits (checked on rendered pages)

| Page | Section | Who fills it | Fields |
| --- | --- | --- | --- |
| 1 | 1. Student information | Student | Name, email, two school names, SEVIS school code, DSO name/email/phone, SEVIS ID, requested period from/to, CIP code and major, degree level, date awarded, prior-degree checkbox, EAD number |
| 1 | 2. Student certification | Student | Printed name, date, signature line |
| 2 | 3. Employer information | Employer | Name, street, suite, website, city, state, ZIP, EIN, full-time employees in U.S., NAICS code, hours per week (at least 20), start date, salary, other compensation 1 to 4 |
| 2 | 4. Employer certification | Employer official | Printed name and title, date, employing organization, signature line |
| 3 | 5. Training plan | Student and employer together | Student name, employer name, site name and address, official's name/title/email/phone; Student Role; Goals and Objectives; Employer Oversight; Measures and Assessments |
| 4 | 5, continued | Student and employer | Additional remarks (optional) |
| 4 | 6. Employer official certification | Employer official | Printed name and title, date, signature line |
| 5 | 12-month evaluation | Student writes; employer signs | Date range, self-evaluation, student name and date, official name and date |
| 5 | Final evaluation | Student writes; employer signs | Same as above |

SEVP's own pages disagree slightly on who does which section:
- The student page says the student does Section 1 and works with the employer on Sections 2 to 6.
- The employer page says the employer completes Sections 3 to 6, and the student and employer finalize Section 5 together.

We follow the form's own headings: Section 1 and Section 2 (the student's certification) are the student's, Sections 3, 4 and 6 are the employer's, and Section 5 is joint.

### What SEVP says (studyinthestates.dhs.gov, read 2026-12-14)

- **Signatures:** the student and the employer must complete and sign the form, and the DSO checks that it is "completed, signed". SEVP's pages say nothing either way about electronic signatures, so we can't promise them. Some schools accept e-signatures and some want ink.
- **Where it goes:** to the DSO, before the student applies to USCIS. DHS can ask to see it.
- **Evaluations:** the student writes a self-evaluation within 12 months of the STEM OPT start, and a final one at the end, each due within 10 days of the period ending. The employer must review and sign each one. When the student leaves an employer, the final evaluation is due within 10 days.
- **Material changes:** a modified I-983 goes to the DSO "at the earliest available opportunity". Material changes include:
  - a new EIN
  - lower pay that isn't tied to fewer hours
  - a significant or nontrivial cut in hours, or hours below 20 a week
  - changes to the employer's commitments or the student's learning objectives
- **Existing training programs:** an employer may use its existing training program, and describing it may be enough for the oversight and measures boxes. Employers may also attach their own evaluation.
- **Not found:**
  - any rule on attaching extra pages to Section 5, or on how long a plan may be
  - an explicit rule that a new employer needs a new I-983, though every new employer must sign their own plan, so in practice it does

## How it works for the student

The UI follows the trackmyuscis-ui-system and trackmyuscis-brand skills: one short screen at a time, plain words and a progress line, reusing the I-765 form fill's pieces (`src/components/app/form-fill/`).

1. **Start** from the public page, the STEM OPT tools (`/dashboard/opt-dates`, the STEM check) or the STEM OPT I-765 form fill.
2. **Student screens (Sections 1 and 2):**
   - **Prefill** from saved documents: name and email from the profile; SEVIS ID, school, school code, DSO and degree from the I-20; the EAD number from the work permit.
   - **Our STEM OPT dates** give the suggested requested period (`src/lib/opt-dates.ts`).
3. **Choose how the employer takes part:**
   - **"I'll fill it in and send it to my employer" (option A):** the student types the employer details they know and drafts Section 5. They download the PDF and hand it to their manager to check, complete and sign.
   - **"Invite my employer" (option B):** the student enters the supervisor's name and work email, and we email them a link (see below).
4. **Training plan help (Section 5):**
   - **Four screens**, one per box, each with what the DSO looks for, a short example for common roles (software, data, research, engineering, analytics), and a live "fits on the form" counter.
   - **Optional AI first draft** from the job title and description, which the student must edit before saving. Nothing is generated without the student asking, and the text is always theirs and the employer's to change.
5. **Review** every answer next to the box it fills, with Change links.
6. **Download:**
   - the filled 5-page I-983, with continuation pages if any box runs over
   - a "Before you hand it in" list: sign in ink unless your school accepts e-signatures, both signatures needed, give it to your DSO, keep a copy, and then file the STEM OPT I-765 (linking our form fill)
7. **After:**
   - Reminders for the 12-month and final evaluations and the 6-month validation reports. These are emails from the existing alert system, and only when the student opts in.
   - **"Something changed"** starts a modified plan from the saved one.
   - **"I changed employers"** starts the final evaluation for the old job and a new plan for the new one.

## How it works for the employer (option B)

- **The invite:** one email, sent only when the student asks. It goes from `Karthik from TrackMyUSCIS <support@trackmyuscis.com>`, a plain note that names the student and says what's needed. It has one link, which expires after 30 days, and the student can cancel it at any time.
- **The employer page, with no account needed:**
  - It says who the student is, what TrackMyUSCIS is (independent, not the government) and what happens to their answers.
  - The employer fills Sections 3, 4 and 6, and edits Section 5 with the student's draft already in it.
  - They can save and come back to it.
  - When they finish, the student gets an email and sees "Employer finished" in the dashboard.
- **Who sees what:**
  - The employer sees only Section 5's shared text and the student's name, never the student's SEVIS ID, EAD number or other Section 1 answers.
  - The student sees everything the employer entered.
- **Signing**, with two choices for each person:
  - **Print and sign in ink.** This is the default.
  - **Sign online**, where the school accepts it: a typed name plus a drawn signature, stamped on the signature line, with the date in the date field (since 2026-12-16 no note on the line; who signed and when is on the signature record page).

  Ask the lawyer and two or three DSOs before turning on online signing.
- **Evaluations** (built 2026-12-14): once an evaluation is written, "Send to my employer to sign" on its row makes a link (emailed or copied), the same way as the plan's. The link (`form_shares.purpose` `'mid'` or `'final'`, migration `20261216120000_form_shares_purpose.sql`) keeps a copy of only the student's name, that evaluation's dates and text, and who signs for the employer. The employer page shows the name, the dates and the text, read-only, then the same signing dialog. The signature goes on page 5 ("Signature of Employer Official with Signatory Authority (3)" and "Date (mm-dd-yyyy) (5)" for the 12-month one, "(4)" and "(7)" for the final one) and covers exactly what the student's own evaluation signature covers, so it stops counting if the student changes the evaluation. The student gets an email when it's signed and sees the state on the evaluation's row; an evaluation changed after sending says to send a new link. A student has one live link per purpose, so an evaluation link doesn't cancel the plan link.

## How it's built

- **PDF**
  - Run `scripts/prepare-uscis-form.py` on ICE's PDF and save it as `src/assets/forms/i-983-7-16.pdf`. Add it to `outputFileTracingIncludes` in `next.config.ts`.
  - The field map goes in `src/lib/form-fill/i983.ts`, the same shape as `i765.ts`: answers type, steps, checks, `i983Values()` and a review sheet.
  - Use a fixed font size, and continuation pages from pdf-lib.
- **Storage**
  - **The student's draft** goes in `form_drafts`: widen the `form` check to allow `'i-983'`. It stays behind the Documents passcode, like the I-765.
  - **The employer's part** can't sit behind the student's passcode, because the employer can't unlock it. So add a new table, `form_shares`:
    - id and student user_id
    - form, and a hashed token (the plain token is only ever in the email link)
    - the employer's name and email
    - `shared_answers jsonb`, holding only Section 5's text and the employer sections
    - status (sent, opened, finished, cancelled)
    - expires_at and timestamps
  - Its RLS: the student can read their own rows. The employer page reads and writes only through server routes that check the token, with no direct table access.
  - When the employer finishes, the student's next unlocked visit copies the employer's answers into the draft. Shares are deleted 30 days after they finish or expire.
- **Rate limits:** a few invites per student per day, and only to one email at a time per plan. Never put the student's name in the email subject line.
- **Signatures:** if online signing is turned on, store the drawn signature image only in the share or draft and only until the PDF is downloaded. Keep the audit record (who, when, IP country) as long as the plan.
- **AI draft:** goes through the same AI setup as the document reader, with a strict prompt: describe only what the student entered, no invented facts and no legal claims. It's off unless the student taps it.
- **Tests:** a field-map test (every field exists, none used twice), a fill round trip, continuation pages, the token checks on the share routes, and the checks that an employer can't see Section 1.

## Legal and trust

- **Lawyer review:** add the I-983 to the I-765 review. In particular:
  - whether online signing is fine to offer
  - whether a typed-plus-drawn signature is enough
  - the AI first draft
  - emailing employers on the student's behalf
- **Copy rules:** the same as the I-765: "We fill in the form from your answers. We don't give legal advice and we don't file anything for you." Never "approved", "guaranteed" or "DSO-ready".
- **Privacy Policy and Terms:** a section for the I-983 covering:
  - the employer as a second person whose data we hold
  - what the employer sees
  - how long shares are kept
  - signatures

  Bump `LEGAL_UPDATED` when it ships.
- **Ask two or three DSOs** (the `.edu` outreach list could help) whether they accept e-signatures, and whether continuation pages for Section 5 are fine.

## Phases

| Phase | What | Done when |
| --- | --- | --- |
| 0. Checks | PDF test (done 2026-12-14, it works), SEVP guidance read (done), lawyer review, DSO questions on e-signatures and continuation pages | Lawyer and DSOs have replied |
| 1. Student fills it all (option A) (built 2026-12-14: 12 screens, training plan help with examples and a character count, prefill from profile, I-20 and work permit, continuation pages, review, download; no AI draft yet; the I-765 and I-983 now share one form fill shell and API) | Sections 1 to 6 by the student, training plan help, prefill, PDF with continuation pages, review, download, `form_drafts` for i-983 | A filled plan passes the round trip and reads well when printed |
| 2. Employer invite (option B) (built 2026-12-14: `form_shares` reached only by server routes, link by email or copied, employer page at `/forms/i-983/employer#<token>`, finished email to the student, "Add their answers to your form"; online signing is still Phase 4) | `form_shares`, invite email, employer page, finished email, copying answers back | An employer can finish their part without an account, and can't see Section 1 |
| 3. Evaluations and changes (built 2026-12-14: an "Evaluations" panel on the review with the dates each one covers and its due date, a writing box with an example and a "fits on the form" count, page 5 filled with the dates and printed names (signature dates left blank), continuation pages for long ones; opt-in emails a week before each is due (`form_reminders`, daily `/api/forms/reminders`); "Something changed?" to update the plan or start one for a new employer (keeps Section 1, cancels the old employer link); I-983 answers kept until 90 days after the STEM OPT end date (`form_drafts.keep_until`). Once STEM OPT has started, the review leads with these. Since Phase 4, the employer can also sign each evaluation online through its own link. Since 2026-12-16 the same reminders cover the 6-month validation reports (6, 12, 18 and 24 months after STEM OPT starts; `form_reminders.stem_from`/`stem_to`/`report_sent_end`), and a report due the same week as an evaluation goes in the same email.) | 12-month and final evaluations, reminders, "something changed", "I changed employers" | Each evaluation can be filled, signed and downloaded |
| 4. Online signing (built 2026-12-14, live without the lawyer's review at the owner's choice: optional, print and sign stays the default; the signer types their name as printed on the form, may draw too, agrees to sign electronically and ticks that the DSO accepts e-signatures. `form_signatures` keeps the name, drawing, device date, time, connection country and a SHA-256 fingerprint of the answers covered; a change voids it. The student signs Section 2 and each evaluation; the employer official signs Sections 4 and 6 from their link after sending it back, and each evaluation from an evaluation link. The PDF gets the signature, the date, and a signature record page (the "Signed electronically" note on the line was removed 2026-12-16 at the owner's request). Employer evaluation signing online was added the same day.) | Typed and drawn signatures with an audit line, if the lawyer and DSOs agree | Cleared by the lawyer |
| 5. Public page and launch (built 2026-12-14: `/forms/i-983` explains who fills what, when it's due and what changes need a new plan, checked against SEVP's Study in the States pages; `/forms/i-983/fill` is the product page; both in `PUBLIC_TOOLS`, so the sitemap, llms.txt and site search pick them up, with WebPage, FAQPage, BreadcrumbList and (fill) WebApplication schema and share images; linked from the `/forms` index, the OPT date calculator, the I-765 fill page and the STEM OPT blog post. The header Forms menu is unchanged.) | `/forms/i-983` and `/forms/i-983/fill`, schema, llms.txt, links from the STEM OPT tools and the I-765 form fill | Live, and showing in Vercel Analytics |

## Open decisions

1. Free, like the I-765, or does a part of it (employer invite, evaluation reminders) belong to a plan? My recommendation is free until the lawyer replies, the same as the I-765.
2. Offer the AI first draft for Section 5 in Phase 1, or wait for the lawyer?
3. Which DSOs to ask, and who asks them?

## 2026-12-16: the student no longer fills in the employer's part

SEVP's "Employers and the Form I-983" page says students may not fill out Sections 3 to 6 themselves. So the student flow now has only the Section 1 screens (`STUDENT_STEPS`, `firstStudentIncomplete`); the review shows the employer's answers read-only, "Same job, new details" opens the invite to send the employer a new link, and the PDF route checks only the student's screens. The employer completes their part through the link (or by hand). Drafts saved before this keep whatever employer answers they had; the employer sees and certifies them through the link.
