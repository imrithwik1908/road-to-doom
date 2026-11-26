import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useStore } from "../store";
import { inPath, remaining, runtime, TITLE, img } from "../lib/catalog";
import { ROAD_ORDER as NARR, PATHS } from "../data/productions";
import { plan, toICS, fmtH, isoDay, localDate } from "../lib/logic";
import { RELEASE } from "./Countdown";

const DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function buildPlan(pathId: number, s: { watched: string[]; eps: Record<string, number[]>; planner: { hours: number; days: number[]; rewatch: boolean; buffer: number } }, start: Date) {
  const w = new Set(s.planner.rewatch ? [] : s.watched); const eps = s.planner.rewatch ? {} : s.eps;
  const items = inPath(pathId).sort((a, b) => NARR.indexOf(a.id) - NARR.indexOf(b.id));
  return plan({ items: items.map(t => ({ id: t.id, t: t.t, min: remaining(t, w, eps) })), totalMin: items.reduce((a, t) => a + runtime(t), 0),
    hoursPerDay: s.planner.hours, days: s.planner.days, start, release: RELEASE, buffer: s.planner.buffer });
}
export function download(name: string, text: string, type: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

export function Planner() {
  const s = useStore(); const { planner, path, set } = s; const [start, setStart] = useState(isoDay(new Date())); const [msg, setMsg] = useState(""); const [all, setAll] = useState(false);
  const st = localDate(start);
  const r = useMemo(() => buildPlan(path, s, st), [path, s.watched, s.eps, planner, start]); // eslint-disable-line
  const compare = useMemo(() => PATHS.map(p => ({ p, r: buildPlan(p.id, s, st) })), [s.watched, s.eps, planner, start]); // eslint-disable-line
  const shorter = !r.ok ? compare.filter(c => c.p.id < path && c.r.ok).pop() : null;
  const upd = (p: Partial<typeof planner>) => set({ planner: { ...planner, ...p } });
  const fmtD = (d: Date) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const verdict = !planner.days.length || !planner.hours ? { ok: false, h: "Choose your time", s: "Pick at least one viewing day and some hours." }
    : r.remainMin === 0 ? { ok: true, h: "You are ready.", s: "Every title on this road is complete. See you on the 18th." }
    : r.ok ? { ok: true, h: "You will make it.", s: `Finish ${fmtD(r.finish!)} — ${r.slack} day${r.slack === 1 ? "" : "s"} of slack before your buffer.` }
    : { ok: false, h: "Not at this pace.", s: `You'd need ${fmtH(r.needPerDay)} per viewing day.` };

  const ctl = "rounded-full bg-white/[.05] px-4 py-2.5 text-[14px] ring-1 ring-white/10 outline-none focus:ring-emerald/60";
  const sched = all ? r.sched : r.sched.slice(0, 10);
  return (
    <div data-testid="planner">
      {/* verdict */}
      <div aria-live="polite" className="rounded-3xl bg-white/[.03] p-[clamp(20px,3vw,36px)] ring-1 ring-white/10">
        <motion.h3 key={verdict.h} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`font-display text-[clamp(40px,5.5vw,80px)] uppercase leading-[.92] ${verdict.ok ? "text-emerald" : "text-[#ff7a5c]"}`} data-testid="verdict">{verdict.h}</motion.h3>
        <p className="mt-3 max-w-[60ch] text-[17px] text-silver">{verdict.s} {shorter && <>Try <button className="text-paper underline decoration-emerald underline-offset-4" onClick={() => set({ path: shorter.p.id })}>{shorter.p.name}</button>; it fits.</>}</p>
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
          {([["Left to watch", fmtH(r.remainMin)], ["Per viewing day", isFinite(r.needPerDay) ? fmtH(r.needPerDay) : "—"], ["Viewing days left", r.viewingDaysAvail], ["Estimated finish", r.finish ? fmtD(r.finish) : "—"]] as const)
            .map(([a, b], k) => <motion.div key={a} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * .06 }}>
              <dt className="font-mono text-[10px] uppercase tracking-[.25em] text-mute">{a}</dt><dd className="mt-1.5 text-[clamp(24px,2.6vw,34px)] font-light text-paper">{b}</dd></motion.div>)}
        </dl>
      </div>

      {/* settings */}
      <form className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-5 rounded-3xl bg-white/[.03] p-[clamp(20px,3vw,32px)] ring-1 ring-white/10" onSubmit={e => e.preventDefault()} aria-label="Planner settings">
        <label className="block min-w-[220px] flex-1"><span className="font-mono text-[10px] uppercase tracking-[.25em] text-mute">Hours per viewing day · <b className="text-paper">{planner.hours}h</b></span>
          <input type="range" min={.5} max={10} step={.5} value={planner.hours} onChange={e => upd({ hours: +e.target.value })} className="mt-3 w-full accent-emerald" aria-label="Hours per day" /></label>
        <fieldset><legend className="font-mono text-[10px] uppercase tracking-[.25em] text-mute">Viewing days</legend>
          <div className="mt-2 flex gap-1.5">{DAYN.map((d, i) => { const on = planner.days.includes(i);
            return <button type="button" key={d} aria-pressed={on} aria-label={d} onClick={() => upd({ days: on ? planner.days.filter(x => x !== i) : [...planner.days, i] })}
              className={`h-10 w-10 rounded-full text-[13px] transition ${on ? "bg-emerald font-semibold text-black" : "bg-white/[.05] text-mute ring-1 ring-white/10 hover:text-paper"}`}>{d[0]}</button>; })}</div></fieldset>
        <label className="block"><span className="font-mono text-[10px] uppercase tracking-[.25em] text-mute">Start</span><input type="date" value={start} onChange={e => setStart(e.target.value || isoDay(new Date()))} className={`mt-2 block ${ctl}`} /></label>
        <label className="block"><span className="font-mono text-[10px] uppercase tracking-[.25em] text-mute">Buffer days</span><input type="number" min={0} max={30} value={planner.buffer} onChange={e => upd({ buffer: +e.target.value || 0 })} className={`mt-2 block w-24 ${ctl}`} /></label>
        <label className="flex items-center gap-2.5 pb-2.5 text-[14px] text-silver"><input type="checkbox" checked={planner.rewatch} onChange={e => upd({ rewatch: e.target.checked })} className="h-4 w-4 accent-emerald" /> Include rewatches</label>
      </form>

      {/* schedule */}
      <div className="mt-12 flex items-baseline justify-between"><h4 className="font-mono text-[10px] uppercase tracking-[.3em] text-mute">Your schedule</h4><span className="font-mono text-[11px] text-mute">{r.sched.length} viewing days</span></div>
      <ol className="mt-4 space-y-2" data-testid="schedule">
        {sched.map((d, i) => (
          <motion.li key={d.date} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(i, 10) * .03 }}
            className="flex items-center gap-5 rounded-2xl bg-white/[.025] px-4 py-3 ring-1 ring-white/5">
            <time className="w-24 shrink-0 text-[14px] text-emerald">{fmtD(localDate(d.date))}</time>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">{d.entries.map(e => <button key={e.id + e.min} onClick={() => set({ open: e.id })} className="flex min-w-0 items-center gap-3 text-left">
              <span className="h-12 w-8 shrink-0 overflow-hidden rounded">{TITLE[e.id].poster && <img src={img(TITLE[e.id].poster, "w185")!} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
              <span className="min-w-0"><span className="block truncate text-[14px] text-paper">{e.t}</span><span className="font-mono text-[11px] text-mute">{fmtH(e.min)}{e.part ? " · continue" : ""}</span></span></button>)}</div>
          </motion.li>))}
        {!r.sched.length && <li className="py-6 text-[16px] text-mute">Nothing left to schedule.</li>}
      </ol>
      {r.sched.length > 10 && <button onClick={() => setAll(!all)} className="mt-4 rounded-full px-5 py-2.5 text-[13px] text-silver ring-1 ring-white/15 hover:text-paper">{all ? "Show less" : `Show all ${r.sched.length} days`}</button>}

      <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/5 pt-6">
        <button type="button" className="rounded-full bg-white/[.05] px-4 py-2.5 text-[13px] ring-1 ring-white/10 hover:bg-white/10" onClick={() => r.sched.length ? download("road-to-doom.ics", toICS(r.sched), "text/calendar") : setMsg("Nothing to schedule.")}>Export .ics</button>
        <button type="button" className="rounded-full bg-white/[.05] px-4 py-2.5 text-[13px] ring-1 ring-white/10 hover:bg-white/10" onClick={() => download("road-to-doom-progress.json", JSON.stringify({ app: "road-to-doom", v: 3, watched: s.watched, eps: s.eps, log: s.log, planner, path }, null, 2), "application/json")}>Export progress</button>
        <label className="cursor-pointer rounded-full bg-white/[.05] px-4 py-2.5 text-[13px] ring-1 ring-white/10 hover:bg-white/10">Import<input type="file" accept="application/json" className="hidden" data-testid="import" onChange={async e => {
          try { const j = JSON.parse(await e.target.files![0].text()); if (j.app !== "road-to-doom" || !Array.isArray(j.watched)) throw 0;
            set({ watched: j.watched.filter((id: string) => TITLE[id]), eps: j.eps ?? {}, log: j.log ?? {}, ...(j.planner ? { planner: j.planner } : {}) }); setMsg(`Imported ${j.watched.length} titles.`); }
          catch { setMsg("That file isn't a Road to Doom export."); } e.target.value = ""; }} /></label>
        <button type="button" className="ml-auto px-3 py-2.5 text-[13px] text-mute hover:text-white" onClick={() => confirm("Clear all progress on this device?") && set({ watched: [], eps: {}, log: {} })}>Reset progress</button>
        {msg && <p role="status" className="w-full font-mono text-[12px] text-emerald">{msg}</p>}
      </div>
    </div>
  );
}
