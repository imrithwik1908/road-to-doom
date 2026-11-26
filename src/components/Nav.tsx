import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useStore } from "../store";
import { MiniCountdown } from "./Countdown";
import { Audio, Clock } from "../lib/audio";
import { Account } from "./Account";
import { TITLE, img } from "../lib/catalog";

export const CHAPTERS = [
  { id: "top", n: "00", name: "The Arrival", img: "endgame", accent: "#2fd68b" },
  { id: "roadmap", n: "01", name: "The Road", img: "infinity-war", accent: "#c9a24a" },
  { id: "multiverse", n: "02", name: "Sacred Timeline", img: "loki-s2", accent: "#e88b2e" },
  { id: "progress", n: "03", name: "Your Run", img: "endgame", accent: "#2fd68b" },
  { id: "intel", n: "04", name: "News", img: "dp-wolverine", accent: "#e88b2e" },
];

export function useChapter() {
  const [c, setC] = useState(CHAPTERS[0]);
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const ch = CHAPTERS.find(x => x.id === e.target.id); if (ch) { setC(ch); Clock.level(ch.id === "top" ? 1 : .3); } } }), { rootMargin: "-45% 0px -50% 0px" });
    CHAPTERS.forEach(ch => { const el = document.getElementById(ch.id); el && o.observe(el); }); return () => o.disconnect();
  }, []);
  return c;
}

export function Nav() {
  const ch = useChapter(); const { navOpen, set, audio, volume } = useStore(); const [hover, setHover] = useState<string | null>(null);
  const go = (id: string) => { set({ navOpen: false }); Audio.ui("whoosh"); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 350); };
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && set({ navOpen: false }); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [set]);
  const bg = TITLE[CHAPTERS.find(c => c.id === hover)?.img ?? ""]?.backdrop;
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center gap-4 bg-[linear-gradient(#050506f0,#05050600)] px-[clamp(16px,4vw,56px)] pb-8 pt-4">
        <a href="#top" className="flex items-center gap-3" aria-label="Doomsday — top">
          <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden><path d="M9 0 18 4 16 22H2L0 4Z" fill="none" stroke="#2fd68b" strokeWidth="1.5" /><path d="M4 9h4M10 9h4" stroke="#2fd68b" strokeWidth="1.5" /></svg>
          <span className="font-display text-[18px] uppercase tracking-[.22em]">Doomsday</span>
        </a>
        {/* chapter indicator */}
        <div className="ml-6 hidden items-center gap-3 md:flex" aria-live="polite">
          <span className="font-mono text-[11px]" style={{ color: ch.accent }}>{ch.n}</span>
          <AnimatePresence mode="wait"><motion.span key={ch.id} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="kicker !text-[10px] text-silver">{ch.name}</motion.span></AnimatePresence>
          <span className="flex gap-1">{CHAPTERS.map(c => <span key={c.id} className="h-px w-4 transition-all" style={{ background: c.id === ch.id ? ch.accent : "#ffffff30", width: c.id === ch.id ? 28 : 12 }} />)}</span>
        </div>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <SpoilerSelect />
          <span className="hidden sm:inline"><MiniCountdown /></span>
          <Account />
          <button aria-label="Search (/)" onClick={() => set({ searchOpen: true })} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/30 backdrop-blur-md hover:border-white/50">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="5.5" /><path d="m11 11 4 4" /></svg></button>
          <button aria-label={audio ? "Mute" : "Enable sound"} aria-pressed={audio} onClick={() => { const on = !audio; set({ audio: on }); on ? Clock.start() : Clock.stop(); }}
            className="hidden h-10 items-end gap-[3px] rounded-full sm:flex border border-white/15 bg-black/30 backdrop-blur-md px-3 py-3 hover:border-white/50">
            {[6, 12, 8, 14].map((h, i) => <span key={i} className="w-[2px] bg-emerald transition-all" style={{ height: audio ? h : 2, animation: audio ? `eq 1s ${i * .15}s ease-in-out infinite alternate` : "none" }} />)}
          </button>
          <button aria-expanded={navOpen} aria-controls="menu" onClick={() => { set({ navOpen: !navOpen }); Audio.ui(); }} className="group flex h-10 items-center gap-3 rounded-full border border-white/15 bg-black/30 backdrop-blur-md px-4 hover:border-white/50">
            <span className="kicker !text-[10px]">{navOpen ? "Close" : "Menu"}</span>
            <span className="flex flex-col gap-[5px]"><span className={`h-px w-5 bg-white transition ${navOpen ? "translate-y-[3px] rotate-45" : ""}`} /><span className={`h-px w-5 bg-white transition ${navOpen ? "-translate-y-[3px] -rotate-45" : ""}`} /></span>
          </button>
        </div>
      </header>
      <style>{`@keyframes eq{to{height:3px}}`}</style>

      <AnimatePresence>
        {navOpen && (
          <motion.nav id="menu" aria-label="Chapters" className="fixed inset-0 z-40 overflow-hidden bg-void"
            initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(100% 0 0 0)" }} transition={{ duration: .8, ease: [.76, 0, .24, 1] }}>
            <AnimatePresence>{bg && <motion.img key={bg} src={img(bg, "w1280")!} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: .35, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .9 }} />}</AnimatePresence>
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#030504,#030504aa_60%,#03050466)]" />
            <ol className="relative flex h-full flex-col justify-center px-[clamp(20px,7vw,120px)]">
              {CHAPTERS.map((c, i) => (
                <motion.li key={c.id} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .25 + i * .05, duration: .8, ease: [.22, 1, .36, 1] }}>
                  <button onClick={() => go(c.id)} onMouseEnter={() => setHover(c.id)} onFocus={() => setHover(c.id)} onMouseLeave={() => setHover(null)}
                    className="group flex items-baseline gap-6 py-1 text-left">
                    <span className="font-mono text-[12px] text-mute">{c.n}</span>
                    <span className="font-display text-[min(8vh,12.5vw,96px)] uppercase leading-[1] text-white/35 transition-all duration-500 group-hover:translate-x-4 group-hover:text-white group-focus:text-white"
                      style={{ color: ch.id === c.id ? c.accent : undefined }}>{c.name}</span>
                  </button>
                </motion.li>
              ))}
            </ol>
            <div className="absolute bottom-6 right-[clamp(20px,7vw,120px)] flex flex-wrap items-center gap-3 font-mono text-[11px] text-mute"><SpoilerSelect always />
              <label htmlFor="vol">Volume</label><input id="vol" type="range" min={0} max={1} step={.05} value={volume} onChange={e => { set({ volume: +e.target.value }); Audio.volume(+e.target.value); }} className="accent-emerald" />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

export function SpoilerSelect({ always = false }: { always?: boolean }) {
  const { spoil, set } = useStore();
  return <label className={`${always ? "flex" : "hidden lg:flex"} items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 backdrop-blur-md font-mono text-[10px] uppercase tracking-wider`} title="Spoiler protection">
    <span className={spoil ? "text-gold" : "text-emerald"}>●</span> Spoilers
    <select aria-label="Spoiler protection" data-testid="spoil" value={spoil} onChange={e => set({ spoil: +e.target.value as 0 | 1 | 2 })} className="bg-transparent text-paper">
      <option className="bg-black" value={0}>Off</option><option className="bg-black" value={1}>Watched only</option><option className="bg-black" value={2}>All</option></select></label>;
}
