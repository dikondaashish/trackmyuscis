"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, PenLine } from "lucide-react";
import { Dialog } from "@/components/app/Dialog";
import { api } from "@/components/app/documents/shared";
import { FormMessage } from "@/components/auth/FormMessage";
import { Spinner } from "@/components/ui/Spinner";
import { employerGaps, type I983Answers, type StepId } from "@/lib/form-fill/i983";
import { expectedSigner, PAD, type SignPart, type Signer, type Strokes } from "@/lib/form-fill/i983-sign";
import { appBtnPrimary, appBtnSecondary, appLink, appPanel } from "@/lib/ui";
import { ChoiceQ, TextQ } from "./fields";
import { formEvent } from "@/lib/form-events";

/**
 * Signing Form I-983 online (docs/i983-plan.md, phase 4). Optional: printing and signing by hand
 * stays the default. The signer types their name as it's on the form, may draw a signature too,
 * agrees to sign electronically and confirms the school accepts it.
 */

export type SignatureInfo = { signer: Signer; part: SignPart; name: string; signedAt: string; valid: boolean };
export type SignInput = { name: string; strokes: Strokes | null; signedOn: string; agree: true; dso: true };

const shortDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const today = () => new Date().toLocaleDateString("en-CA");

/** The student's signatures, loaded again whenever the answers change (a change can void one). */
export function useSignatures(a: I983Answers, onLocked: () => void) {
  const [list, setList] = useState<SignatureInfo[]>([]);
  const [available, setAvailable] = useState(false);

  const load = useCallback(async () => {
    const res = await api<{ available: boolean; signatures: SignatureInfo[] }>("/api/forms/i-983/sign");
    if (res.status === 423) return onLocked();
    if (res.ok) {
      setAvailable(res.data.available);
      setList(res.data.signatures);
    }
  }, [onLocked]);

  useEffect(() => {
    // Signatures depend on the answers: read them again after every save.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, a]);

  async function sign(part: SignPart, input: SignInput): Promise<{ error?: string; field?: string } | null> {
    const res = await api<{ signatures?: SignatureInfo[]; error?: string; field?: string }>("/api/forms/i-983/sign", { method: "POST", body: { part, ...input } });
    if (res.status === 423) {
      onLocked();
      return null;
    }
    if (!res.ok) return { error: res.data.error ?? "We couldn't save your signature. Please try again.", field: res.data.field };
    formEvent({ name: "Signed online", signer: "student", part });
    if (res.data.signatures) setList(res.data.signatures);
    return null;
  }

  async function remove(part: SignPart) {
    const res = await api("/api/forms/i-983/sign", { method: "DELETE", body: { part } });
    if (res.status === 423) return onLocked();
    void load();
  }

  const find = (signer: Signer, part: SignPart) => list.find((s) => s.signer === signer && s.part === part) ?? null;
  return { available, find, sign, remove };
}
export type Signatures = ReturnType<typeof useSignatures>;

/** One signature's state, in a few words. */
export function SignatureState({ info, theirs = false }: { info: SignatureInfo | null; theirs?: boolean }) {
  if (!info) return <span className="text-slate">Not signed online</span>;
  if (!info.valid) return <span className="text-amber">{theirs ? "Answers changed since they signed. Send a new link, or they sign by hand." : "Answers changed since signing. Sign again."}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-teal">
      <CheckCircle2 aria-hidden className="size-3.5" />
      Signed online {shortDay(info.signedAt)}
    </span>
  );
}

/** "Sign it" on the student's review: their own signature, and where their employer's stands. */
export function I983Signatures({ a, signatures, onGo }: { a: I983Answers; signatures: Signatures; onGo: (to: StepId) => void }) {
  const [open, setOpen] = useState(false);
  const mine = signatures.find("student", "plan");
  const theirs = signatures.find("employer", "plan");
  const gaps = employerGaps(a);
  const official = expectedSigner(a, "employer");
  if (!signatures.available) return null;

  return (
    <section className={appPanel} aria-labelledby="sign-title">
      <h2 id="sign-title" className="text-body font-semibold text-midnight">
        Sign it
      </h2>
      <p className="mt-0.5 text-small text-slate">Sign by hand, or online if your DSO accepts e-signatures.</p>
      <ul className="mt-3 divide-y divide-border">
        <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <div className="min-w-0">
            <p className="text-small font-medium text-midnight">You · Section 2</p>
            <p className="text-caption">
              {gaps.length && !mine ? <span className="text-slate">Fill in your employer&apos;s part first.</span> : <SignatureState info={mine} />}
            </p>
          </div>
          {gaps.length ? (
            <button type="button" onClick={() => onGo(gaps[0])} className={appBtnSecondary}>
              Finish the form
            </button>
          ) : mine?.valid ? (
            <button type="button" onClick={() => void signatures.remove("plan")} className={`${appLink} text-slate`}>
              Remove my signature
            </button>
          ) : (
            <button type="button" onClick={() => setOpen(true)} className={appBtnSecondary}>
              <PenLine aria-hidden className="size-4" />
              Sign online
            </button>
          )}
        </li>
        <li className="py-3">
          <p className="text-small font-medium text-midnight">{official || "Your employer"} · Sections 4 and 6</p>
          <p className="text-caption">
            {theirs ? <SignatureState info={theirs} theirs /> : <span className="text-slate">Signs by hand, or online after finishing their link.</span>}
          </p>
        </li>
      </ul>
      <SignDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Sign your training plan"
        expected={expectedSigner(a, "student")}
        who="student"
        onSign={async (input) => {
          const result = await signatures.sign("plan", input);
          if (!result) setOpen(false);
          return result;
        }}
      />
    </section>
  );
}

/** A small "Sign online" for an evaluation row, once it's written. */
export function EvalSign({ a, part, signatures }: { a: I983Answers; part: "mid" | "final"; signatures: Signatures }) {
  const [open, setOpen] = useState(false);
  const info = signatures.find("student", part);
  if (!signatures.available) return null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-3 text-caption">
      <SignatureState info={info} />
      {!info?.valid && (
        <button type="button" onClick={() => setOpen(true)} className={`${appLink} text-caption`}>
          Sign online
        </button>
      )}
      <SignDialog
        open={open}
        onClose={() => setOpen(false)}
        title={part === "mid" ? "Sign your 12-month evaluation" : "Sign your final evaluation"}
        expected={expectedSigner(a, "student")}
        who="student"
        onSign={async (input) => {
          const result = await signatures.sign(part, input);
          if (!result) setOpen(false);
          return result;
        }}
      />
    </div>
  );
}

