import { useEffect, useRef, useState } from "react";
import { Intro } from "./Intro";
import { DEFAULT_CUES, FONTS, clearSavedCues, loadCues, saveCues, expectedDoom, after, type IntroCues } from "../data/intro-cues";
import { detectHits, type CinemaAudio } from "../lib/cinema-audio";

/** Dev mode for the opening — open the site with ?intro=dev. Preview from any point, retime every cue,
    balance the channels, auto-detect percussion hits in the music, and copy the result as cues.json. */
export function IntroDev() {
  const [cues, setCues] = useState<IntroCues | null>(null); const [run, setRun] = useState(0); const [from, setFrom] = useState(0);
  const [now, setNow] = useState(0); const [msg, setMsg] = useState(""); const audio = useRef<CinemaAudio | null>(null); const [status, setStatus] = useState<Record<string, string>>({}); const [voice, setVoice] = useState<"file" | "youtube" | "none">("none");
  useEffect(() => { loadCues().then(setCues); }, []);
  useEffect(() => { const i = setInterval(() => { const a = audio.current; if (a) { setNow(a.time()); setStatus({ ...a.status }); } }, 100); return () => clearInterval(i); }, []);
  if (!cues) return null;
  const doom = expectedDoom(cues, voice); const tl = { doom, ...after(cues, doom) };
  const up = (p: Partial<IntroCues>) => { const c = { ...cues, ...p }; setCues(c); saveCues(c); };
  const play = (t: number) => { setFrom(Math.max(0, t)); setRun(r => r + 1); };
  const num = (label: string, v: number, on: (n: number) => void, step = .05) => <label className="flex items-center justify-between gap-2"><span className="text-white/60">{label}</span>
    <input type="number" step={step} value={v} onChange={e => on(+e.target.value)} className="w-20 rounded bg-white/10 px-2 py-1 text-right" /></label>;
  const detect = () => { const b = audio.current?.buffers.overture; if (!b) { setMsg("No overture loaded."); return; }
    const hits = detectHits(b, cues.musicOffset + .5, cues.musicOffset + cues.fracture - .3, 7).map(h => +(h - cues.musicOffset).toFixed(2));
    if (hits.length === 7) { up({ letters: hits }); setMsg(`Letters set to detected hits: ${hits.join(", ")}`); } else setMsg("Not enough distinct hits found."); };
  return <>
    <Intro key={run} onDone={() => undefined} dev={{ cues, from, onAudio: a => { audio.current = a; }, onVoice: setVoice }} />
    <aside className="fixed right-3 top-3 z-[400] max-h-[94vh] w-[320px] overflow-y-auto rounded-2xl bg-black/85 p-4 font-mono text-[11px] text-paper ring-1 ring-white/15 backdrop-blur-xl">
      <p className="text-[12px] font-semibold text-emerald">Intro dev mode</p>
      <p className="mt-1 text-white/50">t = {now.toFixed(2)} s · DOOM ≈{tl.doom.toFixed(2)} · end ≈{tl.end.toFixed(2)} · voice: <span className="text-emerald">{voice}</span></p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button onClick={() => play(0)} className="rounded bg-emerald px-2.5 py-1.5 text-black">▶ From start</button>
        <button onClick={() => play(cues.letters[5] - .5)} className="rounded bg-white/10 px-2.5 py-1.5">From R</button>
        <button onClick={() => play(cues.fracture - 1)} className="rounded bg-white/10 px-2.5 py-1.5">From fracture</button>
        <button onClick={() => play(tl.doom - 1.5)} className="rounded bg-white/10 px-2.5 py-1.5">From DOOM</button>
      </div>
      <p className="mt-4 text-white/40">FILES (public/audio/)</p>
      <ul className="mt-1 space-y-0.5">{Object.entries(cues.files).map(([k, f]) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{f.split("/").pop()}</span>
        <span className={status[k] === "loaded" ? "text-emerald" : "text-[#ff7a5c]"}>{status[k] ?? "…"}</span></li>)}</ul>
      <p className="mt-4 text-white/40">CUES (seconds)</p>
      <div className="mt-1 space-y-1">
        {num("music offset", cues.musicOffset, n => up({ musicOffset: n }))}
        {num("tempo (BPM)", cues.bpm, n => up({ bpm: n }), 1)}
        {num("a downbeat at", cues.beatZero, n => up({ beatZero: n }))}
        {cues.letters.map((v, i) => num(`letter ${"AVENGER"[i]}`, v, n => { const l = [...cues.letters]; l[i] = n; up({ letters: l }); }))}
        {num("fracture (music cut)", cues.fracture, n => up({ fracture: n }))}
        {num("voice starts", cues.voiceAt, n => up({ voiceAt: n }))}
        {num("'Doom' within clip", cues.doomWord, n => up({ doomWord: n }))}
        {num("suspense (no voice)", cues.suspense, n => up({ suspense: n }))}
        {num("YouTube: start (s in video)", cues.yt.start, n => up({ yt: { ...cues.yt, start: n } }))}
        {num("YouTube: 'Doom' (s in video)", cues.yt.doom, n => up({ yt: { ...cues.yt, doom: n } }))}
        {num("YouTube: stop (s in video)", cues.yt.stop, n => up({ yt: { ...cues.yt, stop: n } }))}
        {num("DOOMSDAY hold", cues.doomsdayHold, n => up({ doomsdayHold: n }))}
        {num("clock hold", cues.clockHold, n => up({ clockHold: n }))}
      </div>
      <button onClick={detect} className="mt-2 w-full rounded bg-white/10 px-2 py-1.5">Detect hits in the overture → letters</button>
      <p className="mt-4 text-white/40">MIX</p>
      {(Object.keys(cues.gains) as (keyof IntroCues["gains"])[]).map(k => <label key={k} className="mt-1 flex items-center gap-2"><span className="w-16 text-white/60">{k}</span>
        <input type="range" min={0} max={1.2} step={.01} value={cues.gains[k]} onChange={e => up({ gains: { ...cues.gains, [k]: +e.target.value } })} className="flex-1 accent-emerald" /><span className="w-8 text-right">{cues.gains[k].toFixed(2)}</span></label>)}
      <div className="mt-1">{num("duck under voice (dB)", cues.duckDb, n => up({ duckDb: n }), 1)}</div>
      <p className="mt-4 text-white/40">TITLE FONT</p>
      <select value={cues.font} onChange={e => up({ font: e.target.value as IntroCues["font"] })} className="mt-1 w-full rounded bg-white/10 px-2 py-1.5">{Object.entries(FONTS).map(([k, f]) => <option key={k} value={k} className="bg-black">{f.label}</option>)}</select>
      <div className="mt-4 flex flex-wrap gap-1.5">
        <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(cues, null, 2)); setMsg("Copied. Paste into public/audio/cues.json."); }} className="rounded bg-white/10 px-2.5 py-1.5">Copy cues</button>
        <button onClick={() => { clearSavedCues(); setCues({ ...DEFAULT_CUES }); setMsg("Reset to defaults."); }} className="rounded bg-white/10 px-2.5 py-1.5">Reset</button>
        <a href={import.meta.env.BASE_URL} className="rounded bg-white/10 px-2.5 py-1.5">Exit</a>
      </div>
      {msg && <p className="mt-2 text-emerald">{msg}</p>}
      <p className="mt-3 text-white/40">Edits save in this browser and apply on the next run. Changes to cues restart nothing; press a play button.</p>
    </aside>
  </>;
}
