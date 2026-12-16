"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Pencil, PenLine, ShieldCheck } from "lucide-react";
import { FormMessage } from "@/components/auth/FormMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { EVAL_TITLES, i983Sheet, I983_EDITION, type EvalKind, type I983Answers, type StepId } from "@/lib/form-fill/i983";
import { asAnswers, checkEmployerStep, cleanEmployer, EMPLOYER_STEPS, firstEmployerIncomplete, type EmployerAnswers } from "@/lib/form-fill/i983-share";
import { expectedSigner } from "@/lib/form-fill/i983-sign";
import { appBtnPrimary, appBtnSecondary, appCard, appLink, appPanel } from "@/lib/ui";
import { FormFlow, ReviewError, type FormSpec, type Persist, type ReviewProps } from "./FormFillShell";
import { I983Audience, I983Screen } from "./I983Screens";
import { SignDialog } from "./I983Sign";
import { formEvent, type FormPart } from "@/lib/form-events";

type Loaded = { purpose: "plan"; studentName: string; employerName: string; status: "open" | "finished"; finishedAt: string | null; expiresAt: string; answers: EmployerAnswers; signedAt: string | null };
type LoadedEval = {
  purpose: EvalKind;
  studentName: string;
  employerName: string;
  status: "open" | "finished";
  expiresAt: string;
  evaluation: { from: string; to: string; text: string };
  signer: string;
  signedAt: string | null;
};
/** How the employer reaches the form: the link's token, or their own sign-in and the link's id. */
type Access = { token: string } | { shareId: string };

type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "open"; data: Loaded }
  | { kind: "finished"; data: Loaded }
  | { kind: "evaluation"; data: LoadedEval };

const TITLES: Partial<Record<StepId, string>> = {
  employer: "Your organization",
  job: "The job",
  site: "Work site and who signs",
  role: "The student's role",
  goals: "Goals and objectives",
  oversight: "How you supervise the student",
  measures: "How progress is measured",
  remarks: "Anything else (optional)",
};

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
/** A form date (YYYY-MM-DD), shown as written, whatever the reader's time zone. */
const formDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

