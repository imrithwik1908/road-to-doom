import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../store";
import { TITLE, inPath, remaining, runtime, img, type Title } from "../lib/catalog";
import { PATHS, PARTS, SIDE_QUESTS, ROAD_ORDER, REL } from "../data/productions";
import { fmtH } from "../lib/logic";
import { Planner } from "./Planner";
import { Audio } from "../lib/audio";

const orderOf = (id: string) => { const i = ROAD_ORDER.indexOf(id); return i < 0 ? 999 : i; };
/** The titles on the chosen track, in road order, with totals. */
export function useItems(pathId?: number) {
  const { path, watched, eps } = useStore(); const p = pathId ?? path;
  return useMemo(() => {
    const items = inPath(p).slice().sort((a, b) => orderOf(a.id) - orderOf(b.id)); const w = new Set(watched);
    const total = items.reduce((a, t) => a + runtime(t), 0), left = items.reduce((a, t) => a + remaining(t, w, eps), 0);
    return { items, total, left, done: items.filter(t => w.has(t.id)).length };
  }, [p, watched, eps]);
}

export function WatchButton({ id, big = false }: { id: string; big?: boolean }) {
  const on = useStore(s => s.watched.includes(id)); const toggle = useStore(s => s.toggleWatched);
  return <motion.button whileTap={{ scale: .94 }} aria-pressed={on} aria-label={`${on ? "Unmark" : "Mark"} ${TITLE[id].t} as watched`} data-testid={`watch-${id}`}
    onClick={e => { e.stopPropagation(); toggle(id); Audio.ui(on ? "tick" : "confirm"); }}
    className={`flex items-center gap-2 rounded-full font-semibold transition-colors ${big ? "h-12 px-6 text-[14px]" : "h-10 px-4 text-[13px]"} ${on ? "bg-emerald text-black" : "bg-paper text-black hover:bg-white"}`}>
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2">{on ? <motion.path d="M2 7.5 5.5 11 12 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .35 }} /> : <path d="M7 2v10M2 7h10" />}</svg>
    {on ? "Watched" : "Mark as watched"}
  </motion.button>;
}

