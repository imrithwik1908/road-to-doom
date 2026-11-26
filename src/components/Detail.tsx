import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useStore } from "../store";
import { TITLE, TITLES, epRuntime, remaining, img, PEOPLE, runtime } from "../lib/catalog";
import { REL, UNIVERSES, PARTS, SIDE_QUESTS, NARR } from "../data/productions";
import { CHARACTERS } from "../data/lore";
import { fmtH } from "../lib/logic";
import { Audio } from "../lib/audio";

/** Netflix-style title sheet: a centred modal that rises over a dimmed, blurred page. */
export function Detail() {
  const { open, set } = useStore();
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === "Escape" && set({ open: null });
    addEventListener("keydown", k); document.documentElement.style.overflow = "hidden"; return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = ""; }; }, [open, set]);
  return <AnimatePresence>{open && TITLE[open] && (
    <motion.div key="scrim" className="fixed inset-0 z-[70] overflow-y-auto bg-black/75 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .3, delay: .1 } }}
      onClick={e => e.target === e.currentTarget && set({ open: null })}>
      <AnimatePresence mode="wait"><Sheet key={open} id={open} /></AnimatePresence>
    </motion.div>)}</AnimatePresence>;
}

const fade = { hidden: { opacity: 0, y: 16 }, show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: .25 + i * .06, duration: .6, ease: [.16, 1, .3, 1] as const } }) };
const Label = ({ children }: { children: React.ReactNode }) => <h3 className="font-mono text-[10px] uppercase tracking-[.28em] text-mute">{children}</h3>;

