import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useStore } from "../store";
import { CHARACTERS } from "../data/lore";
import { TITLE, PEOPLE, img } from "../lib/catalog";
import { UNIVERSES, CHAR_PATHS } from "../data/productions";
import { canSee } from "../lib/logic";
import { Audio } from "../lib/audio";

const SEAL = { confirmed: ["Officially confirmed", "#2fd68b"], unconfirmed: ["Not officially confirmed", "#c9a24a"], speculative: ["Speculative", "#ff7a5c"] } as const;

/** Character-select screen: full-bleed world behind a large portrait, roster rail beneath. */
export function Archive() {
  const s = useStore(); const [i, setI] = useState(0); const [f, setF] = useState<"all" | "confirmed" | "unconfirmed" | "speculative">("all");
  const list = CHARACTERS.filter(c => f === "all" || c.s === f); const c = list[Math.min(i, list.length - 1)];
  const color = UNIVERSES[c.u].color; const world = TITLE[c.ap[c.ap.length - 1]]; const face = PEOPLE[c.a.split(" / ")[0]];
  const see = canSee(s.spoil, c.spoil, id => s.watched.includes(id));
  const related = CHARACTERS.filter(o => o !== c && o.ap.some(a => c.ap.includes(a))).slice(0, 6);
  const pick = (n: number) => { setI(n); Audio.ui(); };
  return (
    <section id="archive" data-chapter="The Roster" data-mood="void" aria-labelledby="ar-title" className="relative min-h-[100svh] overflow-hidden bg-void"
      onKeyDown={e => { if (e.key === "ArrowRight") pick((i + 1) % list.length); if (e.key === "ArrowLeft") pick((i - 1 + list.length) % list.length); }}>
      <AnimatePresence mode="sync">
        <motion.div key={c.n} className="absolute inset-0" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: [.22, 1, .36, 1] }}>
          {world?.backdrop && <img src={img(world.backdrop, "original")!} alt="" className="h-full w-full object-cover opacity-45" style={{ filter: "saturate(.6)" }} />}
          <div className="absolute inset-0 mix-blend-color opacity-60" style={{ background: color }} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#030504_15%,#030504aa_45%,transparent),linear-gradient(0deg,#030504_10%,transparent_50%)]" />

      <div className="relative grid min-h-[100svh] grid-rows-[1fr_auto] px-[clamp(20px,5vw,80px)] pb-8 pt-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(280px,440px)]">
          <div>
            <p className="kicker text-silver/70">Chapter 05 · The Roster <span className="sr-only" id="ar-title">Character archive</span></p>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {(["all", "confirmed", "unconfirmed", "speculative"] as const).map(k => <button key={k} aria-pressed={f === k} onClick={() => { setF(k); setI(0); }}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${f === k ? "border-white bg-white text-black" : "border-white/15 bg-white/5 text-mute hover:text-white"}`}>{k === "all" ? "Everyone" : SEAL[k][0]}</button>)}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={c.n} initial="h" animate="v" exit="h" variants={{ v: { transition: { staggerChildren: .06 } } }}>
                <motion.span variants={{ h: { opacity: 0, x: -20 }, v: { opacity: 1, x: 0 } }} className="mt-10 inline-block border px-2 py-1 font-mono text-[10px] uppercase tracking-widest" style={{ color: SEAL[c.s][1], borderColor: SEAL[c.s][1] }} data-testid="seal">{SEAL[c.s][0]}</motion.span>
                <h3 className="mt-4 font-display text-[clamp(56px,9vw,160px)] uppercase leading-[.82]">
                  {c.n.split(" ").map((w, k) => <span key={k} className="split-line"><motion.span variants={{ h: { y: "110%" }, v: { y: 0, transition: { duration: .9, ease: [.22, 1, .36, 1] } } }}>{w}</motion.span></span>)}</h3>
                <motion.p variants={{ h: { opacity: 0 }, v: { opacity: 1 } }} className="mt-4 font-serif text-[24px] italic" style={{ color }}>{c.a} · {UNIVERSES[c.u].short}</motion.p>
                {c.note && <motion.p variants={{ h: { opacity: 0 }, v: { opacity: 1 } }} className="mt-3 max-w-[56ch] text-[14px] text-silver">{c.note}</motion.p>}
                <motion.div variants={{ h: { opacity: 0, y: 20 }, v: { opacity: 1, y: 0 } }} className="mt-8 max-w-[56ch] border-l-2 pl-4" style={{ borderColor: color }}>
                  <p className="kicker !text-[9px] text-mute">Last known status {see ? "" : `· locked until you watch ${TITLE[c.spoil!].t}`}</p>
                  <p className={`mt-2 text-[16px] transition ${see ? "" : "select-none blur-md"}`} aria-hidden={!see}>{see ? c.last : "Classified by the TVA. Change spoiler mode or watch the title to unlock."}</p>
                </motion.div>
                <motion.div variants={{ h: { opacity: 0 }, v: { opacity: 1 } }} className="mt-8 flex flex-wrap gap-2">
                  {c.ap.map(id => TITLE[id] && <button key={id} onClick={() => s.set({ open: id })} className="w-16" aria-label={TITLE[id].t}><img src={img(TITLE[id].poster, "w185")!} alt="" className="aspect-[2/3] w-full object-cover opacity-80 transition hover:opacity-100" /></button>)}
                  <button onClick={() => { s.set({ char: c.path }); document.getElementById("roadmap")?.scrollIntoView({ behavior: "smooth" }); }} className="ml-2 self-end border border-white/30 px-4 py-3 font-mono text-[10px] uppercase tracking-wider hover:border-white">
                    → {CHAR_PATHS.find(p => p.id === c.path)?.name} journey</button>
                  {c.src && <a href={c.src} target="_blank" rel="noopener" className="self-end px-2 py-3 font-mono text-[10px] uppercase text-mute underline">Source ↗</a>}
                </motion.div>
                {related.length > 0 && <motion.p variants={{ h: { opacity: 0 }, v: { opacity: 1 } }} className="mt-6 font-mono text-[11px] text-mute">Shares the screen with: {related.map((r, k) => <button key={r.n} className="text-silver underline decoration-white/20 hover:text-white" onClick={() => pick(list.indexOf(r) >= 0 ? list.indexOf(r) : i)}>{r.n}{k < related.length - 1 ? ", " : ""}</button>)}</motion.p>}
              </motion.div>
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.figure key={c.n} className="relative hidden aspect-[2/3] overflow-hidden rounded-[28px] lg:block" initial={{ opacity: 0, x: 80, clipPath: "inset(0 0 0 100%)" }} animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" }} exit={{ opacity: 0, x: -40 }} transition={{ duration: .9, ease: [.76, 0, .24, 1] }}>
              {face && <img src={img(face, "original")!} alt={`${c.a}`} className="h-full w-full object-cover" style={{ filter: "grayscale(.35) contrast(1.1)" }} />}
              <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 0 1px ${color}55, inset 0 -160px 120px -40px #030504` }} />
              <figcaption className="absolute bottom-3 left-3 font-mono text-[9px] uppercase text-white/50">Actor portrait · TMDB</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
        {/* roster rail */}
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 scroll-hide" role="listbox" aria-label="Choose a character">
          {list.map((o, k) => { const fp = PEOPLE[o.a.split(" / ")[0]]; const on = o === c;
            return <button key={o.n} role="option" aria-selected={on} onClick={() => pick(k)} className="group relative h-24 w-[72px] shrink-0 overflow-hidden rounded-2xl transition-all" style={{ outline: on ? `2px solid ${UNIVERSES[o.u].color}` : "none", width: on ? 96 : 72 }}>
              {fp ? <img src={img(fp, "w185")!} alt="" loading="lazy" className={`h-full w-full object-cover transition ${on ? "" : "grayscale opacity-50 group-hover:opacity-100 group-hover:grayscale-0"}`} /> : <span className="grid h-full place-items-center bg-white/5 font-display">{o.n[0]}</span>}
              <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: SEAL[o.s][1] }} /><span className="sr-only">{o.n}</span>
            </button>; })}
        </div>
      </div>
    </section>
  );
}
