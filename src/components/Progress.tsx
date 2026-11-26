import { AnimatePresence, motion, useInView, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { TITLE, runtime, img, type Title } from "../lib/catalog";
import { PATHS, CHAR_PATHS, REL, PARTS } from "../data/productions";
import { fmtH, pace, projectFinish, timeLeft } from "../lib/logic";
import { RELEASE } from "./Countdown";
import { useItems, WatchButton } from "./Roadmap";

const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

/** A number that rolls up to its value when it scrolls into view. */
function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const seen = useInView(ref, { once: true }); const mv = useMotionValue(0); const out = useTransform(mv, v => Math.round(v) + suffix);
  useEffect(() => { if (seen) { const c = animate(mv, to, { duration: 1.6, ease: [.16, 1, .3, 1] }); return () => c.stop(); } }, [seen, to, mv]);
  return <motion.span ref={ref}>{out}</motion.span>;
}

/** Chapter 03 — Your Run: everything about where you are on the road, and whether you'll make it. */
export function Progress() {
  const { path, set, watched, log } = useStore(); const { items, total, left, done } = useItems();
  const pct = total ? Math.round((1 - left / total) * 100) : 0;
  return (
    <section id="progress" data-chapter="Your Run" data-mood="doom" aria-labelledby="pr-title" className="relative overflow-hidden bg-void pb-24 pt-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_80%_10%,#2fd68b1a,transparent),radial-gradient(40%_30%_at_10%_60%,#c9a24a12,transparent)]" />
      <header className="relative flex flex-wrap items-end justify-between gap-8 px-[clamp(20px,5vw,80px)]">
        <div>
          <p className="kicker text-emerald">Chapter 03 · Tracker</p>
          <h2 id="pr-title" className="mt-2 font-display text-[clamp(48px,7vw,120px)] uppercase leading-[.9]"><span className="metal">Your run</span></h2>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Roadmap">
            {PATHS.map(p => <button key={p.id} aria-pressed={path === p.id} onClick={() => set({ path: p.id })}
              className={`rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-wider transition ${path === p.id ? "border-emerald bg-emerald text-black shadow-[0_0_24px_#2fd68b66]" : "border-white/15 bg-white/5 text-silver hover:border-white/40"}`}>{p.name}</button>)}
          </div>
        </div>
        <div className="text-right" data-testid="pr-pct">
          <div className="font-display text-[clamp(96px,14vw,220px)] leading-[.8] text-emerald [text-shadow:0_0_60px_#2fd68b55]"><Count to={pct} suffix="%" /></div>
          <p className="mt-3 font-mono text-[12px] text-mute"><span className="text-paper">{done}</span> of {items.length} watched · <span className="text-paper">{fmtH(total - left)}</span> in · <span className="text-emerald">{fmtH(left)}</span> to go</p>
        </div>
      </header>
      <div className="relative mt-14 grid gap-6 px-[clamp(20px,5vw,80px)] lg:grid-cols-[1.6fr_1fr]">
        <UpNext items={items} watched={watched} />
        <Race left={left} log={log} />
      </div>
      <div className="relative mt-6 grid gap-6 px-[clamp(20px,5vw,80px)] lg:grid-cols-[1fr_1.6fr]">
        <Streaks log={log} />
        <PartsBar items={items} watched={watched} />
      </div>
      <Badges items={items} watched={watched} log={log} pct={pct} />
    </section>
  );
}

