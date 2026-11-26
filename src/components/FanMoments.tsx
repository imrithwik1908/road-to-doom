import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useStore } from "../store";
import { TITLE, img } from "../lib/catalog";
import { Audio } from "../lib/audio";

/** Short, iconic lines fans quote — each card opens the title it comes from. */
const MOMENTS: [string, string][] = [
  ["Avengers… assemble.", "endgame"], ["I am Iron Man.", "iron-man"], ["I can do this all day.", "cap-first-avenger"], ["On your left.", "winter-soldier"],
  ["Wakanda forever.", "black-panther"], ["That's my secret. I'm always angry.", "avengers"], ["Dormammu, I've come to bargain.", "doctor-strange"], ["I am Groot.", "gotg"],
  ["He's a friend from work!", "ragnarok"], ["Whatever it takes.", "endgame"], ["For all time. Always.", "loki-s1"], ["Maximum effort.", "deadpool"],
  ["Not bad for a guy from Queens.", "nwh"], ["Bub.", "dp-wolverine"],
];

export function FanMoments() {
  const set = useStore(s => s.set); const row = [...MOMENTS, ...MOMENTS];
  return (
    <section aria-label="Fan moments" className="relative overflow-hidden bg-void py-20">
      <p className="kicker px-[clamp(20px,5vw,80px)] text-emerald">Fan moments</p>
      <div className="group mt-8 flex w-max gap-5" style={{ animation: "fm 90s linear infinite" }}>
        {row.map(([line, id], k) => { const t = TITLE[id]; if (!t) return null;
          return <button key={k} onClick={() => set({ open: id })} tabIndex={k >= MOMENTS.length ? -1 : 0} aria-label={`${line} — ${t.t}`}
            className="relative h-[260px] w-[420px] shrink-0 overflow-hidden rounded-[22px] text-left ring-1 ring-white/10 transition duration-500 hover:ring-emerald/60 [&:hover_img]:scale-105 [&:hover_img]:brightness-75">
            {t.backdrop && <img src={img(t.backdrops[2] ?? t.backdrop, "w780")!} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover brightness-[.45] transition duration-700" />}
            <div className="absolute inset-0 bg-[linear-gradient(0deg,#000d,transparent_60%)]" />
            <div className="absolute inset-x-6 bottom-5"><p className="font-display text-[34px] uppercase leading-[.95] text-paper">“{line}”</p>
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[.25em] text-emerald">{t.t} · {t.y}</p></div>
          </button>; })}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[10vw] bg-gradient-to-r from-void to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[10vw] bg-gradient-to-l from-void to-transparent" />
      <style>{`@keyframes fm{from{transform:translateX(0)}to{transform:translateX(-50%)}}section:hover>.group{animation-play-state:paused}`}</style>
    </section>
  );
}

/** Easter eggs: type "assemble", "snap" or "doom" anywhere; clicks throw off emerald sparks. */
export function EasterEggs() {
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    let buf = ""; let timer = 0;
    const say = (s: string) => { setToast(s); clearTimeout(timer); timer = window.setTimeout(() => setToast(null), 2600); };
    const key = (e: KeyboardEvent) => {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)) return; buf = (buf + e.key.toLowerCase()).slice(-10);
      if (buf.endsWith("assemble")) { say("Avengers… assemble."); Audio.ui("confirm"); document.documentElement.classList.add("egg-assemble"); setTimeout(() => document.documentElement.classList.remove("egg-assemble"), 1600); }
      if (buf.endsWith("snap")) { say("Perfectly balanced. As all things should be."); document.documentElement.classList.add("egg-snap"); setTimeout(() => document.documentElement.classList.remove("egg-snap"), 4200); }
      if (buf.endsWith("doom")) { say("Doom has arrived."); Audio.ui("whoosh"); document.documentElement.classList.add("egg-doom"); setTimeout(() => document.documentElement.classList.remove("egg-doom"), 2400); }
    };
    let last = 0;
    const spark = (e: PointerEvent) => { const now = performance.now(); if (now - last < 120 || e.pointerType !== "mouse") return; last = now;
      for (let i = 0; i < 8; i++) { const s = document.createElement("span"); s.className = "spark"; const a = Math.random() * Math.PI * 2, d = 20 + Math.random() * 40;
        s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; s.style.setProperty("--dx", `${Math.cos(a) * d}px`); s.style.setProperty("--dy", `${Math.sin(a) * d}px`);
        document.body.appendChild(s); setTimeout(() => s.remove(), 700); } };
    addEventListener("keydown", key); addEventListener("pointerdown", spark);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", spark); clearTimeout(timer); };
  }, []);
  return <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 30, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
    className="fixed bottom-8 left-1/2 z-[95] -translate-x-1/2 rounded-full bg-black/80 px-6 py-3 font-display text-[22px] uppercase tracking-wide text-emerald ring-1 ring-emerald/40 backdrop-blur-md shadow-[0_0_60px_#2fd68b44]" role="status">{toast}</motion.div>}</AnimatePresence>;
}
