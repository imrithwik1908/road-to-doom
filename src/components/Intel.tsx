import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { INTEL } from "../data/lore";
import { DOOMSDAY, TITLES, FETCHED_AT, img } from "../lib/catalog";
import { CHARACTERS } from "../data/lore";
import { REL } from "../data/productions";
import { CONFIG } from "../data/config";

export function Intel() {
  const [vid, setVid] = useState<string | null>(null);
  const vids = (DOOMSDAY?.videos ?? []).filter(v => v.type === "Trailer" || v.type === "Teaser").slice(0, 6);
  return (
    <section id="intel" data-chapter="Intelligence" data-mood="tva" aria-labelledby="in-title" className="relative bg-void px-[clamp(20px,5vw,80px)] py-28">
      <p className="kicker text-emerald">Chapter 04</p>
      <h2 id="in-title" className="mt-3 font-display text-[clamp(44px,6.5vw,104px)] uppercase leading-[.92] text-paper">News & trailers</h2>
      <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-silver">Official announcements only, each linked to its source. Trailers via TMDB, last updated {FETCHED_AT ? new Date(FETCHED_AT).toLocaleDateString() : "—"}.</p>
      {vids.length > 0 && <div className="mt-14">
        <h3 className="kicker text-mute">Official trailers & teasers</h3>
        <div className="scroll-hide -mx-[clamp(20px,5vw,80px)] mt-5 flex snap-x gap-4 overflow-x-auto px-[clamp(20px,5vw,80px)] pb-2">{vids.map(v => <button key={v.key} onClick={() => setVid(v.key)} className="group relative aspect-video w-[min(520px,82vw)] shrink-0 snap-start overflow-hidden rounded-2xl bg-black text-left ring-1 ring-white/10 transition hover:ring-emerald/50">
          <img src={`https://i.ytimg.com/vi/${v.key}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" /><span className="absolute bottom-3 left-3 right-3"><span className="font-mono text-[10px] text-amber">{v.type} · {v.date?.slice(0, 10)}</span><span className="block font-display text-[22px] uppercase leading-tight">{v.name}</span></span>
          <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/50 text-sm">▶</span></button>)}</div>
      </div>}
      <div className="mt-20 max-w-3xl"><h3 className="kicker text-emerald">Official record</h3>
        <ol className="relative mt-8 ml-2 border-l border-white/10 pl-8">{INTEL.filter(i => i.k === "official").sort((a, b) => a.d.localeCompare(b.d)).map((i, k) => <motion.li key={k} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: k * .06 }}
          className="relative pb-9"><span className="absolute -left-[39px] top-1 h-3.5 w-3.5 rounded-full border-2 border-emerald bg-void shadow-[0_0_16px_#2fd68b]" /><time className="font-mono text-[11px] uppercase tracking-widest text-emerald">{i.d}</time><p className="mt-1.5 text-[16px] leading-relaxed text-paper/90">{i.t} {i.src && <a href={i.src} target="_blank" rel="noopener" className="font-mono text-[11px] text-mute underline hover:text-paper">source</a>}</p></motion.li>)}</ol></div>
      <AnimatePresence>{vid && <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/90 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setVid(null)} role="dialog" aria-label="Trailer">
        <motion.div initial={{ scale: .9 }} animate={{ scale: 1 }} className="aspect-video w-full max-w-6xl"><iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`} title="Trailer" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></motion.div>
        <button className="absolute right-6 top-6 font-mono text-[12px] uppercase">Close ✕</button></motion.div>}</AnimatePresence>
    </section>
  );
}

export function Search() {
  const { searchOpen, set, spoil, watched } = useStore(); const [q, setQ] = useState(""); const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement as HTMLElement)?.tagName)) { e.preventDefault(); set({ searchOpen: true }); } if (e.key === "Escape") set({ searchOpen: false }); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [set]);
  useEffect(() => { if (searchOpen) { setQ(""); setTimeout(() => inp.current?.focus(), 50); } }, [searchOpen]);
  const s = q.trim().toLowerCase();
  const res = !s ? [] : [
    ...TITLES.filter(t => (t.t + " " + t.chars.join(" ") + " " + t.y).toLowerCase().includes(s)).map(t => ({ k: "Title", l: t.t, m: `${t.y} · ${REL[t.rel].label}`, poster: t.poster, go: () => set({ open: t.id, searchOpen: false }) })),
    ...CHARACTERS.filter(c => (c.n + " " + c.a).toLowerCase().includes(s)).map(c => ({ k: "Character", l: c.n, m: c.a + (spoil === 2 || (spoil === 1 && c.spoil && watched.includes(c.spoil)) ? "" : " · status hidden"), poster: null, go: () => set({ searchOpen: false, open: [...c.ap].reverse().find(id => TITLES.some(t => t.id === id)) ?? null }) })),
    ...INTEL.filter(i => i.t.toLowerCase().includes(s)).map(i => ({ k: "Intel", l: i.t.slice(0, 70) + "…", m: i.d, poster: null, go: () => { set({ searchOpen: false }); document.getElementById("intel")?.scrollIntoView(); } })),
  ].slice(0, 24);
  return <AnimatePresence>{searchOpen && (
    <motion.div className="fixed inset-0 z-[85] bg-void/90 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal aria-label="Search" onClick={e => e.target === e.currentTarget && set({ searchOpen: false })}>
      <motion.div className="mx-auto mt-[12vh] max-w-3xl px-6" initial={{ y: 40 }} animate={{ y: 0 }}>
        <input ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="Search titles, characters, news…" aria-label="Search" data-testid="search-input"
          className="w-full border-b border-emerald/50 bg-transparent pb-4 font-display text-[clamp(32px,5vw,64px)] uppercase outline-none placeholder:text-white/20" />
        <ul className="mt-6 max-h-[60vh] overflow-y-auto" data-testid="search-results">{res.map((r, i) => <motion.li key={r.k + r.l + r.m} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .02 }}>
          <button onClick={r.go} className="flex w-full items-center gap-4 border-b border-white/5 py-3 text-left hover:bg-white/5">
            <span className="h-12 w-8 shrink-0 bg-white/5">{r.poster && <img src={img(r.poster, "w185")!} alt="" className="h-full w-full object-cover" />}</span>
            <span className="flex-1"><span className="block text-[16px]">{r.l}</span><span className="font-mono text-[11px] text-mute">{r.m}</span></span><span className="font-mono text-[10px] uppercase text-emerald">{r.k}</span></button></motion.li>)}
          {s && !res.length && <li className="py-10 text-[18px] text-mute">No matches.</li>}</ul>
        <p className="mt-6 font-mono text-[11px] text-mute">Press Esc to close · / to open anywhere</p>
      </motion.div>
    </motion.div>)}</AnimatePresence>;
}