/* —— the next thing to watch, big —— */
function UpNext({ items, watched }: { items: Title[]; watched: string[] }) {
  const todo = items.filter(t => !watched.includes(t.id)); const t = todo[0]; const [burst, setBurst] = useState(0); const prev = useRef(watched.length);
  useEffect(() => { if (watched.length > prev.current) setBurst(b => b + 1); prev.current = watched.length; }, [watched.length]);
  if (!t) return <div className="glass grid min-h-[380px] place-items-center !rounded-[28px] p-10 text-center"><div><p className="font-display text-[56px] uppercase text-emerald">Road complete</p><p className="mt-2 text-silver">You're ready for Doomsday. See you on 18 December.</p></div></div>;
  return <div className="relative min-h-[420px] overflow-hidden rounded-[28px] border border-white/10">
    <AnimatePresence mode="popLayout">
      <motion.div key={t.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.12, x: 60 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, x: -80, filter: "blur(10px)" }} transition={{ duration: .9, ease: [.16, 1, .3, 1] }}>
        {t.backdrop && <img src={img(t.backdrop, "w1280")!} alt="" className="h-full w-full animate-[kb_22s_ease-in-out_infinite_alternate] object-cover" />}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#040706f2_10%,#040706aa_50%,transparent),linear-gradient(0deg,#040706,transparent_60%)]" />
      </motion.div>
    </AnimatePresence>
    <AnimatePresence>{burst > 0 && <motion.div key={burst} className="pointer-events-none absolute left-14 bottom-14" aria-hidden>
      {Array.from({ length: 18 }, (_, k) => { const a = k / 18 * Math.PI * 2; return <motion.span key={k} className="absolute h-2 w-2 rounded-full bg-emerald shadow-[0_0_12px_#2fd68b]"
        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * (80 + k % 3 * 40), y: Math.sin(a) * (80 + k % 3 * 40), opacity: 0, scale: .3 }} transition={{ duration: 1.1, ease: "easeOut" }} />; })}
    </motion.div>}</AnimatePresence>
    <div className="relative flex h-full min-h-[420px] flex-col justify-end p-[clamp(20px,3vw,40px)]">
      <p className="kicker text-emerald">Up next · {todo.length} to go</p>
      <AnimatePresence mode="wait"><motion.div key={t.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .5 }}>
        <h3 className="mt-3 max-w-[16ch] font-display text-[clamp(40px,5vw,80px)] uppercase leading-[.9]">{t.t}</h3>
        <p className="mt-3 font-mono text-[11px] text-silver">{t.y} · {fmtH(runtime(t))}{t.ep ? ` · ${t.ep} episodes` : ""} · <span className={`rel rel-${t.rel}`}>{REL[t.rel].label}</span></p>
        <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-silver">{t.why}</p>
      </motion.div></AnimatePresence>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <WatchButton id={t.id} big />
        {todo.slice(1, 3).map(n => <span key={n.id} className="flex items-center gap-2 font-mono text-[10px] uppercase text-mute"><span className="text-white/30">then</span>
          {n.poster && <img src={img(n.poster, "w185")!} alt="" className="h-10 w-7 rounded object-cover" />}<span className="max-w-[14ch] truncate">{n.t}</span></span>)}
      </div>
    </div>
    <style>{`@keyframes kb{from{transform:scale(1)}to{transform:scale(1.12) translateX(-2%)}}`}</style>
  </div>;
}