function Sheet({ id }: { id: string }) {
  const t = TITLE[id]; const s = useStore(); const close = () => s.set({ open: null });
  const [trailer, setTrailer] = useState(false); const [reveal, setReveal] = useState(false);
  const on = s.watched.includes(id); const w = new Set(s.watched);
  const spoilerOk = s.spoil === 2 || (s.spoil === 1 && on) || reveal;
  const cast = CHARACTERS.filter(c => c.ap.includes(id));
  const prov = t.providers[s.region] ?? t.providers.US; const provRegion = t.providers[s.region] ? s.region : t.providers.US ? "US" : null;
  const part = PARTS.find(p => p.id === t.part); const quest = SIDE_QUESTS.find(q => q.id === t.quest);
  const i = NARR.indexOf(id); const next = i >= 0 ? NARR.slice(i + 1, i + 4).map(x => TITLE[x]) : TITLES.filter(x => x.quest === t.quest && x.id !== id).slice(0, 3);
  const color = t.u === "mcu" ? "#2fd68b" : UNIVERSES[t.u].color;
  return (
    <motion.article role="dialog" aria-modal aria-labelledby="d-title" data-testid="detail"
      className="relative mx-auto my-[4vh] w-[min(980px,94vw)] overflow-hidden rounded-2xl bg-[#0b0b0c] shadow-[0_40px_140px_#000] ring-1 ring-white/10"
      initial={{ opacity: 0, y: 60, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: .97 }} transition={{ type: "spring", stiffness: 170, damping: 24 }}>
      {/* hero */}
      <div className="relative aspect-[16/8] w-full overflow-hidden bg-black">
        {trailer && t.trailer ? <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${t.trailer}?autoplay=1&rel=0`} title={`${t.t} trailer`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : <>
            <motion.img src={img(t.backdrop ?? t.poster, "w1280") ?? ""} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15 }} animate={{ scale: 1.02 }} transition={{ duration: 6, ease: "easeOut" }} />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,#0b0b0c_0%,#0b0b0cb3_28%,transparent_65%),linear-gradient(90deg,#0b0b0ccc,transparent_55%)]" />
            <div className="absolute bottom-0 left-0 right-0 p-[clamp(20px,4vw,44px)]">
              <motion.p custom={0} variants={fade} initial="hidden" animate="show" className="font-mono text-[10px] uppercase tracking-[.3em]" style={{ color }}>
                {t.part === "side" ? `Side quest ${t.quest}` : `Step ${t.step} · Part ${t.part} · ${part?.name}`}</motion.p>
              <motion.h2 id="d-title" custom={1} variants={fade} initial="hidden" animate="show" className="mt-2 max-w-[18ch] font-display text-[clamp(34px,5vw,64px)] uppercase leading-[.92] text-paper">{t.t}</motion.h2>
              <motion.div custom={2} variants={fade} initial="hidden" animate="show" className="mt-5 flex flex-wrap items-center gap-3">
                <WatchPill id={id} />
                {t.trailer && <button onClick={() => setTrailer(true)} className="flex h-11 items-center gap-2 rounded-full bg-white/15 px-5 text-[14px] font-medium backdrop-blur-md transition hover:bg-white/25"><span className="text-[11px]">▶</span> Trailer</button>}
              </motion.div>
            </div>
          </>}
        <button onClick={close} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-[15px] backdrop-blur transition hover:bg-black">✕</button>
      </div>

      <div className="grid gap-x-10 gap-y-8 px-[clamp(20px,4vw,44px)] pb-10 pt-2 md:grid-cols-[1.6fr_1fr]">
        <motion.div custom={3} variants={fade} initial="hidden" animate="show">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-silver">
            {t.score && <span className="font-semibold text-emerald">{t.score}% RT</span>}<span>{t.y}</span>
            <span>{t.k === "Series" ? `${t.ep} episode${t.ep === 1 ? "" : "s"}` : fmtH(runtime(t))}</span>
            <span className={`rel rel-${t.rel}`}>{REL[t.rel].label}</span>
          </div>
          {t.flag && <p className="mt-5 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-[14px] text-[#f1dca4]">{t.flag}</p>}
          <p className="mt-5 text-[16px] leading-relaxed text-paper/90">{t.syn || "Synopsis unavailable."}</p>
          {(t.why || quest) && <div className="mt-6"><Label>Why it's on the road</Label><p className="mt-2 text-[15px] leading-relaxed text-silver">{t.why || quest?.note}</p></div>}
          {t.watch && <div className="mt-6"><Label>Watch for · spoiler-free</Label><p className="mt-2 text-[15px] leading-relaxed text-silver">{t.watch}</p></div>}
          {t.tie && <div className="mt-6"><Label>How it ties in · spoilers</Label>
            <div className="relative mt-2"><p className={`text-[15px] leading-relaxed text-silver transition duration-500 ${spoilerOk ? "" : "select-none blur-[6px]"}`} aria-hidden={!spoilerOk}>{t.tie}</p>
              {!spoilerOk && <button onClick={() => setReveal(true)} className="absolute inset-0 m-auto h-9 w-fit rounded-full border border-white/20 bg-black/70 px-4 font-mono text-[10px] uppercase tracking-widest hover:border-white">Reveal</button>}</div></div>}
          {t.stop && <p className="mt-6 flex gap-3 rounded-xl border border-[#ff5a4a]/40 bg-[#ff5a4a]/10 px-4 py-3 text-[14px] text-[#ffc2ba]"><span className="font-mono text-[10px] uppercase tracking-widest text-[#ff7a5c]">Stop point</span>{t.stop}</p>}
          {t.k === "Series" && t.ep ? <Episodes id={id} /> : null}
        </motion.div>

        <motion.aside custom={4} variants={fade} initial="hidden" animate="show" className="space-y-7 text-[14px]">
          {cast.length > 0 && <div><Label>In Doomsday</Label>
            <ul className="mt-3 space-y-2.5">{cast.map(c => { const p = PEOPLE[c.a.split(" / ")[0]]; return <li key={c.n} className="flex items-center gap-3">
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white/10">{p && <img src={img(p, "w185")!} alt="" className="h-full w-full object-cover" loading="lazy" />}</span>
              <span><span className="block leading-tight text-paper">{c.n}</span><span className="text-[12px] text-mute">{c.a}</span></span></li>; })}</ul></div>}
          {!cast.length && t.chars.length > 0 && <div><Label>Featuring</Label><p className="mt-2 text-silver">{t.chars.join(", ")}</p></div>}
          <div><Label>Where to watch{provRegion ? ` · ${provRegion}` : ""}</Label>
            {prov ? <p className="mt-2 text-silver">{prov.flat.length ? prov.flat.join(", ") : "Not streaming on a subscription here."}{prov.rent.length ? <span className="text-mute"> · rent or buy: {prov.rent.join(", ")}</span> : null}
              {" "}<a href={prov.link} target="_blank" rel="noopener" className="text-mute underline underline-offset-2 hover:text-paper">More</a></p>
              : <a href={`https://www.justwatch.com/${s.region.toLowerCase()}/search?q=${encodeURIComponent(t.t)}`} target="_blank" rel="noopener" className="mt-2 inline-block text-silver underline">Check JustWatch</a>}</div>
          <div><Label>Your progress</Label><p className="mt-2 text-silver">{on ? "Watched" : `${fmtH(remaining(t, w, s.eps))} left`}</p></div>
          <p className="text-[12px] leading-relaxed text-mute">Synopsis and data: <a className="underline" href={t.tmdbId ? `https://www.themoviedb.org/${t.tmdbType}/${t.tmdbId}` : "https://www.themoviedb.org"} target="_blank" rel="noopener">TMDB</a>. Order and guidance: <a className="underline" href="https://roadtodoomsday.com" target="_blank" rel="noopener">roadtodoomsday.com</a>.</p>
        </motion.aside>
      </div>

      {next.length > 0 && <div className="border-t border-white/5 px-[clamp(20px,4vw,44px)] py-8">
        <Label>{t.part === "side" ? "More in this side quest" : "Next on the road"}</Label>
        <div className="mt-4 grid grid-cols-3 gap-3">{next.map(n => <button key={n.id} onClick={() => { s.set({ open: n.id }); Audio.ui(); }} className="group overflow-hidden rounded-xl bg-white/[.03] text-left ring-1 ring-white/5 transition hover:ring-white/25">
          <div className="aspect-video overflow-hidden">{(n.backdrop || n.poster) && <img src={img(n.backdrop ?? n.poster, "w780")!} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}</div>
          <div className="p-3"><span className="font-mono text-[10px] text-mute">{n.part === "side" ? "Side quest" : `Step ${n.step}`}</span><span className="mt-0.5 block truncate text-[14px] text-paper">{n.t}</span></div></button>)}</div>
      </div>}
    </motion.article>
  );
}

function WatchPill({ id }: { id: string }) {
  const on = useStore(s => s.watched.includes(id)); const toggle = useStore(s => s.toggleWatched);
  return <motion.button whileTap={{ scale: .94 }} onClick={() => { toggle(id); Audio.ui(on ? "tick" : "confirm"); }} aria-pressed={on} aria-label={`${on ? "Unmark" : "Mark"} ${TITLE[id].t} as watched`} data-testid={`watch-${id}`}
    className={`flex h-11 items-center gap-2 rounded-full px-6 text-[14px] font-semibold transition-colors ${on ? "bg-emerald text-black" : "bg-paper text-black hover:bg-white"}`}>
    <svg width="15" height="15" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2">{on ? <motion.path d="M2 7.5 5.5 11 12 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .35 }} /> : <path d="M7 2v10M2 7h10" />}</svg>
    {on ? "Watched" : "Mark as watched"}</motion.button>;
}