const METHODS = [
  { value: "typed" as const, label: "Typed name" },
  { value: "drawn" as const, label: "Draw it" },
];

/** The signing dialog, for the student or the employer official. */
export function SignDialog({
  open,
  onClose,
  title,
  expected,
  who,
  studentName,
  onSign,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** The name printed on the form, which the signer must type. */
  expected: string;
  who: "student" | "employer";
  studentName?: string;
  onSign: (input: SignInput) => Promise<{ error?: string; field?: string } | null>;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={`Sign as ${expected}, the name on the form.`}>
      <SignForm expected={expected} who={who} studentName={studentName} onSign={onSign} onCancel={onClose} />
    </Dialog>
  );
}

function SignForm({ expected, who, studentName, onSign, onCancel }: { expected: string; who: "student" | "employer"; studentName?: string; onSign: (input: SignInput) => Promise<{ error?: string; field?: string } | null>; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [method, setMethod] = useState<"typed" | "drawn">("typed");
  const [strokes, setStrokes] = useState<Strokes>([]);
  const [agree, setAgree] = useState(false);
  const [dso, setDso] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | undefined>();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNameError(undefined);
    if (!name.trim()) return setNameError("Type your full name.");
    if (method === "drawn" && !strokes.length) return setError("Draw your signature, or use your typed name.");
    if (!agree || !dso) return setError("Tick both boxes to sign online.");
    setBusy(true);
    const result = await onSign({ name, strokes: method === "drawn" ? strokes : null, signedOn: today(), agree: true, dso: true });
    setBusy(false);
    if (result?.field === "signName") setNameError(result.error);
    else if (result?.error) setError(result.error);
  }

  const box = "mt-0.5 size-4 shrink-0 cursor-pointer accent-blue";
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <TextQ
        id="signName"
        label="Type your full name"
        hint={`As on the form: ${expected}`}
        value={name}
        onChange={(v) => {
          setName(v);
          setNameError(undefined);
        }}
        error={nameError}
        maxLength={120}
        autoComplete="name"
      />
      <ChoiceQ id="signMethod" label="Your signature" value={method} onChange={setMethod} options={METHODS} inline />
      {method === "typed" ? (
        <p aria-hidden className="min-h-12 rounded-lg border border-border bg-white px-4 py-2 text-h3 text-blue italic">
          {name.trim() || expected}
        </p>
      ) : (
        <SignaturePad strokes={strokes} onChange={setStrokes} />
      )}
      <label className="flex cursor-pointer items-start gap-2.5 text-small text-midnight">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className={box} />I agree to sign this form electronically. It counts as my signature.
      </label>
      <label className="flex cursor-pointer items-start gap-2.5 text-small text-midnight">
        <input type="checkbox" checked={dso} onChange={(e) => setDso(e.target.checked)} className={box} />
        {who === "student" ? "My DSO accepts electronic signatures." : `${studentName ?? "The student"} says their DSO accepts electronic signatures.`}
      </label>
      {error && <FormMessage tone="error">{error}</FormMessage>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={appBtnSecondary}>
          Cancel
        </button>
        <button type="submit" disabled={busy} className={appBtnPrimary}>
          {busy ? <Spinner /> : <PenLine aria-hidden className="size-4" />}
          Sign
        </button>
      </div>
    </form>
  );
}