/* —— will you make it? your pace vs the release date —— */
function Race({ left, log }: { left: number; log: Record<string, number> }) {
  const planner = useStore(s => s.planner); const now = Date.now(); const L = timeLeft(RELEASE, now); const days = Math.max(1, L.d);
  const p = pace(log, id => (TITLE[id] ? runtime(TITLE[id]) : 0), now);
  const usingPlanner = p.titles < 2; const perDay = usingPlanner ? planner.hours * 60 * planner.days.length / 7 : p.perDay;
  const fin = projectFinish(left, perDay, now); const need = left / days;
  const spare = fin ? Math.round((+RELEASE - +fin) / 86400000) : null; const ok = spare !== null && spare >= 0;
  const pos = fin ? Math.min(1.12, (+fin - now) / (+RELEASE - now)) : 1.12;
  return <div className="glass relative flex flex-col overflow-hidden !rounded-[28px] p-[clamp(20px,3vw,36px)]" data-testid="race">
    <p className="kicker text-gold">The race to Doomsday</p>
    <p className={`mt-4 font-display text-[clamp(34px,3.6vw,54px)] uppercase leading-[.95] ${ok ? "text-emerald" : "text-[#ff7a5c]"}`}>
      {left <= 0 ? "You made it." : !fin ? "Set a pace" : ok ? `${spare} days to spare` : `${-spare!} days late`}</p>
    <p className="mt-3 text-[14px] leading-relaxed text-silver">{left <= 0 ? "Every title on this road is done." : fin ? <>At {usingPlanner ? "your planner's" : "your recent"} pace of <b className="text-paper">{fmtH(perDay)}</b> a day you finish on <b className="text-paper">{fmtDate(fin)}</b>.</> : "Mark a few titles watched or set your hours in the Watch Plan."}
      {left > 0 && <> To finish in time you need <b className="text-emerald">{fmtH(need)}</b> a day.</>}</p>
    {/* the track */}
    <div className="relative mt-auto pt-14">
      <div className="relative h-[3px] rounded-full bg-white/10">
        <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ background: ok ? "linear-gradient(90deg,#2fd68b44,#2fd68b)" : "linear-gradient(90deg,#ff7a5c44,#ff7a5c)" }}
          initial={{ width: 0 }} animate={{ width: `${Math.min(100, pos * 100 / 1.12)}%` }} transition={{ duration: 1.8, ease: [.16, 1, .3, 1] }} />
        <motion.span className="absolute -top-[30px] -translate-x-1/2 whitespace-nowrap font-mono text-[9px] uppercase tracking-widest" style={{ color: ok ? "#2fd68b" : "#ff7a5c" }}
          initial={{ left: "0%" }} animate={{ left: `${Math.min(100, pos * 100 / 1.12)}%` }} transition={{ duration: 1.8, ease: [.16, 1, .3, 1] }}>You ▼</motion.span>
        <span className="absolute -top-[5px] h-[13px] w-[3px] rounded bg-emerald-hi shadow-[0_0_14px_#2fd68b]" style={{ left: `${100 / 1.12}%` }} />
      </div>
      <div className="mt-3 flex justify-between font-mono text-[9px] uppercase tracking-widest text-mute"><span>Today</span><span style={{ marginRight: `${100 - 100 / 1.12 - 6}%` }} className="text-emerald">18 Dec</span></div>
    </div>
  </div>;
}

/* —— the five parts as one segmented power bar —— */
function PartsBar({ items, watched }: { items: Title[]; watched: string[] }) {
  const by = PARTS.map(p => [p, items.filter(t => t.part === p.id)] as const).filter(([, l]) => l.length);
  return <div className="glass !rounded-[28px] p-[clamp(20px,3vw,32px)]">
    <p className="kicker text-silver/70">The five parts</p>
    <div className="mt-8 flex gap-1.5">{by.map(([p, l], i) => { const d = l.filter(t => watched.includes(t.id)).length; const f = d / l.length;
      return <div key={p.id} style={{ flexGrow: l.length }} className="min-w-0 basis-0">
        <div className="relative h-14 overflow-hidden rounded-xl bg-white/[.05] ring-1 ring-white/10">
          <motion.div className="absolute inset-y-0 left-0 bg-[linear-gradient(90deg,#0f5c3e,#2fd68b)] shadow-[0_0_24px_#2fd68b88]" initial={{ width: 0 }} whileInView={{ width: `${f * 100}%` }} viewport={{ once: true }} transition={{ delay: i * .12, duration: 1.2, ease: [.16, 1, .3, 1] }} />
          <span className="absolute inset-0 grid place-items-center font-display text-[22px] text-paper/90">{p.n}</span>
        </div>
        <p className="mt-3 truncate text-[13px] text-paper">{p.name}</p><p className="font-mono text-[11px] text-mute">{d}/{l.length}</p>
      </div>; })}</div>
  </div>;
}