export function Footer() {
  const s = useStore();
  return <footer className="border-t border-white/10 bg-void px-[clamp(20px,5vw,80px)] py-16 text-[13px] text-mute">
    <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <div><p className="font-display text-[28px] uppercase text-paper">Doomsday — The Road to Doom</p>
        <p className="mt-3 max-w-[80ch]">An unofficial, non-commercial fan project. Not affiliated with or endorsed by Marvel, Disney, Sony Pictures or their rights holders. Posters, backdrops and portraits are promotional images served by TMDB; all rights remain with their owners. Opening music: “The Rise of Heroes” and “The Fall of Heroes” by Shane Ivers, <a className="underline" href="https://www.silvermansound.com" target="_blank" rel="noopener">silvermansound.com</a>, licensed under <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Interface sounds are synthesized in your browser.</p>
        <p className="mt-3 flex items-center gap-3"><a href="https://www.themoviedb.org" target="_blank" rel="noopener"><svg width="80" height="12" viewBox="0 0 80 12" aria-label="TMDB"><rect width="80" height="12" rx="6" fill="#0d253f" /><text x="40" y="9" textAnchor="middle" fill="#01b4e4" fontSize="8" fontFamily="sans-serif" fontWeight="700">TMDB</text></svg></a>
          This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <p className="mt-3">Release date verified {CONFIG.verified}. {CONFIG.convention} · <a className="underline" href={import.meta.env.BASE_URL + "asset-manifest.json"}>Asset manifest</a></p></div>
      <div className="space-y-4 font-mono text-[11px] uppercase">
        <label className="flex items-center justify-between gap-4">Graphics<select value={s.quality} onChange={e => s.set({ quality: e.target.value as any })} className="border border-white/15 bg-void p-2">{["cinematic", "balanced", "performance"].map(q => <option key={q}>{q}</option>)}</select></label>
        <label className="flex items-center justify-between gap-4">Motion<select value={s.motion} onChange={e => s.set({ motion: e.target.value as any })} className="border border-white/15 bg-void p-2"><option value="auto">Follow system</option><option value="reduce">Reduced</option><option value="full">Full</option></select></label>
        <button onClick={() => { try { sessionStorage.removeItem("rtd-entered"); } catch { /* ignore */ } s.set({ seenIntro: false }); location.reload(); }} className="underline">Replay intro</button>
        <p className="normal-case text-mute">Psst: try typing <span className="text-emerald">assemble</span>, <span className="text-emerald">snap</span> or <span className="text-emerald">doom</span>.</p>
      </div>
    </div>
  </footer>;
}
