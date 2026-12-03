"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, ChevronLeft, Mail, Pencil, RefreshCw } from "lucide-react";
import { AppWindow } from "@/components/home/AppWindow";
import { DecisionBars, DECIDED, OutcomeRing, PaceChart } from "@/components/home/DemoCharts";
import { CountUp, InView, useReducedMotion } from "@/components/home/motion";
import { delay } from "@/components/home/delay";
import { MiniSidebar } from "@/components/home/ProductShots";
import { StatusBadge } from "@/components/ui/StatusBadge";

/*
 * The homepage hero's working demo: one made-up saved case in an app window. As the page
 * scrolls, the window stays put and its page scrolls inside it, from the status down to the
 * decision estimate and the charts, which answer the mouse. Tabs jump like the real case page.
 * Reduced motion: no pinning; the window scrolls on its own like a normal box.
 */

const PARTS = [
  { id: "status", label: "Status" },
  { id: "decision", label: "Decision date" },
  { id: "real", label: "Real cases" },
];

const card = "rounded-xl border border-border bg-white p-3 sm:p-4";
const planPill = "shrink-0 rounded-full bg-ice px-2 py-0.5 text-caption font-medium text-blue";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Page scroll that maps to the inner page: a short still moment at each end. */
const HOLD_START = 0.06;
const HOLD_SPAN = 0.84;

const HISTORY = [
  { s: "Case Is Being Actively Reviewed By USCIS", d: "Oct 2, 2026" },
  { s: "Fingerprints Were Taken", d: "Sep 19, 2026" },
  { s: "Biometrics appointment scheduled", d: "Sep 6, 2026" },
  { s: "Case Was Received", d: "Aug 29, 2026" },
];
const RECENT = [
  { received: "Jul 14", decided: "Nov 21", days: 130 },
  { received: "Jul 22", decided: "Nov 25", days: 126 },
  { received: "Aug 2", decided: "Nov 28", days: 118 },
  { received: "Jul 9", decided: "Dec 1", days: 145 },
  { received: "Jul 30", decided: "Dec 2", days: 125 },
];