/* —— streaks: consecutive days with at least one title marked —— */
const dayKey = (ts: number) => { const d = new Date(ts); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
export function streaks(log: Record<string, number>, now = Date.now()) {
  const days = new Set(Object.values(log).map(dayKey)); const D = 86400000;
  let cur = 0; let t = days.has(dayKey(now)) ? now : now - D; while (days.has(dayKey(t))) { cur++; t -= D; }
  const sorted = [...new Set(Object.values(log).map(ts => Math.floor((ts - new Date(ts).getTimezoneOffset() * 60000) / D)))].sort((a, b) => a - b);
  let best = 0, run = 0; sorted.forEach((d, i) => { run = i && d === sorted[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
  const week = Object.values(log).filter(ts => ts > now - 7 * D).length;
  return { cur, best, week, days };
}
function Streaks({ log }: { log: Record<string, number> }) {
  const { cur, best, week, days } = streaks(log); const now = Date.now();
  const last = Array.from({ length: 21 }, (_, i) => days.has(dayKey(now - (20 - i) * 86400000)));
  return <div className="glass relative overflow-hidden !rounded-[28px] p-[clamp(20px,3vw,32px)]">
    <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,#ff8a1f55,transparent)]" style={{ opacity: cur ? 1 : .25 }} />
    <p className="kicker text-silver/70">Streak</p>
    <div className="mt-4 flex items-end gap-4"><span className="font-display text-[88px] leading-[.8] text-paper"><Count to={cur} /></span><span className="mb-2 text-[15px] text-silver">day{cur === 1 ? "" : "s"} in a row {cur > 0 && "🔥"}</span></div>
    <p className="mt-3 text-[13px] text-mute">Best {best} · {week} this week</p>
    <div className="mt-6 flex gap-1" aria-label="Last three weeks">{last.map((on, i) => <motion.span key={i} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: i * .025 }}
      className={`h-7 flex-1 origin-bottom rounded-md ${on ? "bg-[linear-gradient(0deg,#ff8a1f,#ffd23d)] shadow-[0_0_14px_#ff8a1f88]" : "bg-white/[.06]"} ${i === 20 ? "ring-1 ring-white/40" : ""}`} />)}</div>
  </div>;
}

/* —— achievements —— */
function Badges({ items, watched, log, pct }: { items: Title[]; watched: string[]; log: Record<string, number>; pct: number }) {
  const w = new Set(watched); const all = (id: string) => CHAR_PATHS.find(c => c.id === id)!.ids.every(x => w.has(x));
  const ts = Object.values(log).sort(); const binge = ts.some((t, i) => i >= 2 && t - ts[i - 2] < 86400000);
  const partDone = (p: string) => { const l = items.filter(t => t.part === p); return l.length > 0 && l.every(t => w.has(t.id)); };
  const st = streaks(log); const ts48 = Object.values(log).sort(); const marathon = ts48.some((t, i) => i >= 4 && t - ts48[i - 4] < 2 * 86400000);
  const night = Object.values(log).some(t => { const h = new Date(t).getHours(); return h >= 0 && h < 4; });
  const core = items.filter(t => t.rel === "E");
  const frac = (id: string) => { const ids = CHAR_PATHS.find(c => c.id === id)!.ids; return ids.filter(x => w.has(x)).length / ids.length; };
  const partFrac = (p: string) => { const l = items.filter(t => t.part === p); return l.filter(t => w.has(t.id)).length / Math.max(1, l.length); };
  const COL = ["#2fd68b", "#c9a24a", "#3d7bff", "#ff2a3d", "#a45cff", "#ffd23d", "#e88b2e"];
  const B: { n: string; d: string; ok: boolean; g: string; p?: number }[] = [
    { n: "Opening night", d: "Watch your first title", ok: watched.length > 0, g: "▶", p: Math.min(1, watched.length) },
    { n: "Assembled", d: "Every Avengers team-up", ok: all("avengers"), g: "A", p: frac("avengers") },
    { n: "Infinity Saga", d: "Finish Part I", ok: partDone("I"), p: partFrac("I"), g: "∞" },
    { n: "Street level", d: "Finish Part II", ok: partDone("II"), p: partFrac("II"), g: "◼" },
    { n: "Multiversal", d: "Finish Part III", ok: partDone("III"), p: partFrac("III"), g: "◈" },
    { n: "Mutant", d: "Finish Part IV", ok: partDone("IV"), p: partFrac("IV"), g: "X" },
    { n: "Glorious purpose", d: "The full Loki & TVA journey", ok: all("loki"), g: "⟁", p: frac("loki") },
    { n: "On a roll", d: "A 3-day streak", ok: st.best >= 3, g: "3", p: st.best / 3 },
    { n: "Unstoppable", d: "A 7-day streak", ok: st.best >= 7, g: "7", p: st.best / 7 },
    { n: "Binge protocol", d: "Three titles inside 24 hours", ok: binge, g: "⚡" },
    { n: "Marathon", d: "Five titles inside 48 hours", ok: marathon, g: "5" },
    { n: "Night shift", d: "Mark a title after midnight", ok: night, g: "☾" },
    { n: "Halfway to Doom", d: "50% of your road", ok: pct >= 50, g: "½", p: pct / 50 },
    { n: "Core complete", d: "Every core step", ok: core.length > 0 && core.every(t => w.has(t.id)), g: "◉", p: core.filter(t => w.has(t.id)).length / Math.max(1, core.length) },
    { n: "Ready for Doomsday", d: "Finish your road", ok: items.length > 0 && items.every(t => w.has(t.id)), g: "☗", p: pct / 100 },
  ];

  const got = B.filter(b => b.ok).length;
  return <div className="relative mt-20 px-[clamp(20px,5vw,80px)]">
    <div className="flex items-end justify-between"><div><p className="kicker text-silver/70">Achievements</p><p className="mt-2 font-display text-[40px] uppercase leading-none text-paper">{got} <span className="text-mute">/ {B.length}</span></p></div>
      <p className="hidden max-w-[34ch] text-right text-[13px] text-mute sm:block">Rings show how close you are. Drag the row to see them all.</p></div>
    <div className="scroll-hide -mx-[clamp(20px,5vw,80px)] mt-8 flex snap-x gap-6 overflow-x-auto px-[clamp(20px,5vw,80px)] pb-6 pt-2">
      {[...B].sort((x, y) => +y.ok - +x.ok || (y.p ?? 0) - (x.p ?? 0)).map((b, i) => { const col = COL[B.indexOf(b) % COL.length]; const p = Math.min(1, b.ok ? 1 : b.p ?? 0); const R = 46, C = 2 * Math.PI * R;
        return <motion.div key={b.n} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(i, 8) * .05, duration: .6, ease: [.16, 1, .3, 1] }}
          className={`group relative flex w-[170px] shrink-0 snap-start flex-col items-center rounded-[26px] px-4 pb-5 pt-6 text-center ring-1 transition ${b.ok ? "bg-white/[.04] ring-white/15" : "bg-white/[.015] ring-white/5"}`}>
          <div className="relative h-[104px] w-[104px]">
            <svg viewBox="0 0 104 104" className="absolute inset-0 -rotate-90"><circle cx="52" cy="52" r={R} fill="none" stroke="#ffffff10" strokeWidth="3" />
              <motion.circle cx="52" cy="52" r={R} fill="none" stroke={col} strokeWidth="3" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - p) }} viewport={{ once: true }} transition={{ duration: 1.4, delay: .2 + i * .04 }} style={{ filter: `drop-shadow(0 0 6px ${col})` }} /></svg>
            <span className="absolute inset-[12px] grid place-items-center overflow-hidden rounded-full font-display text-[30px] transition duration-500 group-hover:scale-105"
              style={b.ok ? { background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${col} 45%, #000 120%)`, color: "#000", boxShadow: `0 0 40px ${col}88` } : { background: `${col}12`, color: `${col}66` }}>
              {b.g}{b.ok && <span className="absolute inset-0 -translate-x-full animate-[shine_3.5s_ease-in-out_infinite] bg-[linear-gradient(100deg,transparent_30%,#ffffffaa_50%,transparent_70%)]" />}</span>
          </div>
          <p className={`mt-4 text-[14px] font-semibold leading-tight ${b.ok ? "text-paper" : "text-silver/70"}`}>{b.n}</p>
          <p className="mt-1 text-[12px] leading-snug text-mute">{b.d}</p>
          {!b.ok && p > 0 && <p className="mt-2 font-mono text-[10px]" style={{ color: col }}>{Math.round(p * 100)}%</p>}
        </motion.div>; })}
    </div>
    <style>{`@keyframes shine{0%,60%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`}</style>
  </div>;
}
