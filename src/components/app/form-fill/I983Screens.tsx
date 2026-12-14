"use client";

import { createContext, useContext } from "react";
import { X } from "lucide-react";
import type { Problems } from "@/lib/form-fill/common";
import { US_STATES } from "@/lib/form-fill/common";
import { BOX_FITS, DEGREE_LEVELS, LIMITS, MAX_OTHER_COMP, stemEnd, type DegreeLevel, type I983Answers, type PlanKey, type StepId } from "@/lib/form-fill/i983";
import { appIconBtn } from "@/lib/ui";
import { AddButton, ChoiceQ, SelectQ, TextAreaQ, TextQ, type SetAnswer } from "./fields";

type Props = { a: I983Answers; p: Problems; set: SetAnswer };

const YES_NO = [
  { value: "yes" as const, label: "Yes" },
  { value: "no" as const, label: "No" },
];
const STATE_OPTIONS = [{ value: "", label: "Choose" }, ...US_STATES.map((s) => ({ value: s, label: s }))];
const DEGREE_OPTIONS = (Object.keys(DEGREE_LEVELS) as Exclude<DegreeLevel, "">[]).map((k) => ({ value: k, label: DEGREE_LEVELS[k] }));
const grid2 = "grid gap-4 sm:grid-cols-2";

/** Who is answering: the student, or their employer through the employer link. Changes only the wording. */
export const I983Audience = createContext<"student" | "employer">("student");
const useEmployer = () => useContext(I983Audience) === "employer";

/** What a DSO looks for in each Section 5 box, and a short example. Examples are for one kind of job only. */
const PLAN_HELP: Record<PlanKey, { label: string; look: string[]; example: string; employer: { label: string; look: string[] } }> = {
  role: {
    label: "Your role, and how it builds on your STEM degree",
    look: ["Your job title and team", "The main work you do", "Which parts of your degree you use, like specific courses or skills"],
    employer: {
      label: "The student's role, and how it builds on their STEM degree",
      look: ["The student's job title and team", "The main work they do", "Which parts of their degree they use, like specific courses or skills"],
    },
    example:
      "I'm a Software Engineer on the Data Platform team. I design and build data pipelines in Python and SQL, write tests and take part in design reviews. The work builds directly on my M.S. in Computer Science, in particular my courses in distributed systems, databases and algorithms.",
  },
  goals: {
    label: "Your goals and how you'll reach them",
    look: ["Specific skills or knowledge you'll gain, not \"learn a lot\"", "How you'll gain each one: projects, mentoring, training", "Rough timing helps, like \"in the first six months\""],
    employer: {
      label: "The student's goals and how they'll reach them",
      look: ["Specific skills or knowledge they'll gain, not \"learn a lot\"", "How they'll gain each one: projects, mentoring, training", "Rough timing helps, like \"in the first six months\""],
    },
    example:
      "Goal 1: design reliable distributed data pipelines. In the first six months I'll build two production pipelines, with a senior engineer reviewing each design. Goal 2: learn cloud infrastructure by owning our deployment scripts, alongside the company's internal training course. Goal 3: lead a small project from design to launch by month 18.",
  },
  oversight: {
    label: "How your employer supervises you",
    look: ["Who supervises you, and how often you meet", "Reviews of your work, like code or design reviews", "Any training program your employer has for people in your role"],
    employer: {
      label: "How you supervise the student",
      look: ["Who supervises the student, and how often you meet", "Reviews of their work, like code or design reviews", "Any training program you have for people in this role"],
    },
    example:
      "My manager, the team's engineering manager, supervises my work. We meet one-on-one every week to review progress against my goals. Every change I make is reviewed by a senior engineer before it ships. The company's onboarding and engineering training program applies to all new engineers.",
  },
  measures: {
    label: "How your employer measures your progress",
    look: ["How your employer checks that you're learning: reviews, goals, feedback", "How often that happens", "That it's the same as for others in your role"],
    employer: {
      label: "How you measure the student's progress",
      look: ["How you check that they're learning: reviews, goals, feedback", "How often that happens", "That it's the same as for others in this role"],
    },
    example:
      "My progress is measured in the company's twice-yearly performance reviews against written goals, and in quarterly check-ins with my manager. Feedback from design reviews and the results of my projects are part of each review. These are the same measures used for all engineers in this role.",
  },
  remarks: {
    label: "Additional remarks (optional)",
    look: ["Anything that helps explain the plan", "For example, that your employer attaches its own training program"],
    employer: { label: "Additional remarks (optional)", look: ["Anything that helps explain the plan", "For example, that you attach your own training program"] },
    example: "My employer's written training program for new engineers is attached.",
  },
};