/** Chapter 01 — the road itself: five parts, numbered steps, stop points and side quests, in story order. */
export function Roadmap() {
  const [tab, setTab] = useState<"reel" | "road" | "plan">("reel"); const { path, set } = useStore(); const { items, total, left, done } = useItems();
  const tracks = PATHS.map(p => ({ p, n: inPath(p.id).length, min: inPath(p.id).reduce((a, t) => a + runtime(t), 0) }));
  return (
    <section id="roadmap" data-chapter="The Road" aria-labelledby="rm-title" className="relative bg-void px-[clamp(20px,5vw,80px)] pb-28 pt-32">
      <header className="mx-auto max-w-5xl">
        <p className="kicker text-emerald">Chapter 01 · The road</p>
        <h2 id="rm-title" className="mt-3 font-display text-[clamp(44px,6.5vw,104px)] uppercase leading-[.92] text-paper">What to watch, in order</h2>
        <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-silver">Seventy steps in five parts, in the order that tells the story best, with the stop points that keep it spoiler-safe. Order and guidance follow <a href="https://roadtodoomsday.com" target="_blank" rel="noopener" className="text-paper underline decoration-white/30 underline-offset-4 hover:decoration-white">roadtodoomsday.com</a>.</p>
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Choose your track">
          {tracks.map(({ p, n, min }) => <button key={p.id} aria-pressed={path === p.id} onClick={() => { set({ path: p.id }); Audio.ui(); }}
            className={`rounded-2xl px-5 py-3.5 text-left transition ${path === p.id ? "bg-paper text-black" : "bg-white/[.04] text-silver ring-1 ring-white/10 hover:bg-white/[.08]"}`}>
            <span className="block text-[15px] font-semibold">{p.name}</span><span className={`font-mono text-[11px] ${path === p.id ? "text-black/60" : "text-mute"}`}>{n} titles · {Math.round(min / 60)} h</span></button>)}
        </div>
        <p className="mt-4 text-[14px] text-mute">{PATHS.find(p => p.id === path)?.desc}</p>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <div role="tablist" aria-label="View" className="flex rounded-full bg-white/[.05] p-1 ring-1 ring-white/10">
            {([["reel", "Reel"], ["road", "Checklist"], ["plan", "Watch plan"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="relative rounded-full px-5 py-2.5 text-[14px]">
              {tab === k && <motion.span layoutId="rm-tab" className="absolute inset-0 rounded-full bg-white/15" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}<span className="relative">{l}</span></button>)}
          </div>
          <div className="w-full max-w-xs text-[14px] text-silver" data-testid="rm-stats"><span className="text-paper">{done}</span> of {items.length} watched · <span className="text-emerald">{fmtH(left)}</span> left
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-emerald" animate={{ width: `${total ? (1 - left / total) * 100 : 0}%` }} transition={{ type: "spring", stiffness: 80, damping: 20 }} /></div></div>
        </div>
      </header>
      <div className={`mx-auto mt-12 ${tab === "reel" ? "max-w-[1400px]" : "max-w-5xl"}`}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .4 }}>
            {tab === "reel" ? <Reel items={items} /> : tab === "road" ? <Road items={items} /> : <Planner />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function Road({ items }: { items: Title[] }) {
  const watched = useStore(s => s.watched);
  const byPart = PARTS.map(p => ({ p, list: items.filter(t => t.part === p.id || (t.part === "side" && SIDE_QUESTS.find(q => q.id === t.quest && TITLE[q.after]?.part === p.id))) })).filter(x => x.list.length);
  const current = byPart.find(x => x.list.some(t => !watched.includes(t.id)))?.p.id ?? byPart[0]?.p.id;
  const [open, setOpen] = useState<Set<string>>(new Set(current ? [current] : []));
  const toggle = (id: string) => { const n = new Set(open); n.has(id) ? n.delete(id) : n.add(id); setOpen(n); Audio.ui(); };
  return <div className="space-y-4">{byPart.map(({ p, list }) => <PartBlock key={p.id} part={p} list={list} open={open.has(p.id)} onToggle={() => toggle(p.id)} />)}</div>;
}

function PartBlock({ part, list, open, onToggle }: { part: typeof PARTS[number]; list: Title[]; open: boolean; onToggle: () => void }) {
  const { watched, set } = useStore(); const done = list.filter(t => watched.includes(t.id)).length; const frac = done / list.length;
  const markAll = () => { const w = new Set(watched); const all = list.every(t => w.has(t.id)); const log = { ...useStore.getState().log };
    list.forEach(t => { if (all) { w.delete(t.id); delete log[t.id]; } else if (!w.has(t.id)) { w.add(t.id); log[t.id] = Date.now(); } }); set({ watched: [...w], log }); Audio.ui("confirm"); };
  return <div className={`overflow-hidden rounded-3xl transition-colors ${open ? "bg-white/[.03] ring-1 ring-white/10" : "bg-white/[.02] ring-1 ring-white/5 hover:bg-white/[.035]"}`}>
    <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-5 px-5 py-5 text-left sm:px-7">
      <span className="min-w-0 flex-1"><span className="block font-mono text-[10px] uppercase tracking-[.3em] text-emerald">Part {part.n}</span><span className="mt-1 block font-display text-[clamp(20px,2.4vw,30px)] uppercase leading-tight text-paper">{part.name}</span>
        <span className="mt-1 block text-[13px] text-mute">{part.sub}</span></span>
      <span className="hidden text-right sm:block"><span className="font-mono text-[12px] text-silver">{done}/{list.length}</span>
        <span className="mt-1.5 block h-1 w-28 overflow-hidden rounded-full bg-white/10"><motion.span className="block h-full rounded-full bg-emerald" animate={{ width: `${frac * 100}%` }} /></span></span>
      <motion.span animate={{ rotate: open ? 180 : 0 }} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-[12px] text-silver">⌄</motion.span>
    </button>
    <AnimatePresence initial={false}>{open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .5, ease: [.16, 1, .3, 1] }}>
      <div className="px-3 pb-4 sm:px-5">
        <ol className="relative">
          <span className="absolute bottom-6 left-[26px] top-6 w-px bg-white/10" aria-hidden />
          {list.map((t, i) => <Step key={t.id} t={t} i={i} />)}
        </ol>
        <button onClick={markAll} className="ml-14 mt-2 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-mute ring-1 ring-white/10 transition hover:text-paper hover:ring-white/30">{done === list.length ? "Unmark this part" : "Mark this part watched"}</button>
      </div>
    </motion.div>}</AnimatePresence>
  </div>;
}

function Step({ t, i }: { t: Title; i: number }) {
  const { watched, toggleWatched, set } = useStore(); const on = watched.includes(t.id);
  const quest = t.part === "side" ? SIDE_QUESTS.find(q => q.id === t.quest) : null; const firstOfQuest = quest && quest.ids?.[0] === t.id;
  return <motion.li initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-20px" }} transition={{ delay: Math.min(i, 8) * .035, duration: .5 }}>
    {firstOfQuest && <p className="ml-14 mt-3 font-mono text-[10px] uppercase tracking-[.25em] text-[#b48cff]">Side quest {quest!.id} · {quest!.name}</p>}
    <div className="group relative flex items-center gap-4 rounded-2xl py-2 pl-2 pr-2 transition hover:bg-white/[.04] sm:pr-4">
      <motion.button whileTap={{ scale: .85 }} onClick={() => { toggleWatched(t.id); Audio.ui(on ? "tick" : "confirm"); }} aria-pressed={on} aria-label={`${on ? "Unmark" : "Mark"} ${t.t} as watched`} data-testid={`watch-${t.id}`}
        className={`relative z-[1] grid h-12 w-12 shrink-0 place-items-center rounded-full font-mono text-[12px] transition-colors ${on ? "bg-emerald text-black shadow-[0_0_20px_#2fd68b66]" : "bg-[#101112] text-silver ring-1 ring-white/15 hover:ring-white/40"}`}>
        {on ? <svg width="16" height="16" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.4"><motion.path d="M2 7.5 5.5 11 12 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} /></svg> : t.part === "side" ? t.quest : t.step}
      </motion.button>
      <button onClick={() => set({ open: t.id })} className="flex min-w-0 flex-1 items-center gap-4 text-left" aria-label={`${t.t}, ${t.y}`}>
        <span className="h-[72px] w-12 shrink-0 overflow-hidden rounded-md bg-white/5">{t.poster && <img src={img(t.poster, "w185")!} alt="" loading="lazy" className={`h-full w-full object-cover transition ${on ? "opacity-60" : ""}`} />}</span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[16px] font-medium ${on ? "text-silver" : "text-paper"}`}>{t.t}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 text-[13px] text-mute"><span>{t.y}</span><span>{t.k === "Series" ? `${t.ep} ep` : fmtH(runtime(t))}</span>{t.score && <span>{t.score}% RT</span>}
            {(t.rel === "E" || t.rel === "O") && <span className={`rel rel-${t.rel} !py-1`}>{REL[t.rel].label}</span>}</span>
          {(t.why || t.flag) && <span className="mt-1 line-clamp-1 block text-[13px] text-silver/70">{t.flag ?? t.why}</span>}
        </span>
        <span className="hidden font-mono text-[11px] text-mute opacity-0 transition group-hover:opacity-100 sm:block">Details →</span>
      </button>
    </div>
    {t.stop && <div className="my-1 ml-14 flex items-start gap-3 rounded-xl bg-[#ff5a4a]/10 px-4 py-2.5 text-[13px] text-[#ffc2ba] ring-1 ring-[#ff5a4a]/25"><span className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-[#ff7a5c]">Stop</span>{t.stop}</div>}
  </motion.li>;
}

/* ———————— Reel: one cinematic stage for the current step + a film strip of the whole road ———————— */
function Reel({ items }: { items: Title[] }) {
  const { watched, set } = useStore(); const first = Math.max(0, items.findIndex(t => !watched.includes(t.id)));
  const [i, setI] = useState(first); const strip = useRef<HTMLOListElement>(null); const idx = Math.min(i, items.length - 1); const t = items[idx];
  useEffect(() => { setI(first); }, [items.length]); // eslint-disable-line
  useEffect(() => { const st = strip.current, el = st?.children[idx] as HTMLElement | undefined; if (st && el) st.scrollTo({ left: el.offsetLeft - st.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" }); }, [idx]);
  const go = (n: number) => { setI(Math.max(0, Math.min(items.length - 1, n))); Audio.ui(); };
  if (!t) return null; const on = watched.includes(t.id); const part = PARTS.find(p => p.id === t.part) ?? PARTS.find(p => p.id === TITLE[SIDE_QUESTS.find(q => q.id === t.quest)?.after ?? ""]?.part);
  return <div onKeyDown={e => { if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); }}>
    <div className="relative min-h-[540px] overflow-hidden rounded-[28px] bg-black ring-1 ring-white/10 md:aspect-[21/9] md:min-h-0">
      <AnimatePresence mode="popLayout">
        <motion.div key={t.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1, ease: [.16, 1, .3, 1] }}>
          {(t.backdrop || t.poster) && <img src={img(t.backdrop ?? t.poster, "w1280")!} alt="" className="h-full w-full animate-[kb_24s_ease-in-out_infinite_alternate] object-cover" />}
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#050506f5_8%,#050506b0_42%,transparent_75%),linear-gradient(0deg,#050506_0%,transparent_45%)]" />
      <div className="relative flex h-full min-h-[540px] flex-col justify-end p-[clamp(20px,4vw,52px)] md:min-h-0">
        <AnimatePresence mode="wait"><motion.div key={t.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .5, ease: [.16, 1, .3, 1] }} className="max-w-[640px]">
          <p className="font-mono text-[10px] uppercase tracking-[.3em] text-emerald">{t.part === "side" ? `Side quest ${t.quest}` : `Step ${t.step}`} · Part {part?.n} · {part?.name}</p>
          <h3 className="mt-3 font-display text-[clamp(38px,5vw,76px)] uppercase leading-[.92] text-paper">{t.t}</h3>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-silver"><span>{t.y}</span><span>{t.k === "Series" ? `${t.ep} episodes` : fmtH(runtime(t))}</span>{t.score && <span className="text-emerald">{t.score}% RT</span>}{(t.rel === "E" || t.rel === "O") && <span className={`rel rel-${t.rel}`}>{REL[t.rel].label}</span>}</p>
          {(t.flag || t.why) && <p className="mt-4 text-[15px] leading-relaxed text-paper/85">{t.flag ?? t.why}</p>}
          {t.stop && <p className="mt-4 rounded-xl bg-[#ff5a4a]/15 px-4 py-2.5 text-[13px] text-[#ffc2ba] ring-1 ring-[#ff5a4a]/30"><b className="mr-2 font-mono text-[10px] uppercase tracking-widest text-[#ff7a5c]">Stop</b>{t.stop}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3"><WatchButton id={t.id} big />
            <button onClick={() => set({ open: t.id })} className="h-12 rounded-full bg-white/15 px-6 text-[14px] font-medium backdrop-blur-md transition hover:bg-white/25">Details</button></div>
        </motion.div></AnimatePresence>
        <div className="absolute right-[clamp(20px,4vw,52px)] top-[clamp(20px,4vw,44px)] flex items-center gap-2">
          <span className="mr-2 font-mono text-[12px] text-white/60">{String(idx + 1).padStart(2, "0")} / {items.length}</span>
          <button onClick={() => go(idx - 1)} aria-label="Previous" className="grid h-11 w-11 place-items-center rounded-full bg-black/50 ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-black">←</button>
          <button onClick={() => go(idx + 1)} aria-label="Next" className="grid h-11 w-11 place-items-center rounded-full bg-black/50 ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-black">→</button>
        </div>
      </div>
      {on && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute right-6 top-20 rounded-full bg-emerald px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-black md:top-24">Watched</motion.div>}
    </div>
    <ol ref={strip} className="scroll-hide mt-6 flex gap-3 overflow-x-auto px-1 pb-3 pt-6" aria-label="The road, in order">
      {items.map((x, k) => { const done = watched.includes(x.id); const cur = k === idx; const newPart = k === 0 || x.part !== items[k - 1].part;
        return <li key={x.id} className="relative shrink-0">
          {newPart && <span className="absolute -top-6 left-0 whitespace-nowrap font-mono text-[9px] uppercase tracking-[.25em] text-emerald/80">{x.part === "side" ? "Side quest" : `Part ${x.part}`}</span>}
          <button onClick={() => go(k)} aria-label={`Show ${x.t}`} aria-current={cur} className={`relative block w-[92px] overflow-hidden rounded-lg transition-all duration-500 ${cur ? "-translate-y-2 ring-2 ring-emerald shadow-[0_10px_40px_#2fd68b55]" : done ? "opacity-90" : "opacity-45 grayscale hover:opacity-100 hover:grayscale-0"}`}>
            {x.poster ? <img src={img(x.poster, "w185")!} alt="" loading="lazy" className="aspect-[2/3] w-full object-cover" /> : <span className="grid aspect-[2/3] place-items-center bg-white/5 p-2 text-[10px]">{x.t}</span>}
            {done && <span className="absolute bottom-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-emerald text-[10px] text-black">✓</span>}
          </button>
          <span className="mt-1.5 block text-center font-mono text-[10px] text-mute">{x.part === "side" ? x.quest : x.step}</span>
        </li>; })}
    </ol>
    <style>{`@keyframes kb{from{transform:scale(1)}to{transform:scale(1.1) translateX(-2%)}}`}</style>
  </div>;
}
