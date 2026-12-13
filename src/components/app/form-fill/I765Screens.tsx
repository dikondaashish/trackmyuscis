"use client";

import Link from "next/link";
import { Plus, X } from "lucide-react";
import {
  isOpt,
  I765_STATES,
  LIMITS,
  MAX_CITIZENSHIPS,
  MAX_OTHER_NAMES,
  type Address,
  type Category,
  type I765Answers,
  type Problems,
  type StepId,
} from "@/lib/form-fill/i765";
import { appIconBtn } from "@/lib/ui";
import { AddButton, ChoiceQ, SelectQ, TextAreaQ, TextQ } from "./fields";

/** Sets one answer by its path: "name.family", "otherNames.0.given", "citizenship.1". */
export type SetAnswer = (path: string, value: unknown) => void;

type Props = { a: I765Answers; p: Problems; set: SetAnswer };

const YES_NO = [
  { value: "yes" as const, label: "Yes" },
  { value: "no" as const, label: "No" },
];

const STATE_OPTIONS = [{ value: "", label: "Choose" }, ...I765_STATES.map((s) => ({ value: s, label: s }))];
const UNIT_OPTIONS = [
  { value: "", label: "None" },
  { value: "apt", label: "Apt." },
  { value: "ste", label: "Ste." },
  { value: "flr", label: "Flr." },
];

const grid2 = "grid gap-4 sm:grid-cols-2";

function AddressFields({ prefix, addr, p, set }: { prefix: "mailing" | "physical"; addr: Address; p: Problems; set: SetAnswer }) {
  const f = (k: string) => `${prefix}.${k}`;
  return (
    <>
      <TextQ id={f("street")} label="Street number and name" value={addr.street} onChange={(v) => set(f("street"), v)} error={p[f("street")]} maxLength={LIMITS.street} autoComplete="address-line1" />
      <div className={grid2}>
        <SelectQ id={f("unitType")} label="Apartment, suite or floor" value={addr.unitType} onChange={(v) => set(f("unitType"), v)} options={UNIT_OPTIONS} />
        {addr.unitType && (
          <TextQ id={f("unit")} label="Number" value={addr.unit} onChange={(v) => set(f("unit"), v)} error={p[f("unit")]} maxLength={LIMITS.unit} />
        )}
      </div>
      <TextQ id={f("city")} label="City or town" value={addr.city} onChange={(v) => set(f("city"), v)} error={p[f("city")]} maxLength={LIMITS.city} autoComplete="address-level2" hint={`The form has room for ${LIMITS.city} characters.`} />
      <div className={grid2}>
        <SelectQ id={f("state")} label="State" value={addr.state} onChange={(v) => set(f("state"), v)} options={STATE_OPTIONS} error={p[f("state")]} />
        <TextQ id={f("zip")} label="ZIP code" value={addr.zip} onChange={(v) => set(f("zip"), v.replace(/\D/g, ""))} error={p[f("zip")]} maxLength={5} inputMode="numeric" autoComplete="postal-code" />
      </div>
    </>
  );
}

/** "Your status now" to start from for each category; the person can change it. */
const STATUS_FOR: Record<Category, string> = { c3b: "F-1 student", c3c: "F-1 student", c9: "", c26: "H-4" };

