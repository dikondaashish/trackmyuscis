"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Homepage motion helpers. <InView> marks its box data-armed when it mounts and data-shown the
 * first time a fifth of it is on screen; the mo-* classes in globals.css play from that. Its
 * children can read whether it has been seen (for count-ups and charts).
 */
const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (fn: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
/** null on the server and before hydration; then whether the visitor asked for less motion. */
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches || !("IntersectionObserver" in window),
    () => null,
  );
}

type Phase = "pending" | "hidden" | "shown";
const PhaseContext = createContext<Phase>("pending");
/** "pending" before the page has run its script (show final values), then "hidden" until seen, then "shown". */
export const usePhase = () => useContext(PhaseContext);

export function InView({
  as: Tag = "div",
  className = "",
  children,
  threshold = 0.2,
  ...rest
}: {
  as?: "div" | "section" | "ul" | "ol" | "li" | "dl";
  className?: string;
  children: React.ReactNode;
  threshold?: number;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const armed = reduce === false;
  const [seen, setSeen] = useState(false);
  const shown = reduce === true || seen;

  useEffect(() => {
    const el = ref.current;
    if (!el || !armed) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, armed]);

  return (
    <PhaseContext.Provider value={shown ? "shown" : armed ? "hidden" : "pending"}>
      <Tag
        ref={ref as React.Ref<never>}
        className={className}
        data-armed={armed || undefined}
        data-shown={(armed && seen) || undefined}
        {...rest}
      >
        {children}
      </Tag>
    </PhaseContext.Provider>
  );
}

/** A number that counts up once its <InView> is seen. Reduced motion and no JavaScript show the value. */
export function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1200,
  delay = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  delay?: number;
}) {
  const phase = usePhase();
  const reduce = useReducedMotion();
  const [n, setN] = useState<number | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (phase !== "shown" || reduce !== false || started.current) return;
    started.current = true;
    let frame = 0;
    const t0 = performance.now() + delay;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / duration));
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, reduce, value, duration, delay]);

  // Before the script runs, or for reduced motion, the real value; until seen, 0.
  const v = reduce !== false || phase === "pending" ? value : (n ?? 0);
  return (
    <span className="tabular-nums">
      {prefix}
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}