async function call<T>(body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T & { error?: string; step?: StepId } }> {
  const res = await fetch("/api/forms/i-983/employer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

/**
 * The employer's side of a student's Form I-983 (docs/i983-plan.md, phase 2). No account: the
 * token after "#" in the link is the key, and it never reaches our server logs. The employer sees
 * the employer sections, the training plan and the student's name, never Section 1. An
 * evaluation link shows only the student's name and that evaluation, to read and sign.
 */
export function I983Employer({ shareId }: { shareId?: string } = {}) {
  const [access, setAccess] = useState<Access>({ token: "" });
  const [view, setView] = useState<View>({ kind: "loading" });

  useEffect(() => {
    // From the employer page: the signed-in employer opens one of their students' forms by id.
    // From a link: the token is read from the address once, in the browser only.
    const a: Access = shareId ? { shareId } : { token: window.location.hash.slice(1) };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAccess(a);
    if ("token" in a && !a.token) return setView({ kind: "error", message: "This link is missing its code. Open the link from the email again, or ask the student to send a new one." });
    void call<Loaded | LoadedEval>({ ...a, action: "load" }).then((res) => {
      if (!res.ok) return setView({ kind: "error", message: res.data.error ?? "We couldn't open this link. Please try again." });
      const data = res.data;
      if (data.purpose === "mid" || data.purpose === "final") return setView({ kind: "evaluation", data });
      setView({ kind: data.status === "finished" ? "finished" : "open", data: { ...data, purpose: "plan" } as Loaded });
    });
  }, [shareId]);

  if (view.kind === "loading") {
    return (
      <div className="mt-6 flex flex-col gap-3" aria-hidden>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }
  if (view.kind === "error") {
    return (
      <div className={`${appCard} mt-6 p-5`}>
        <FormMessage tone="error">{view.message}</FormMessage>
      </div>
    );
  }
  if (view.kind === "evaluation") return <Evaluation data={view.data} access={access} />;
  if (view.kind === "finished") return <Thanks data={view.data} access={access} />;
  const finished = (answers: EmployerAnswers) => {
    setView({ kind: "finished", data: { ...view.data, answers, status: "finished", finishedAt: new Date().toISOString(), signedAt: null } });
    // The thank-you is short: bring it into view instead of leaving the page at the footer.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return <EmployerFlow access={access} data={view.data} onFinished={finished} />;
}

function Intro({ data }: { data: Loaded }) {
  return (
    <section className={`${appPanel} mt-6`} aria-labelledby="intro-title">
      <h2 id="intro-title" className="text-body font-semibold text-midnight">
        {data.studentName} asked you to fill in your part
      </h2>
      <p className="mt-1 text-small text-slate">Check what they entered, fill in the rest and send it back. Saved as you go, until {longDate(data.expiresAt)}.</p>
      <p className="mt-2 flex gap-2 text-caption text-slate">
        <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
        TrackMyUSCIS isn&apos;t the government. You won&apos;t see the student&apos;s immigration numbers.
      </p>
    </section>
  );
}

function EmployerFlow({ access, data, onFinished }: { access: Access; data: Loaded; onFinished: (answers: EmployerAnswers) => void }) {
  const spec = useMemo<FormSpec<I983Answers, StepId>>(() => {
    function Review(props: ReviewProps<I983Answers, StepId>) {
      return <SendBack {...props} access={access} studentName={data.studentName} onFinished={onFinished} />;
    }
    return {
      api: "",
      form: "I-983",
      edition: I983_EDITION,
      firstStep: "employer",
      steps: () =>
        EMPLOYER_STEPS.map((id) => ({
          id,
          title: TITLES[id] ?? id,
          note: id === "employer" ? "Check each answer and fill in the rest." : undefined,
        })),
      check: checkEmployerStep,
      firstIncomplete: firstEmployerIncomplete,
      clean: (raw) => asAnswers(cleanEmployer(raw)),
      Screen: I983Screen,
      Review,
    };
  }, [access, data.studentName, onFinished]);

  const persist: Persist<I983Answers> = async (answers) => {
    const res = await call<{ savedAt: string }>({ ...access, action: "save", answers });
    if (!res.ok) return { ok: false, error: res.data.error ?? "We couldn't save your answers. Please try again." };
    return { ok: true, savedAt: res.data.savedAt };
  };

  return (
    <>
      <Intro data={data} />
      <I983Audience.Provider value="employer">
        <FormFlow
          spec={spec}
          draft={{ answers: asAnswers(data.answers), savedAt: null, edition: I983_EDITION, currentEdition: I983_EDITION, prefilledFrom: [] }}
          onLocked={() => undefined}
          onDeleted={() => undefined}
          persist={persist}
        />
      </I983Audience.Provider>
    </>
  );
}

function SendBack({ a, headingRef, onGo, access, studentName, onFinished }: ReviewProps<I983Answers, StepId> & { access: Access; studentName: string; onFinished: (answers: EmployerAnswers) => void }) {
  const rows = i983Sheet(a).filter((r) => r.item !== "Section 1");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function finish() {
    setError(null);
    setBusy(true);
    const res = await call({ ...access, action: "finish" });
    setBusy(false);
    if (res.data.step) return onGo(res.data.step);
    if (!res.ok) return setError(res.data.error ?? "We couldn't send it back. Please try again.");
    formEvent({ name: "Employer part sent back" });
    onFinished(cleanEmployer(a));
  }

  return (
    <div className="mt-4 flex flex-col gap-5">
      <section className={appPanel} aria-labelledby="review-title">
        <h2 id="review-title" ref={headingRef} tabIndex={-1} className="text-body font-semibold text-midnight outline-none">
          Check your answers
        </h2>
        <dl className="mt-3 divide-y divide-border">
          {rows.map((r, i) => (
            <div key={`${r.label}-${i}`} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[9rem_1fr_auto] sm:items-start">
              <dt className="text-caption text-slate">
                {r.item}
                <span className="block text-small font-medium text-midnight sm:mt-0.5">{r.label}</span>
              </dt>
              <dd className="line-clamp-4 text-small break-words whitespace-pre-line text-midnight sm:pt-[1.125rem]">{r.value || <span className="text-slate">Not answered</span>}</dd>
              <dd className="sm:pt-4">
                <button type="button" onClick={() => onGo(r.step)} className={appLink}>
                  <Pencil aria-hidden className="size-3" />
                  Change<span className="sr-only"> {r.label}</span>
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={appPanel} aria-labelledby="send-title">
        <h2 id="send-title" className="text-body font-semibold text-midnight">
          Send it back to {studentName}
        </h2>
        <p className="mt-0.5 text-small text-slate">Then sign it online or by hand. You can&apos;t edit it after sending.</p>
        <ReviewError message={error} />
        <button type="button" onClick={() => void finish()} disabled={busy} className={`${appBtnPrimary} mt-4`}>
          {busy ? (
            <>
              <Spinner />
              Sending…
            </>
          ) : (
            `Send it back to ${studentName}`
          )}
        </button>
      </section>
    </div>
  );
}

function Thanks({ data, access }: { data: Loaded; access: Access }) {
  const expected = expectedSigner(asAnswers(data.answers), "employer");
  return (
    <>
      <section className={`${appCard} enter mt-6 px-5 py-8 text-center sm:px-8`}>
        <CheckCircle2 aria-hidden className="mx-auto size-8 text-teal" />
        <h2 className="mt-3 text-body font-semibold text-midnight">Thank you. {data.studentName} has your answers.</h2>
        <p className="mx-auto mt-1 max-w-md text-small text-slate">Need a change? Ask them for a new link.</p>
      </section>
      {expected && (
        <EmployerSign part="plan" access={access} expected={expected} studentName={data.studentName} signedAt={data.signedAt} heading="Sign Sections 4 and 6" dialogTitle="Sign the training plan" />
      )}
    </>
  );
}

/** An evaluation link: the student's evaluation, read-only, then signing it. */
function Evaluation({ data, access }: { data: LoadedEval; access: Access }) {
  const title = EVAL_TITLES[data.purpose].toLowerCase();
  return (
    <>
      <section className={`${appPanel} enter mt-6`} aria-labelledby="intro-title">
        <h2 id="intro-title" className="text-body font-semibold text-midnight">
          {data.studentName} asked you to sign their {title}
        </h2>
        <p className="mt-1 text-small text-slate">Read it, then sign online or by hand.</p>
        <p className="mt-2 flex gap-2 text-caption text-slate">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
          TrackMyUSCIS isn&apos;t the government. You see only this evaluation.
        </p>
      </section>
      <section className={`${appPanel} mt-4`} aria-labelledby="eval-title">
        <h2 id="eval-title" className="text-body font-semibold text-midnight">
          {EVAL_TITLES[data.purpose]}
        </h2>
        {data.evaluation.from && data.evaluation.to && (
          <p className="mt-0.5 text-small text-slate tabular-nums">
            {formDay(data.evaluation.from)} to {formDay(data.evaluation.to)}
          </p>
        )}
        <p className="mt-3 text-small break-words whitespace-pre-line text-midnight">{data.evaluation.text}</p>
      </section>
      {data.signer && (
        <EmployerSign
          part={data.purpose}
          access={access}
          expected={data.signer}
          studentName={data.studentName}
          signedAt={data.signedAt}
          heading={`Sign the ${title}`}
          dialogTitle={`Sign the ${title}`}
          until={data.status === "open" ? data.expiresAt : null}
        />
      )}
    </>
  );
}

/** The employer official's signature: done, or "Sign online" with the signing dialog. */
function EmployerSign({
  access,
  expected,
  studentName,
  signedAt: first,
  heading,
  dialogTitle,
  until = null,
  part,
}: {
  part: FormPart;
  access: Access;
  expected: string;
  studentName: string;
  signedAt: string | null;
  heading: string;
  dialogTitle: string;
  until?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [signedAt, setSignedAt] = useState(first);
  return (
    <section className={`${appPanel} mt-4`} aria-labelledby="sign-title">
      <h2 id="sign-title" className="text-body font-semibold text-midnight">
        {heading}
      </h2>
      {signedAt ? (
        <p className="mt-1 flex items-center gap-1.5 text-small text-teal">
          <CheckCircle2 aria-hidden className="size-4" />
          Signed online {longDate(signedAt)}. {studentName} gets it on their form.
        </p>
      ) : (
        <>
          <p className="mt-0.5 text-small text-slate">
            {expected} signs online here{until ? ` by ${longDate(until)}` : ""}, or by hand when {studentName} brings the form.
          </p>
          <button type="button" onClick={() => setOpen(true)} className={`${appBtnSecondary} mt-4`}>
            <PenLine aria-hidden className="size-4" />
            Sign online
          </button>
        </>
      )}
      <SignDialog
        open={open}
        onClose={() => setOpen(false)}
        title={dialogTitle}
        expected={expected}
        who="employer"
        studentName={studentName}
        onSign={async (input) => {
          const res = await call<{ signedAt: string }>({ ...access, action: "sign", ...input });
          if (!res.ok) return { error: res.data.error ?? "We couldn't save the signature. Please try again.", field: (res.data as { field?: string }).field };
          formEvent({ name: "Signed online", signer: "employer", part });
          setSignedAt(res.data.signedAt);
          setOpen(false);
          return null;
        }}
      />
    </section>
  );
}
