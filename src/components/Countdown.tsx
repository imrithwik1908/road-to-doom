import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { timeLeft, localDate } from "../lib/logic";
import { CONFIG } from "../data/config";

export const RELEASE = localDate(CONFIG.releaseDate);
export function useNow(ms = 1000) { const [n, setN] = useState(Date.now()); useEffect(() => { const i = setInterval(() => setN(Date.now()), ms); return () => clearInterval(i); }, [ms]); return n; }

/** A digit that slides and softly focuses in when it changes. */
function Digit({ v }: { v: string }) {
  return <span className="relative inline-block overflow-hidden align-top" style={{ width: ".56em", height: "1em" }}>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span key={v} className="absolute inset-0 text-center" initial={{ y: "-55%", opacity: 0, filter: "blur(8px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
        exit={{ y: "55%", opacity: 0, filter: "blur(8px)" }} transition={{ duration: .5, ease: [.16, 1, .3, 1] }}>{v}</motion.span>
    </AnimatePresence>
  </span>;
}
const Num = ({ n, pad }: { n: number; pad: number }) => <>{String(n).padStart(pad, "0").split("").map((c, i, a) => <Digit key={a.length - i} v={c} />)}</>;

/** The countdown — thin, wide-set figures in one quiet line: days, hours, minutes, and the seconds in emerald. */
export function Countdown() {
  const now = useNow(250); const L = timeLeft(RELEASE, now);
  if (L.ms <= 0) return <div className="font-display text-[clamp(40px,6vw,96px)] uppercase text-paper" data-testid="release-day">Doomsday is here.</div>;
  const units: [number, string, number][] = [[L.d, "days", 1], [L.h, "hours", 2], [L.m, "minutes", 2], [L.s, "seconds", 2]];
  return (
    <div role="timer" aria-label={`${L.d} days ${L.h} hours ${L.m} minutes until release`} data-testid="countdown" className="select-none">
      <div className="flex items-start justify-center font-sans text-[clamp(52px,9.5vw,148px)] font-extralight leading-none tracking-[-.04em] tabular-nums">
        {units.map(([n, l, pad], i) => <div key={l} className="flex items-start">
          {i > 0 && <span className="mx-[.12em] text-white/15" aria-hidden>:</span>}
          <div className="flex flex-col items-center">
            <span className={i === 3 ? "text-emerald [text-shadow:0_0_40px_#2fd68b66]" : "text-paper"}><Num n={n} pad={pad} /></span>
            <span className="mt-3 font-mono text-[10px] font-normal uppercase tracking-[.4em] text-white/40">{l}</span>
          </div>
        </div>)}
      </div>
    </div>
  );
}

export function MiniCountdown() {
  const now = useNow(1000); const L = timeLeft(RELEASE, now);
  return <span className="font-mono text-[11px] tabular-nums tracking-wider" aria-label={`${L.d} days until release`}>
    <span className="text-emerald">{L.d}</span>d {String(L.h).padStart(2, "0")}:{String(L.m).padStart(2, "0")}:{String(L.s).padStart(2, "0")}</span>;
}