/** The questions on one screen. */
export function I765Screen({ step, a, p, set }: Props & { step: StepId }) {
  switch (step) {
    case "category":
      return (
        <>
          <ChoiceQ
            id="category"
            label="What are you applying for?"
            value={a.category}
            onChange={(v) => {
              set("category", v);
              if (!a.currentStatus.trim() || Object.values(STATUS_FOR).includes(a.currentStatus)) set("currentStatus", STATUS_FOR[v]);
            }}
            error={p.category}
            options={[
              {
                value: "c3b",
                label: "OPT after you finish your program",
                hint: "Post-completion OPT, category (c)(3)(B). USCIS says to file up to 90 days before and no later than 60 days after your program end date, and within 30 days of your school's recommendation in SEVIS.",
              },
              {
                value: "c3c",
                label: "STEM OPT extension",
                hint: "The 24-month extension, category (c)(3)(C). USCIS says to file up to 90 days before your current OPT ends, and within 60 days of your school's recommendation in SEVIS.",
              },
              {
                value: "c9",
                label: "Work permit while your green card application is pending",
                hint: "Category (c)(9), with Form I-485 or after you filed it. Asylees and refugees who applied for a green card use (a)(5) or (a)(3) instead, which we don't fill yet.",
              },
              {
                value: "c26",
                label: "H-4 spouse of an H-1B worker",
                hint: "Category (c)(26). Your spouse needs an approved Form I-140, or H-1B time beyond 6 years under AC21 sections 106(a) and (b).",
              },
            ]}
          />
          <p className="text-caption text-slate">
            Applying for another reason? For now we fill Form I-765 for these four categories only. If you aren&apos;t sure which category is yours, ask
            your school&apos;s international student office (for OPT) or{" "}
            <Link href="/dashboard/lawyers" className="font-medium text-blue underline underline-offset-2">
              a lawyer
            </Link>
            .
          </p>
        </>
      );

    case "reason":
      return (
        <ChoiceQ
          id="reason"
          label="Part 1: I am applying for"
          value={a.reason}
          onChange={(v) => set("reason", v)}
          error={p.reason}
          hint={isOpt(a.category) ? "Your school's international student office can tell you which one fits your case." : "Renewal means you have a work permit in this category now and are asking for the next one."}
          options={[
            { value: "initial", label: "Initial permission to accept employment" },
            { value: "renewal", label: "Renewal of my permission to accept employment", hint: "Attach a copy of your current work permit card." },
            { value: "replacement", label: "Replacement of a lost, stolen or damaged card, or a correction not due to a USCIS error" },
          ]}
        />
      );

    case "name":
      return (
        <>
          <p className="text-small text-slate">Your full legal name, as on your birth certificate or legal name change document.</p>
          <div className={grid2}>
            <TextQ id="name.family" label="Family name (last name)" value={a.name.family} onChange={(v) => set("name.family", v)} error={p["name.family"]} maxLength={LIMITS.name} autoComplete="family-name" />
            <TextQ id="name.given" label="Given name (first name)" value={a.name.given} onChange={(v) => set("name.given", v)} error={p["name.given"]} maxLength={LIMITS.name} autoComplete="given-name" />
          </div>
          <TextQ id="name.middle" label="Middle name (if any)" value={a.name.middle} onChange={(v) => set("name.middle", v)} error={p["name.middle"]} maxLength={LIMITS.name} autoComplete="additional-name" />

          <div className="border-t border-border pt-4">
            <h3 className="text-small font-semibold text-midnight">Other names you have used</h3>
            <p className="mt-0.5 text-caption text-slate">All other names you have ever used, including a maiden name and nicknames. Leave this empty if there are none.</p>
            {a.otherNames.map((n, i) => (
              <div key={i} className="mt-3 rounded-lg border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-caption font-medium text-slate">Other name {i + 1}</span>
                  <button
                    type="button"
                    aria-label={`Remove other name ${i + 1}`}
                    onClick={() => set("otherNames", a.otherNames.filter((_, j) => j !== i))}
                    className={appIconBtn}
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
                <div className="mt-1 grid gap-3 sm:grid-cols-3">
                  <TextQ id={`otherNames.${i}.family`} label="Family name" value={n.family} onChange={(v) => set(`otherNames.${i}.family`, v)} error={p[`otherNames.${i}.family`]} maxLength={LIMITS.name} />
                  <TextQ id={`otherNames.${i}.given`} label="Given name" value={n.given} onChange={(v) => set(`otherNames.${i}.given`, v)} error={p[`otherNames.${i}.given`]} maxLength={LIMITS.name} />
                  <TextQ id={`otherNames.${i}.middle`} label="Middle name" value={n.middle} onChange={(v) => set(`otherNames.${i}.middle`, v)} error={p[`otherNames.${i}.middle`]} maxLength={LIMITS.name} />
                </div>
              </div>
            ))}
            {a.otherNames.length < MAX_OTHER_NAMES ? (
              <div className="mt-2">
                <AddButton onClick={() => set("otherNames", [...a.otherNames, { family: "", given: "", middle: "" }])}>
                  <Plus aria-hidden className="size-3.5" />
                  Add {a.otherNames.length ? "another" : "a"} name
                </AddButton>
              </div>
            ) : (
              <p className="mt-2 text-caption text-slate">The form has room for 3. Write any more in Part 6 on page 7 by hand.</p>
            )}
          </div>
        </>
      );

    case "mailing":
      return (
        <>
          <p className="text-small text-slate">A U.S. address. USCIS sends your work permit card here.</p>
          <TextQ id="mailing.inCareOf" label="In care of name (if any)" hint="Only if your mail goes to someone else at this address." value={a.mailing.inCareOf} onChange={(v) => set("mailing.inCareOf", v)} error={p["mailing.inCareOf"]} maxLength={LIMITS.inCareOf} />
          <AddressFields prefix="mailing" addr={a.mailing} p={p} set={set} />
          <ChoiceQ id="sameAddress" label="Is this also where you live?" value={a.sameAddress} onChange={(v) => set("sameAddress", v)} error={p.sameAddress} options={YES_NO} inline />
        </>
      );

    case "physical":
      return (
        <>
          <p className="text-small text-slate">The U.S. address where you live now.</p>
          <AddressFields prefix="physical" addr={a.physical} p={p} set={set} />
        </>
      );

    case "about":
      return (
        <>
          <ChoiceQ
            id="sex"
            label="Sex"
            hint="As on your birth certificate."
            value={a.sex}
            onChange={(v) => set("sex", v)}
            error={p.sex}
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ]}
            inline
          />
          <ChoiceQ
            id="marital"
            label="Marital status on the day you file"
            value={a.marital}
            onChange={(v) => set("marital", v)}
            error={p.marital}
            options={[
              { value: "single", label: "Single" },
              { value: "married", label: "Married" },
              { value: "divorced", label: "Divorced" },
              { value: "widowed", label: "Widowed" },
            ]}
            inline
          />
          <TextQ id="dob" type="date" label="Date of birth" value={a.dob} onChange={(v) => set("dob", v)} error={p.dob} autoComplete="bday" className="sm:max-w-56" />
        </>
      );

    case "birth":
      return (
        <>
          <TextQ id="birthCity" label="City, town or village of birth" value={a.birthCity} onChange={(v) => set("birthCity", v)} error={p.birthCity} maxLength={LIMITS.country} />
          <TextQ id="birthState" label="State or province of birth (if any)" value={a.birthState} onChange={(v) => set("birthState", v)} error={p.birthState} maxLength={LIMITS.country} />
          <TextQ id="birthCountry" label="Country of birth" hint="As the country was named when you were born, even if the name has changed." value={a.birthCountry} onChange={(v) => set("birthCountry", v)} error={p.birthCountry} maxLength={LIMITS.country} />
          <div className="border-t border-border pt-4">
            <h3 className="text-small font-semibold text-midnight">Countries of citizenship</h3>
            <p className="mt-0.5 text-caption text-slate">Every country where you are a citizen or national. This isn&apos;t always the country where you were born.</p>
            <div className="mt-3 flex flex-col gap-3">
              {a.citizenship.map((c, i) => (
                <div key={i} className="flex items-end gap-2">
                  <TextQ id={`citizenship.${i}`} label={i === 0 ? "Country" : "Another country"} value={c} onChange={(v) => set(`citizenship.${i}`, v)} error={p[`citizenship.${i}`]} maxLength={LIMITS.country} className="flex-1" />
                  {i > 0 && (
                    <button type="button" aria-label="Remove this country" onClick={() => set("citizenship", a.citizenship.filter((_, j) => j !== i))} className={`${appIconBtn} mb-1`}>
                      <X aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {a.citizenship.length < MAX_CITIZENSHIPS ? (
              <div className="mt-2">
                <AddButton onClick={() => set("citizenship", [...a.citizenship, ""])}>
                  <Plus aria-hidden className="size-3.5" />
                  Add another country
                </AddButton>
              </div>
            ) : (
              <p className="mt-2 text-caption text-slate">The form has room for 2. Write any more in Part 6 on page 7 by hand.</p>
            )}
          </div>
        </>
      );

    case "numbers":
      return (
        <>
          <TextQ id="aNumber" label="A-Number (if any)" prefix="A-" hint="On a work permit card it's the number after USCIS#. Leave it empty if you don't have one." value={a.aNumber} onChange={(v) => set("aNumber", v.replace(/[^\d]/g, ""))} error={p.aNumber} maxLength={9} inputMode="numeric" />
          <TextQ id="uscisAccount" label="USCIS online account number (if any)" hint="You only have one if you filed a form with a receipt number starting with IOE. It isn't your A-Number." value={a.uscisAccount} onChange={(v) => set("uscisAccount", v.replace(/[^\d]/g, ""))} error={p.uscisAccount} maxLength={12} inputMode="numeric" />
          <ChoiceQ id="filedBefore" label="Have you filed Form I-765 before?" hint="For example for OPT before STEM OPT." value={a.filedBefore} onChange={(v) => set("filedBefore", v)} error={p.filedBefore} options={YES_NO} inline />
          <p className="rounded-lg bg-cloud px-3 py-2.5 text-caption text-slate">
            The form also asks for your Social Security number, if you have one. You type it on the last screen, when you download. We never save it.
          </p>
        </>
      );

    case "travel":
      return (
        <>
          <TextQ id="i94" label="I-94 number (if any)" hint="11 letters and numbers, on your I-94 record from CBP." value={a.i94} onChange={(v) => set("i94", v.replace(/\s/g, ""))} error={p.i94} maxLength={11} upper />
          <TextQ id="passport" label={isOpt(a.category) ? "Passport number" : "Passport number (if any)"} hint="From the passport you used most recently, even if it has expired." value={a.passport} onChange={(v) => set("passport", v)} error={p.passport} maxLength={LIMITS.passport} upper />
          <TextQ id="travelDoc" label="Travel document number (if any)" value={a.travelDoc} onChange={(v) => set("travelDoc", v)} error={p.travelDoc} maxLength={LIMITS.passport} upper />
          <TextQ id="passportCountry" label="Country that issued your passport or travel document" value={a.passportCountry} onChange={(v) => set("passportCountry", v)} error={p.passportCountry} maxLength={LIMITS.country} />
          <TextQ id="passportExpiry" type="date" label="Its expiration date" value={a.passportExpiry} onChange={(v) => set("passportExpiry", v)} error={p.passportExpiry} className="sm:max-w-56" />
        </>
      );

    case "arrival":
      return (
        <>
          <TextQ id="lastArrival" type="date" label="Date of your last arrival in the United States" value={a.lastArrival} onChange={(v) => set("lastArrival", v)} error={p.lastArrival} className="sm:max-w-56" />
          <TextQ id="lastArrivalPlace" label="Place of your last arrival" placeholder="e.g. Chicago, IL" value={a.lastArrivalPlace} onChange={(v) => set("lastArrivalPlace", v)} error={p.lastArrivalPlace} maxLength={LIMITS.place} />
          <TextQ id="statusAtArrival" label="Your status when you last arrived" placeholder={isOpt(a.category) ? "e.g. F-1 student" : "e.g. H-1B, B-2 visitor or no status"} value={a.statusAtArrival} onChange={(v) => set("statusAtArrival", v)} error={p.statusAtArrival} maxLength={LIMITS.status} />
          <TextQ id="currentStatus" label="Your status now" placeholder={isOpt(a.category) ? "e.g. F-1 student" : "e.g. H-4, or pending adjustment of status"} value={a.currentStatus} onChange={(v) => set("currentStatus", v)} error={p.currentStatus} maxLength={LIMITS.status} />
          <TextQ id="sevis" label={isOpt(a.category) ? "SEVIS number" : "SEVIS number (if any)"} prefix="N" hint={isOpt(a.category) ? "The 10 digits after the N, at the top of your I-20." : "Only if you were ever a student or exchange visitor. The 10 digits after the N."} value={a.sevis} onChange={(v) => set("sevis", v.replace(/[^\d]/g, ""))} error={p.sevis} maxLength={10} inputMode="numeric" />
        </>
      );

    case "c9":
      return (
        <>
          <ChoiceQ
            id="withI485"
            label="Are you sending this form with your Form I-485?"
            value={a.withI485}
            onChange={(v) => set("withI485", v)}
            error={p.withI485}
            options={[
              { value: "yes", label: "Yes, in the same package" },
              { value: "no", label: "No, my Form I-485 is already filed", hint: "You'll attach a copy of its receipt notice." },
            ]}
          />
          <p className="rounded-lg bg-cloud px-3 py-2.5 text-caption text-slate">
            If your Form I-485 is with the immigration court instead of USCIS, USCIS asks for proof that you are in proceedings and that it is still
            pending.{" "}
            <Link href="/dashboard/lawyers" className="font-medium text-blue underline underline-offset-2">
              A lawyer
            </Link>{" "}
            can help with that.
          </p>
        </>
      );

    case "c26":
      return (
        <>
          <TextQ
            id="spouseReceipt"
            label="Receipt number on your spouse's most recent I-797 notice for Form I-129"
            hint="3 letters and 10 digits, at the top left of the notice. It goes in item 29."
            value={a.spouseReceipt}
            onChange={(v) => set("spouseReceipt", v.replace(/[^A-Za-z0-9]/g, ""))}
            error={p.spouseReceipt}
            maxLength={13}
            upper
            placeholder="EAC2690012345"
          />
          <p className="rounded-lg bg-cloud px-3 py-2.5 text-caption text-slate">
            USCIS also asks for proof of your H-4 status, your marriage certificate and proof that your spouse has an approved Form I-140 or an AC21
            extension. You&apos;ll see the full list before you download.
          </p>
        </>
      );

    case "stem":
      return (
        <>
          <TextQ
            id="degree"
            label="Your STEM degree and major"
            hint={`The form has room for ${LIMITS.degree} characters, for example "MS Comp Science".`}
            value={a.degree}
            onChange={(v) => set("degree", v)}
            error={p.degree}
            maxLength={LIMITS.degree}
          />
          <TextQ id="employer" label="Employer's name as listed in E-Verify" hint="Your employer can tell you the exact name." value={a.employer} onChange={(v) => set("employer", v)} error={p.employer} maxLength={LIMITS.employer} />
          <TextQ id="everifyId" label="Employer's E-Verify company ID" hint="Or their E-Verify client company ID. Your employer can give you this number." value={a.everifyId} onChange={(v) => set("everifyId", v)} error={p.everifyId} maxLength={LIMITS.everifyId} />
        </>
      );

    case "history":
      return (
        <>
          <p className="text-small text-slate">
            USCIS asks OPT applicants for every SEVIS number they used before and any CPT or OPT they had before, with the academic level. We write these in
            Part 6 on page 7. Leave a box empty if you have nothing to add.
          </p>
          <TextAreaQ id="previousSevis" label="SEVIS numbers you used before" hint="One per line." placeholder="N0012345678" value={a.previousSevis} onChange={(v) => set("previousSevis", v)} error={p.previousSevis} rows={3} />
          <TextAreaQ
            id="previousTraining"
            label="CPT or OPT you had before"
            hint="One per line: the kind, the academic level and the dates."
            placeholder="CPT, Bachelor's, 06/01/2024 to 08/15/2024"
            value={a.previousTraining}
            onChange={(v) => set("previousTraining", v)}
            error={p.previousTraining}
            rows={4}
          />
        </>
      );

    case "contact":
      return (
        <>
          <ChoiceQ
            id="english"
            label="Can you read and understand English, and did you understand every question?"
            value={a.english}
            onChange={(v) => set("english", v)}
            error={p.english}
            options={YES_NO}
            inline
          />
          {a.english === "no" && (
            <>
              <TextQ id="language" label="Language the interpreter read it to you in" value={a.language} onChange={(v) => set("language", v)} error={p.language} maxLength={LIMITS.language} />
              <p className="text-caption text-slate">Your interpreter fills in and signs Part 4 on pages 4 and 5 by hand.</p>
            </>
          )}
          <div className={grid2}>
            <TextQ id="dayPhone" type="tel" label="Daytime phone" value={a.dayPhone} onChange={(v) => set("dayPhone", v)} error={p.dayPhone} inputMode="tel" autoComplete="tel-national" />
            <TextQ id="mobile" type="tel" label="Mobile phone (if any)" value={a.mobile} onChange={(v) => set("mobile", v)} error={p.mobile} inputMode="tel" />
          </div>
          <TextQ id="email" type="email" label="Email (if any)" value={a.email} onChange={(v) => set("email", v)} error={p.email} maxLength={LIMITS.email} autoComplete="email" />
        </>
      );
  }
}