export function HeroDemo() {
  const track = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mode = reduce === null ? "pending" : reduce ? "free" : "pinned";
  const [part, setPart] = useState(0);
  const [moved, setMoved] = useState(false);
  const [toast, setToast] = useState(false);

  /** Where the inner page is, from the page's scroll. */
  function measure() {
    const t = track.current, s = sticky.current, v = viewport.current, c = content.current;
    if (!t || !s || !v || !c) return null;
    const r = t.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(s).top) || 0;
    const dist = Math.max(1, r.height - s.offsetHeight);
    const max = Math.max(0, c.scrollHeight - v.clientHeight);
    return { r, top, dist, max, c };
  }

  useEffect(() => {
    if (mode !== "pinned") return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const m = measure();
      if (!m) return;
      const p = clamp((m.top - m.r.top) / m.dist);
      const y = clamp((p - HOLD_START) / HOLD_SPAN) * m.max;
      m.c.style.transform = `translate3d(0, ${-y}px, 0)`;
      if (thumb.current) thumb.current.style.transform = `translate3d(0, ${clamp(y / (m.max || 1)) * 300}%, 0)`;
      let idx = 0;
      m.c.querySelectorAll<HTMLElement>("[data-part]").forEach((a, i) => {
        if (a.offsetTop - (viewport.current?.clientHeight ?? 600) * 0.45 <= y) idx = i;
      });
      setPart(idx);
      setMoved(p > 0.03);
      setToast(p > 0.9);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode]);

  /** A tab scrolls the page to the point where that part of the case page is at the top. */
  function go(i: number) {
    const m = measure();
    const anchor = content.current?.querySelectorAll<HTMLElement>("[data-part]")[i];
    if (!m || !anchor) return;
    if (mode === "free") {
      viewport.current?.scrollTo({ top: anchor.offsetTop, behavior: "smooth" });
      return;
    }
    const q = clamp(anchor.offsetTop / (m.max || 1));
    const p = i === 0 ? 0 : q * HOLD_SPAN + HOLD_START + 0.001;
    window.scrollTo({ top: window.scrollY + m.r.top - m.top + p * m.dist, behavior: "smooth" });
  }

  return (
    <div ref={track} className={mode === "pinned" ? "h-[260vh]" : ""}>
      <div ref={sticky} className="sticky top-20 lg:top-24">
        <div className="relative">
          <AppWindow
            path="/dashboard/cases"
            description="A working example of a saved case in TrackMyUSCIS, with made-up values. Scrolling moves through its status, steps and history, when a decision is likely with a chart of when similar cases were decided, recent decisions, this month's pace and how recent decisions went."
          >
            <div className="flex h-[min(640px,calc(100svh-9rem))] min-h-[440px]">
              <MiniSidebar />
              <div className="relative min-w-0 flex-1 bg-cloud">
                {/* Tabs, like the case page's own bar. */}
                <div className="absolute inset-x-0 top-0 z-20 flex gap-1 border-b border-border bg-cloud/90 px-3 backdrop-blur-md sm:px-5">
                  {PARTS.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => go(i)}
                      className={`relative cursor-pointer px-2 py-2.5 text-caption font-medium transition-colors duration-200 ${part === i ? "text-midnight" : "text-slate hover:text-midnight"}`}
                    >
                      {p.label}
                      <span
                        className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-blue transition-[opacity,scale] duration-300 ${part === i ? "opacity-100" : "scale-x-0 opacity-0"}`}
                      />
                    </button>
                  ))}
                  <span className="ml-auto flex items-center gap-1.5 text-caption text-slate">
                    <span className="relative flex size-2">
                      <span className="mo-breathe absolute inset-0 rounded-full bg-teal" />
                      <span className="relative size-2 rounded-full bg-teal" />
                    </span>
                    <span className="hidden sm:inline">Checked today</span>
                  </span>
                </div>

                <div ref={viewport} className={`absolute inset-0 ${mode === "free" ? "overflow-y-auto" : "overflow-hidden"}`}>
                  <div ref={content} className="relative space-y-3 p-3 pt-14 will-change-transform sm:p-5 sm:pt-16">
                    {/* Status */}
                    <InView data-part className="space-y-3">
                      <div className="mo-rise flex items-start justify-between gap-3">
                        <div>
                          <p className="flex items-center gap-1 text-caption text-slate">
                            <ChevronLeft className="size-3.5" /> Your cases
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-small font-semibold text-midnight sm:text-title">
                            Work permit <span className="rounded-full border border-border bg-white px-2 py-0.5 text-caption font-normal text-slate">I-765</span>
                          </p>
                          <p className="text-caption text-slate tabular-nums">IOE0912345678</p>
                        </div>
                        <span className="hidden items-center gap-1 rounded-lg border border-border bg-white px-2.5 py-1.5 text-caption font-semibold text-midnight sm:flex">
                          <Pencil className="size-3" /> Edit
                        </span>
                      </div>

                      <div className={`mo-rise grid gap-3 lg:grid-cols-[1fr_15rem] ${card}`} style={delay(80)}>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <StatusBadge tone="info">Processing</StatusBadge>
                            <span className="flex items-center gap-1 text-caption text-slate">
                              <RefreshCw className="mo-spin size-3" style={delay(500)} /> Checked Dec 3
                            </span>
                          </div>
                          <p className="mt-2 text-small font-semibold text-midnight sm:text-body">Case Is Being Actively Reviewed By USCIS</p>
                          <p className="mt-0.5 text-caption text-slate">
                            In this status since Oct 2 · <CountUp value={62} suffix=" days" />
                          </p>
                        </div>
                        <p className="hidden border-l border-border pl-3 text-caption text-slate lg:block">
                          <span className="font-semibold text-midnight">USCIS says: </span>
                          We are actively reviewing your Form I-765. We will let you know if we need anything from you.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                        {[
                          { label: "Our prediction", value: <>Jan 2027</>, note: "From real decided cases", hi: true },
                          { label: "USCIS's usual time", value: <CountUp value={5} suffix=" months" delay={150} />, note: "Posted by USCIS" },
                          { label: "With USCIS", value: <CountUp value={96} suffix=" days" delay={250} />, note: "Since Aug 29" },
                          { label: "Updates from USCIS", value: <CountUp value={4} delay={350} />, note: "Status changes so far" },
                        ].map((t, i) => (
                          <div
                            key={t.label}
                            style={delay(140 + i * 70)}
                            className={`mo-rise rounded-xl border p-3 transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-18px_rgb(16_34_61/0.4)] ${t.hi ? "border-blue/25 bg-ice" : "border-border bg-white"}`}
                          >
                            <p className="flex items-center justify-between text-caption text-slate">
                              {t.label} {t.hi && <span className={planPill}>Plan</span>}
                            </p>
                            <p className="mt-1 text-small font-semibold text-midnight sm:text-title">{t.value}</p>
                            <p className="mt-0.5 text-caption text-slate">{t.note}</p>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
                        <div className={`mo-rise ${card}`} style={delay(300)}>
                          <p className="mb-4 text-caption text-slate">
                            Step 3 of 4: <span className="font-semibold text-midnight">Decision</span>
                          </p>
                          <ol className="grid grid-cols-4">
                            {["Received", "Biometrics", "Decision", "Card mailed"].map((s, i) => (
                              <li key={s} className="relative flex flex-col items-center text-center">
                                {i > 0 && (
                                  <span className="absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2 bg-border">
                                    {i <= 2 && <span className="mo-grow-x block h-full bg-teal" style={delay(500 + i * 250)} />}
                                  </span>
                                )}
                                <span
                                  style={delay(450 + i * 250)}
                                  className={`mo-pop relative z-10 flex size-6 items-center justify-center rounded-full text-caption font-semibold ${
                                    i < 2 ? "bg-teal text-white" : i === 2 ? "bg-blue text-white ring-4 ring-blue/15" : "border border-border bg-white text-slate"
                                  }`}
                                >
                                  {i < 2 ? <Check className="size-3.5" /> : i + 1}
                                </span>
                                <span className={`mt-1.5 text-caption ${i === 2 ? "font-semibold text-midnight" : "text-slate"}`}>{s}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                        <div className={`mo-rise ${card}`} style={delay(360)}>
                          <p className="text-small font-semibold text-midnight">Status history</p>
                          <ol className="mt-3 space-y-2.5">
                            {HISTORY.map((h, i) => (
                              <li key={h.s} className="mo-rise relative flex gap-2.5" style={delay(500 + i * 120)}>
                                {i < HISTORY.length - 1 && <span className="absolute top-3 left-[4.5px] h-full w-px bg-teal/30" />}
                                <span className={`relative mt-1 size-2.5 shrink-0 rounded-full bg-teal ${i === 0 ? "ring-4 ring-teal/15" : ""}`} />
                                <span className="min-w-0">
                                  <span className={`block text-caption text-midnight ${i === 0 ? "font-semibold" : ""}`}>{h.s}</span>
                                  <span className="block text-caption text-slate">{i === 0 ? "Current status" : h.d}</span>
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </InView>

                    {/* Decision date */}
                    <InView data-part className="space-y-3 pt-5">
                      <div className="mo-rise">
                        <p className="text-small font-semibold text-midnight sm:text-title">When to expect a decision</p>
                        <p className="text-caption text-slate">From USCIS&apos;s posted times and real cases like yours, applied to your dates.</p>
                      </div>
                      <div className={`mo-rise ${card}`} style={delay(100)}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-small font-semibold text-midnight">USCIS&apos;s estimate for your case</p>
                          <span className="shrink-0 rounded-full bg-teal/10 px-2 py-0.5 text-caption font-medium text-teal">Inside normal time</span>
                        </div>
                        <p className="mt-2 text-small text-midnight">
                          USCIS finishes 8 in 10 of these cases within <span className="font-semibold">5 months</span>
                        </p>
                        <div className="relative mt-3 h-2 rounded-full bg-border">
                          <span className="mo-grow-x absolute inset-y-0 left-0 w-[64%] rounded-full bg-teal" style={delay(300)} />
                        </div>
                        <div className="mt-1.5 flex justify-between text-caption text-slate">
                          <span>Received Aug 29</span>
                          <span className="font-semibold text-teal">Day 96 today</span>
                          <span>Jan 29</span>
                        </div>
                      </div>
                      <div className={`mo-rise ${card} border-blue/25`} style={delay(200)}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-small font-semibold text-midnight">Our estimate, from real cases</p>
                            <p className="mt-1 text-h3 text-midnight">Likely by Jan 14, 2027</p>
                            <p className="text-caption text-slate">
                              From {DECIDED.reduce((a, b) => a + b, 0)} decided cases like yours that had waited as long. Point at a bar.
                            </p>
                          </div>
                          <span className={planPill}>Plan</span>
                        </div>
                        <div className="mt-5">
                          <DecisionBars />
                        </div>
                      </div>
                      <div className={`mo-rise ${card}`} style={delay(250)}>
                        <p className="text-small font-semibold text-midnight">Recent decisions for cases like yours</p>
                        <div className="mt-2 grid grid-cols-[1fr_1fr_auto_auto] text-caption [&>span]:px-2 [&>span]:py-1.5">
                          <span className="text-slate">Received</span>
                          <span className="text-slate">Decided</span>
                          <span className="text-right text-slate">Days</span>
                          <span className="text-slate">Outcome</span>
                          {RECENT.flatMap((r, i) => {
                            const d = delay(350 + i * 80);
                            return [
                              <span key={`${i}a`} style={d} className="mo-fade border-t border-border text-midnight tabular-nums">{r.received}</span>,
                              <span key={`${i}b`} style={d} className="mo-fade border-t border-border text-midnight tabular-nums">{r.decided}</span>,
                              <span key={`${i}c`} style={d} className="mo-fade border-t border-border text-right font-semibold text-midnight tabular-nums">{r.days}</span>,
                              <span key={`${i}d`} style={d} className="mo-fade border-t border-border font-semibold text-teal">Approved</span>,
                            ];
                          })}
                          <span className="col-span-2 mt-1 rounded-l-md bg-ice font-semibold text-blue">Your case</span>
                          <span className="mt-1 bg-ice text-right font-semibold text-blue tabular-nums">96</span>
                          <span className="mt-1 rounded-r-md bg-ice text-blue">Waiting</span>
                        </div>
                      </div>
                    </InView>

                    {/* Real cases */}
                    <InView data-part className="space-y-3 pt-5">
                      <div className="mo-rise">
                        <p className="text-small font-semibold text-midnight sm:text-title">Real cases like yours</p>
                        <p className="text-caption text-slate">What happened to others, not a promise about yours.</p>
                      </div>
                      <div className="grid gap-3 lg:grid-cols-2">
                        <div className={`mo-rise ${card}`} style={delay(100)}>
                          <p className="text-small font-semibold text-midnight">This month&apos;s pace</p>
                          <p className="mb-3 text-caption text-slate">Approvals so far this month against last month. Move along the line.</p>
                          <PaceChart />
                        </div>
                        <div className={`mo-rise ${card}`} style={delay(200)}>
                          <p className="text-small font-semibold text-midnight">How recent decisions went</p>
                          <p className="mb-4 text-caption text-slate">Point at the ring.</p>
                          <OutcomeRing />
                        </div>
                      </div>
                      <div className={`mo-rise ${card}`} style={delay(250)}>
                        <p className="text-small font-semibold text-midnight">What happened after this status</p>
                        <div className="mt-3 space-y-3">
                          {[
                            { label: "Approved", share: 81, bar: "bg-teal", note: "Half by day 41" },
                            { label: "Request for evidence", share: 14, bar: "bg-amber", note: "Half by day 22" },
                            { label: "Something else", share: 5, bar: "bg-slate/40", note: "" },
                          ].map((r, i) => (
                            <div key={r.label} className="group">
                              <div className="flex items-baseline justify-between gap-2 text-caption">
                                <span className="font-semibold text-midnight">
                                  {r.label} <span className="font-normal text-slate tabular-nums">{r.share}%</span>
                                </span>
                                <span className="text-slate">{r.note}</span>
                              </div>
                              <div className="mt-1 h-2 rounded-full bg-cloud">
                                <span
                                  style={{ width: `${r.share}%`, ...delay(400 + i * 150) }}
                                  className={`mo-grow-x block h-full rounded-full ${r.bar} transition-[filter] group-hover:brightness-110`}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </InView>
                  </div>
                </div>

                {/* Where the inner page is. */}
                {mode === "pinned" && (
                  <div className="absolute top-12 right-1 bottom-2 z-20 w-1 rounded-full bg-border/60">
                    <div ref={thumb} className="h-1/4 w-full rounded-full bg-slate/40" />
                  </div>
                )}

                {/* A hint to scroll, until the page moves. */}
                {mode === "pinned" && (
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center bg-gradient-to-t from-cloud via-cloud/80 to-transparent pt-10 pb-3 transition-opacity duration-500 ${moved ? "opacity-0" : "opacity-100"}`}
                  >
                    <span className="flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-caption font-medium text-slate shadow-sm">
                      <ArrowDown className="size-3.5 motion-safe:animate-bounce" /> Scroll to see the estimate
                    </span>
                  </div>
                )}

                {/* The email a plan sends when the status changes. */}
                <div
                  className={`absolute right-3 bottom-3 z-30 w-72 max-w-[calc(100%-1.5rem)] rounded-xl border border-border bg-white p-3 shadow-[0_24px_48px_-24px_rgb(16_34_61/0.5)] transition-[opacity,translate] duration-500 ${
                    toast ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
                      <Mail className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center justify-between gap-2 text-caption text-slate">
                        <span>Email · just now</span>
                        <span className={planPill}>Plan</span>
                      </p>
                      <p className="mt-0.5 truncate text-small font-semibold text-midnight">New status for your Work permit</p>
                      <p className="mt-0.5 truncate text-caption text-teal">Now: Case Was Approved</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AppWindow>
        </div>
      </div>
    </div>
  );
}
