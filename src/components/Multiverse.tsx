import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "../store";
import { TITLES } from "../lib/catalog";
import { UNIVERSES, type UniKey } from "../data/productions";
import { CHARACTERS } from "../data/lore";
import { yearAt } from "../lib/timeline";
import { Poster } from "./Img";
import { useInView, webgl } from "./Hero";

const Scene = lazy(() => import("../three/MultiverseScene"));
const ALL = Object.keys(UNIVERSES) as UniKey[];
const Corner = ({ c }: { c: string }) => <span className={`pointer-events-none absolute h-3 w-3 border-amber/70 ${c}`} />;

/** Chapter 02 — the Sacred Timeline as the TVA would see it: a golden braid of time with every other reality
    branching off it, monitored from a retro-futurist terminal. A TemPad scrubber travels through the years. */
export function Multiverse() {
  const { quality, watched, set } = useStore(); const [ref, inView] = useInView<HTMLElement>("100px");
  const [sel, setSel] = useState<UniKey | null>(null); const mine = false; const [filter] = useState(new Set(ALL));
  const [list, setList] = useState(!webgl); const [host, setHost] = useState<HTMLDivElement | null>(null); const [seen, setSeen] = useState(false); if (inView && !seen) setSeen(true);
  const focus = useRef(.02); const [t, setT] = useState(.02); const [play, setPlay] = useState(true);
  // the TemPad drifts forward through time until the visitor takes over; it loops back after Doomsday
  useEffect(() => { if (!inView || list) return; let raf = 0, last = performance.now();
    const step = (n: number) => { raf = requestAnimationFrame(step); const dt = Math.min(.05, (n - last) / 1000); last = n;
      if (play && !sel) { focus.current += dt / 55; if (focus.current > 1.02) focus.current = 0; } setT(v => (Math.abs(v - focus.current) > .002 ? focus.current : v)); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf); }, [inView, play, sel, list]);
  // drag sideways (or swipe / horizontal-scroll on a trackpad) to travel through time; vertical scroll stays with the page
  const dragRef = useRef<{ x: number; t: number } | null>(null);
  const drag = {
    down: (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("button,input,a,select")) return; dragRef.current = { x: e.clientX, t: focus.current }; },
    move: (e: React.PointerEvent) => { const d = dragRef.current; if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) { setPlay(false); setSel(null); }
      focus.current = Math.max(0, Math.min(1, d.t - dx / (innerWidth * 2.2))); },
    up: () => { dragRef.current = null; },
    wheel: (e: React.WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { setPlay(false); setSel(null); focus.current = Math.max(0, Math.min(1, focus.current + e.deltaX / 4000)); } },
  };
  const titles = sel ? TITLES.filter(x => x.u === sel).sort((a, b) => a.d.localeCompare(b.d)) : [];
  return (
    <section ref={ref} id="multiverse" data-chapter="The Multiverse" data-mood="tva" aria-labelledby="mv-title" className="relative overflow-hidden bg-void text-[#f2e6cf]">
      <div className="relative h-[100svh] min-h-[640px] [touch-action:pan-y]" onPointerDown={drag.down} onPointerMove={drag.move} onPointerUp={drag.up} onPointerCancel={drag.up} onWheel={drag.wheel}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_55%,#3a1f0a55,transparent),radial-gradient(40%_35%_at_85%_40%,#0b3a2a66,transparent),radial-gradient(35%_30%_at_15%_70%,#1b124066,transparent)]" />
        {!list && seen && <Suspense fallback={<div className="grid h-full place-items-center font-mono text-[12px] uppercase tracking-[.3em] text-amber">Calibrating the TemPad…</div>}>
          <Scene labelHost={host} active={inView} quality={quality} selected={sel} onSelect={u => { setSel(u); setPlay(false); }} onOpen={id => set({ open: id })} watched={watched} mine={mine} filter={filter} focus={focus} /></Suspense>}
        <div ref={setHost} className="pointer-events-none absolute inset-0 overflow-hidden" />
        {/* CRT scanlines + vignette: the TVA monitor */}
        <div className="pointer-events-none absolute inset-0 z-[5] opacity-[.18] mix-blend-overlay [background:repeating-linear-gradient(0deg,#000_0_1px,transparent_1px_3px)]" />
        <div className="pointer-events-none absolute inset-0 z-[5] shadow-[inset_0_0_180px_60px_#000]" />

        <header className="pointer-events-none absolute left-[clamp(20px,5vw,80px)] top-[11vh] z-10 max-w-[440px]">
          <p className="font-mono text-[11px] uppercase tracking-[.4em] text-amber">Chapter 02 · TVA Temporal Monitor</p>
          <h2 id="mv-title" className="mt-3 font-display text-[clamp(44px,6vw,96px)] uppercase leading-[.9] text-[#ffcf8a] [text-shadow:0_0_30px_#e88b2e66]">The Sacred Timeline</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#f2e6cf]/75">Every production on one timeline. The <span className="text-[#ffb347]">golden braid</span> is Earth-616; each other reality <span className="text-[#9ec3ff]">branches off</span> in the year it began and is drawn back in at <span className="text-emerald">Doomsday</span>. Drag or swipe sideways to travel through time, or press play. Tap a branch name to fly to it, or a poster to open it.</p>
          <button onClick={() => setList(!list)} className="pointer-events-auto mt-4 font-mono text-[10px] uppercase tracking-widest text-white/40 underline underline-offset-4 hover:text-white">{list ? "Back to the timeline" : "View as a list"}</button>
        </header>

        {/* readout */}
        <div className="absolute right-[clamp(20px,5vw,80px)] top-[11vh] z-10 hidden rounded-md border border-amber/25 bg-black/50 px-5 py-4 font-mono text-[11px] uppercase tracking-[.2em] text-amber backdrop-blur md:block">
          <Corner c="-left-px -top-px border-l border-t" /><Corner c="-right-px -top-px border-r border-t" /><Corner c="-left-px -bottom-px border-l border-b" /><Corner c="-right-px -bottom-px border-r border-b" />
          <p className="text-[#f2e6cf]/50">Temporal position</p>
          <p className="mt-1 font-display text-[54px] leading-none tracking-normal text-[#ffcf8a] [text-shadow:0_0_24px_#e88b2e]" aria-live="off">{t > 1 ? "2026" : yearAt(Math.max(0, t))}</p>
          <p className="mt-3 flex justify-between gap-6"><span className="text-[#f2e6cf]/50">Branches</span><span>{ALL.length - 1}</span></p>
          <p className="flex justify-between gap-6"><span className="text-[#f2e6cf]/50">Titles</span><span>{TITLES.length}</span></p>
          <p className="flex justify-between gap-6"><span className="text-[#f2e6cf]/50">Your strand</span><span className="text-emerald">{watched.length} lit</span></p>
        </div>

        {/* TemPad scrubber + filters */}
        <div className="absolute inset-x-[clamp(20px,5vw,80px)] bottom-6 z-10 mx-auto max-w-3xl">
          {!list && <div className="flex items-center gap-4 rounded-full border border-amber/25 bg-black/55 px-4 py-2.5 backdrop-blur-md">
            <button onClick={() => setPlay(!play)} aria-label={play ? "Pause time" : "Play time"} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber/90 text-[11px] text-black">{play ? "❚❚" : "▶"}</button>
            <span className="font-mono text-[10px] uppercase tracking-widest text-amber/70">1998</span>
            <input type="range" min={0} max={1} step={.001} value={Math.min(1, t)} aria-label="Travel through time" className="tempad flex-1"
              onChange={e => { setSel(null); setPlay(false); focus.current = +e.target.value; setT(+e.target.value); }} />
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald">Doomsday</span>
          </div>}
        </div>

        {/* branch dossier */}
        <AnimatePresence>{sel && !list && (
          <motion.aside initial={{ x: "110%" }} animate={{ x: 0 }} exit={{ x: "110%" }} transition={{ type: "spring", stiffness: 160, damping: 26 }}
            className="absolute bottom-36 right-4 top-20 z-20 w-[min(400px,92vw)] overflow-y-auto rounded-2xl border border-amber/25 bg-[#0b0905]/80 p-6 shadow-[0_30px_80px_#000] backdrop-blur-2xl" aria-label={`${UNIVERSES[sel].name} details`}>
            <button onClick={() => setSel(null)} className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white/10 font-mono text-[12px] hover:bg-white/20" aria-label="Close">✕</button>
            <p className="font-mono text-[10px] uppercase tracking-[.35em] text-amber">Branch dossier</p>
            <h3 className="mt-2 font-display text-[40px] uppercase leading-none" style={{ color: sel === "mcu" ? "#ffcf8a" : UNIVERSES[sel].color }}>{UNIVERSES[sel].name}</h3>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-emerald shadow-[0_0_12px_#2fd68b]" initial={{ width: 0 }} animate={{ width: `${titles.filter(x => watched.includes(x.id)).length / Math.max(1, titles.length) * 100}%` }} transition={{ duration: 1 }} /></div>
            <p className="mt-2 font-mono text-[11px] text-[#f2e6cf]/60">{titles.filter(x => watched.includes(x.id)).length} of {titles.length} watched</p>
            <ul className="mt-6 grid grid-cols-3 gap-3 [&_img]:rounded-lg [&_[role=img]]:rounded-lg">{titles.map((x, i) => <motion.li key={x.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .03 }}>
              <button onClick={() => set({ open: x.id })} className={`relative block text-left ${x.rel === "N" ? "opacity-40" : ""}`}><Poster t={x} sizes="130px" />{watched.includes(x.id) && <span className="absolute right-1 top-1 rounded-full bg-emerald px-1.5 text-[10px] text-black">✓</span>}
                <span className="mt-1 block text-[11px] leading-tight">{x.t}</span></button></motion.li>)}</ul>
            <h4 className="mt-8 font-mono text-[10px] uppercase tracking-[.3em] text-amber">From this reality in Doomsday</h4>
            <p className="mt-2 text-[14px]">{CHARACTERS.filter(c => c.u === sel && c.s === "confirmed").map(c => c.n).join(" · ") || "None announced."}</p>
          </motion.aside>)}</AnimatePresence>
      </div>
      {list && <div className="grid gap-10 px-[clamp(20px,5vw,80px)] py-16 md:grid-cols-2 lg:grid-cols-3" data-testid="mv-list">
        {ALL.filter(u => filter.has(u)).map(u => <div key={u}><h3 className="font-mono text-[12px] uppercase tracking-widest" style={{ color: UNIVERSES[u].color }}>{UNIVERSES[u].name}</h3>
          <ul className="mt-3 space-y-1">{TITLES.filter(x => x.u === u).sort((a, b) => a.d.localeCompare(b.d)).map(x => <li key={x.id}><button onClick={() => set({ open: x.id })} className="text-left text-[14px] hover:text-amber">{x.y} — {x.t} {watched.includes(x.id) && "✓"}{x.rel === "N" && <span className="ml-2 font-mono text-[10px] text-[#ff5a4a]">pruned</span>}</button></li>)}</ul></div>)}
      </div>}
    </section>
  );
}