/** A box to draw a signature with a finger, pen or mouse. Points are kept in a 600 x 200 box. */
function SignaturePad({ strokes, onChange }: { strokes: Strokes; onChange: (s: Strokes) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const current = useRef<number[] | null>(null);

  const paint = useCallback((all: Strokes) => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, PAD.width, PAD.height);
    ctx.strokeStyle = "#1B2A6B";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of all) {
      ctx.beginPath();
      ctx.moveTo(s[0], s[1]);
      for (let i = 2; i < s.length; i += 2) ctx.lineTo(s[i], s[i + 1]);
      if (s.length === 2) ctx.lineTo(s[0] + 0.5, s[1]);
      ctx.stroke();
    }
  }, []);

  useEffect(() => paint(strokes), [paint, strokes]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
    return [clamp(((e.clientX - r.left) / r.width) * PAD.width, PAD.width), clamp(((e.clientY - r.top) / r.height) * PAD.height, PAD.height)];
  };

  return (
    <div>
      <canvas
        ref={ref}
        width={PAD.width}
        height={PAD.height}
        aria-label="Draw your signature here"
        className="block aspect-[3/1] w-full cursor-crosshair touch-none rounded-lg border border-border bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          current.current = point(e);
          paint([...strokes, current.current]);
        }}
        onPointerMove={(e) => {
          const s = current.current;
          if (!s) return;
          const [x, y] = point(e);
          // Skip points that barely moved, to keep the signature small.
          if (Math.abs(x - s[s.length - 2]) + Math.abs(y - s[s.length - 1]) < 3) return;
          s.push(x, y);
          paint([...strokes, s]);
        }}
        onPointerUp={() => {
          if (current.current) onChange([...strokes, current.current].slice(-60));
          current.current = null;
        }}
      />
      <div className="mt-1 flex justify-between text-caption text-slate">
        <span>Sign with your finger, pen or mouse.</span>
        <button type="button" onClick={() => onChange([])} className={`${appLink} text-caption`}>
          Clear
        </button>
      </div>
    </div>
  );
}