function PlanBox({ id, a, p, set }: Props & { id: PlanKey }) {
  const employer = useEmployer();
  const help = employer ? { ...PLAN_HELP[id], ...PLAN_HELP[id].employer } : PLAN_HELP[id];
  const length = a[id].trim().length;
  const limit = id === "remarks" ? LIMITS.remarks : LIMITS.plan;
  return (
    <>
      <div className="rounded-lg bg-cloud px-3 py-2.5">
        <p className="text-small font-medium text-midnight">{employer ? "What the student's DSO looks for" : "What your DSO looks for"}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-small text-slate">
          {help.look.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <details className="mt-2">
          <summary className="min-h-8 cursor-pointer text-small font-medium text-blue">See an example</summary>
          <p className="mt-1 text-small text-slate">
            <span className="font-medium text-midnight">Example, for a software engineer: </span>
            {help.example}
          </p>
          <p className="mt-1 text-caption text-slate">{employer ? "Write about this job." : "Write about your own job."} A DSO can tell when a plan is copied.</p>
        </details>
      </div>
      <TextAreaQ
        id={id}
        label={help.label}
        hint={
          <span className="tabular-nums">
            {length.toLocaleString("en-US")} characters. About {BOX_FITS.toLocaleString("en-US")} fit in the box on the form; longer answers continue on an attached
            page.
          </span>
        }
        value={a[id]}
        onChange={(v) => set(id, v.slice(0, limit))}
        error={p[id]}
        rows={id === "remarks" ? 4 : 8}
      />
    </>
  );
}

/** The questions on one screen. */
export function I983Screen({ step, a, p, set }: Props & { step: StepId }) {
  const employer = useEmployer();
  switch (step) {
    case "student":
      return (
        <>
          <div className={grid2}>
            <TextQ id="family" label="Family name (surname)" value={a.family} onChange={(v) => set("family", v)} error={p.family} maxLength={LIMITS.name} autoComplete="family-name" />
            <TextQ id="given" label="Given name" value={a.given} onChange={(v) => set("given", v)} error={p.given} maxLength={LIMITS.name} autoComplete="given-name" />
          </div>
          <TextQ id="email" type="email" label="Email" hint="The one your school and employer use to reach you." value={a.email} onChange={(v) => set("email", v)} error={p.email} maxLength={LIMITS.email} autoComplete="email" />
        </>
      );

    case "school":
      return (
        <>
          <TextQ id="school" label="School recommending your STEM OPT" hint="The school that issues your I-20 now." value={a.school} onChange={(v) => set("school", v)} error={p.school} maxLength={LIMITS.short} />
          <ChoiceQ id="sameSchool" label="Did you earn your STEM degree at this school?" value={a.sameSchool} onChange={(v) => set("sameSchool", v)} options={YES_NO} error={p.sameSchool} inline />
          {a.sameSchool === "no" && (
            <TextQ id="degreeSchool" label="School where you earned your STEM degree" value={a.degreeSchool} onChange={(v) => set("degreeSchool", v)} error={p.degreeSchool} maxLength={LIMITS.short} />
          )}
          <TextQ
            id="schoolCode"
            label="SEVIS school code"
            hint="On your I-20 under School Code: 15 letters and numbers, like NYC214F00639000."
            value={a.schoolCode}
            onChange={(v) => set("schoolCode", v.replace(/\s/g, ""))}
            error={p.schoolCode}
            maxLength={15}
            upper
          />
          <TextQ id="dsoName" label="Your DSO's name" hint="Your international student adviser. Their name is on page 1 of your I-20." value={a.dsoName} onChange={(v) => set("dsoName", v)} error={p.dsoName} maxLength={LIMITS.name} />
          <div className={grid2}>
            <TextQ id="dsoEmail" type="email" label="DSO's email" value={a.dsoEmail} onChange={(v) => set("dsoEmail", v)} error={p.dsoEmail} maxLength={LIMITS.email} />
            <TextQ id="dsoPhone" type="tel" label="DSO's phone" value={a.dsoPhone} onChange={(v) => set("dsoPhone", v)} error={p.dsoPhone} maxLength={20} inputMode="tel" />
          </div>
        </>
      );

    case "degree":
      return (
        <>
          <TextQ id="sevis" label="Your SEVIS ID" hint="On your I-20, at the top: N and 10 digits." prefix="N" value={a.sevis} onChange={(v) => set("sevis", v.replace(/\D/g, ""))} error={p.sevis} maxLength={10} inputMode="numeric" />
          <div className={grid2}>
            <TextQ id="major" label="Your STEM major" value={a.major} onChange={(v) => set("major", v)} error={p.major} maxLength={LIMITS.name} />
            <TextQ id="cip" label="CIP code" hint="On your I-20 next to your major, like 11.0701." value={a.cip} onChange={(v) => set("cip", v)} error={p.cip} maxLength={7} inputMode="decimal" />
          </div>
          <ChoiceQ id="degreeLevel" label="Your STEM degree" value={a.degreeLevel} onChange={(v) => set("degreeLevel", v)} options={DEGREE_OPTIONS} error={p.degreeLevel} inline />
          <TextQ id="dateAwarded" type="date" label="Date the degree was awarded" value={a.dateAwarded} onChange={(v) => set("dateAwarded", v)} error={p.dateAwarded} />
          <ChoiceQ
            id="priorDegree"
            label="Is this STEM OPT based on an earlier degree?"
            hint="Yes only if it's based on an earlier STEM degree, not the degree your current OPT is for."
            value={a.priorDegree}
            onChange={(v) => set("priorDegree", v)}
            options={YES_NO}
            error={p.priorDegree}
            inline
          />
          <TextQ
            id="eadNumber"
            label="Your work permit card number"
            hint="The Card # on your current work permit (EAD): 3 letters and 10 digits."
            value={a.eadNumber}
            onChange={(v) => set("eadNumber", v.replace(/\s/g, ""))}
            error={p.eadNumber}
            maxLength={13}
            upper
          />
        </>
      );

    case "period":
      return (
        <>
          <TextQ
            id="periodFrom"
            type="date"
            label="First day of your STEM OPT"
            hint="Usually the day after your current OPT ends: the Card Expires date on your work permit, plus one day."
            value={a.periodFrom}
            onChange={(v) => {
              // Keep the last day in step with the first while it still holds our 24-month guess.
              if (!a.periodTo || a.periodTo === stemEnd(a.periodFrom)) set("periodTo", v ? stemEnd(v) : "");
              set("periodFrom", v);
            }}
            error={p.periodFrom}
          />
          <TextQ id="periodTo" type="date" label="Last day of your STEM OPT" hint="24 months after the first day, less one day. We fill it in for you." value={a.periodTo} onChange={(v) => set("periodTo", v)} error={p.periodTo} />
        </>
      );

    case "employer":
      return (
        <>
          <TextQ id="employer" label="Employer name" value={a.employer} onChange={(v) => set("employer", v)} error={p.employer} maxLength={LIMITS.short} />
          <TextQ id="website" label="Employer website" value={a.website} onChange={(v) => set("website", v)} error={p.website} maxLength={LIMITS.short} />
          <TextQ id="ein" label="Employer ID number (EIN)" hint={employer ? "9 digits, as on your tax filings." : "9 digits. HR or payroll can tell you. It's also in box b of a W-2."} value={a.ein} onChange={(v) => set("ein", v)} error={p.ein} maxLength={10} inputMode="numeric" />
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <TextQ id="street" label="Street address" value={a.street} onChange={(v) => set("street", v)} error={p.street} maxLength={LIMITS.short} autoComplete="off" />
            <TextQ id="suite" label="Suite" value={a.suite} onChange={(v) => set("suite", v)} error={p.suite} maxLength={20} />
          </div>
          <TextQ id="city" label="City" value={a.city} onChange={(v) => set("city", v)} error={p.city} maxLength={LIMITS.name} />
          <div className={grid2}>
            <SelectQ id="state" label="State" value={a.state} onChange={(v) => set("state", v)} options={STATE_OPTIONS} error={p.state} />
            <TextQ id="zip" label="ZIP code" value={a.zip} onChange={(v) => set("zip", v.replace(/\D/g, ""))} error={p.zip} maxLength={5} inputMode="numeric" />
          </div>
        </>
      );

    case "job":
      return (
        <>
          <div className={grid2}>
            <TextQ id="startDate" type="date" label={employer ? "The student's start date" : "Start date of the job"} value={a.startDate} onChange={(v) => set("startDate", v)} error={p.startDate} />
            <TextQ id="hours" label="Hours per week" hint="At least 20." value={a.hours} onChange={(v) => set("hours", v.replace(/\D/g, ""))} error={p.hours} maxLength={2} inputMode="numeric" />
          </div>
          <TextQ id="salary" label="Yearly salary" prefix="$" value={a.salary} onChange={(v) => set("salary", v.replace(/[^\d,]/g, ""))} error={p.salary} maxLength={12} inputMode="numeric" />
          <div className="flex flex-col gap-2">
            <p className="text-small font-medium text-midnight">Other compensation (if any)</p>
            <p className="-mt-1.5 text-caption text-slate">Like health insurance or a stock grant, with an estimated value if you know it.</p>
            {a.otherComp.map((c, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextQ id={`otherComp.${i}`} label={`Compensation ${i + 1}`} value={c} onChange={(v) => set(`otherComp.${i}`, v)} error={p[`otherComp.${i}`]} maxLength={LIMITS.short} />
                </div>
                <button type="button" onClick={() => set("otherComp", a.otherComp.filter((_, j) => j !== i))} className={`${appIconBtn} mb-0.5`} aria-label={`Remove compensation ${i + 1}`}>
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            ))}
            {a.otherComp.length < MAX_OTHER_COMP && <AddButton onClick={() => set("otherComp", [...a.otherComp, ""])}>Add compensation</AddButton>}
          </div>
          <div className={grid2}>
            <TextQ id="employees" label="Full-time employees in the U.S." value={a.employees} onChange={(v) => set("employees", v)} error={p.employees} maxLength={9} inputMode="numeric" />
            <TextQ id="naics" label="NAICS code" hint={employer ? "2 to 6 digits for your industry." : "2 to 6 digits for the employer's industry. HR knows it."} value={a.naics} onChange={(v) => set("naics", v.replace(/\D/g, ""))} error={p.naics} maxLength={6} inputMode="numeric" />
          </div>
        </>
      );

    case "site":
      return (
        <>
          <ChoiceQ id="siteSame" label={employer ? "Does the student work at the address above?" : "Do you work at the employer's address?"} value={a.siteSame} onChange={(v) => set("siteSame", v)} options={YES_NO} error={p.siteSame} inline />
          {a.siteSame === "no" && (
            <>
              <TextQ id="siteName" label="Work site name" value={a.siteName} onChange={(v) => set("siteName", v)} error={p.siteName} maxLength={LIMITS.short} />
              <TextQ id="siteAddress" label="Work site address" hint="Street, city, state and ZIP." value={a.siteAddress} onChange={(v) => set("siteAddress", v)} error={p.siteAddress} maxLength={LIMITS.short} />
            </>
          )}
          <p className="text-small font-medium text-midnight">{employer ? "The student's supervisor" : "Your supervisor"}</p>
          <div className={grid2}>
            <TextQ id="officialName" label="Name" value={a.officialName} onChange={(v) => set("officialName", v)} error={p.officialName} maxLength={LIMITS.name} />
            <TextQ id="officialTitle" label="Job title" value={a.officialTitle} onChange={(v) => set("officialTitle", v)} error={p.officialTitle} maxLength={LIMITS.name} />
            <TextQ id="officialEmail" type="email" label="Email" value={a.officialEmail} onChange={(v) => set("officialEmail", v)} error={p.officialEmail} maxLength={LIMITS.email} />
            <TextQ id="officialPhone" type="tel" label="Phone" value={a.officialPhone} onChange={(v) => set("officialPhone", v)} error={p.officialPhone} maxLength={20} inputMode="tel" />
          </div>
          <ChoiceQ
            id="signerSame"
            label={employer ? "Will the supervisor also sign the form for your organization?" : "Will your supervisor sign the form for your employer?"}
            hint="Sections 4 and 6 are signed by someone who can sign for the employer, often a manager or someone in HR."
            value={a.signerSame}
            onChange={(v) => set("signerSame", v)}
            options={YES_NO}
            error={p.signerSame}
            inline
          />
          {a.signerSame === "no" && (
            <div className={grid2}>
              <TextQ id="signerName" label="Who signs: name" value={a.signerName} onChange={(v) => set("signerName", v)} error={p.signerName} maxLength={LIMITS.name} />
              <TextQ id="signerTitle" label="Their job title" value={a.signerTitle} onChange={(v) => set("signerTitle", v)} error={p.signerTitle} maxLength={LIMITS.name} />
            </div>
          )}
        </>
      );

    case "role":
    case "goals":
    case "oversight":
    case "measures":
    case "remarks":
      return <PlanBox id={step} a={a} p={p} set={set} />;
  }
}