function Episodes({ id }: { id: string }) {
  const t = TITLE[id]; const { eps, toggleEp, spoil, watched } = useStore(); const done = new Set(eps[id] ?? []);
  return <div className="mt-8" data-testid="episodes">
    <div className="flex items-baseline justify-between"><Label>Episodes</Label><span className="font-mono text-[11px] text-mute">{done.size}/{t.ep} watched</span></div>
    <ol className="mt-3 divide-y divide-white/5 overflow-hidden rounded-xl bg-white/[.03]">{t.epList.map(e => { const on = done.has(e.n); const showName = spoil === 2 || (spoil === 1 && (on || watched.includes(id)));
      return <li key={e.n}><button onClick={() => { toggleEp(id, e.n); Audio.ui(on ? "tick" : "confirm"); }} aria-pressed={on} className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-white/5">
        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[12px] transition ${on ? "bg-emerald text-black" : "ring-1 ring-white/20 text-mute"}`}>{on ? "✓" : e.n}</span>
        <span className="flex-1 text-[14px] text-paper/90">{showName ? e.name : `Episode ${e.n}`}{!showName && e.name !== `Episode ${e.n}` && <span className="ml-2 font-mono text-[10px] text-mute">title hidden</span>}</span>
        <span className="font-mono text-[11px] text-mute">{fmtH(epRuntime(t, e.n))}</span></button></li>; })}</ol>
  </div>;
}
