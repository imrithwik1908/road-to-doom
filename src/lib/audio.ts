// Original synthesized audio (WebAudio) — no copyrighted music. Nothing plays until the user enables sound.
import { useStore } from "../store";
let ctx: AudioContext | null = null, master: GainNode, bed: GainNode, nodes: AudioNode[] = [];
let mood: "void" | "doom" | "tva" | "legacy" = "void";

function ensure() {
  if (ctx) return ctx;
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = useStore.getState().volume; master.connect(ctx.destination);
  bed = ctx.createGain(); bed.gain.value = 0; bed.connect(master); return ctx;
}
const MOODS = { void: [41.2, 61.7, 82.4], doom: [36.7, 55, 73.4, 110], tva: [65.4, 98, 130.8], legacy: [55, 82.4, 110, 164.8] };
function build() {
  if (!ctx) return; nodes.forEach(n => { try { (n as OscillatorNode).stop?.(); } catch {} n.disconnect(); }); nodes = [];
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = mood === "tva" ? 900 : 320; lp.Q.value = 6; lp.connect(bed); nodes.push(lp);
  const lfo = ctx.createOscillator(); lfo.frequency.value = .05; const lg = ctx.createGain(); lg.gain.value = 120; lfo.connect(lg).connect(lp.frequency); lfo.start(); nodes.push(lfo, lg);
  MOODS[mood].forEach((f, i) => { const o = ctx!.createOscillator(); o.type = i % 2 ? "sawtooth" : "triangle"; o.frequency.value = f; o.detune.value = (i - 1.5) * 7;
    const g = ctx!.createGain(); g.gain.value = .12 / (i + 1); o.connect(g).connect(lp); o.start(); nodes.push(o, g); });
  // wind noise
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true; const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = mood === "doom" ? 400 : 900; bp.Q.value = .7;
  const ng = ctx.createGain(); ng.gain.value = .05; ns.connect(bp).connect(ng).connect(bed); ns.start(); nodes.push(ns, bp, ng);
}
export const Audio = {
  enable() { ensure(); ctx!.resume(); build(); bed.gain.cancelScheduledValues(ctx!.currentTime); bed.gain.linearRampToValueAtTime(1, ctx!.currentTime + 2.5); },
  disable() { if (!ctx) return; bed.gain.linearRampToValueAtTime(0, ctx.currentTime + .8); },
  volume(v: number) { if (ctx) master.gain.linearRampToValueAtTime(v, ctx.currentTime + .1); },
  mood(m: typeof mood) { if (m === mood) return; mood = m; if (ctx && useStore.getState().audio) { bed.gain.linearRampToValueAtTime(0, ctx.currentTime + .6); setTimeout(() => { build(); bed.gain.linearRampToValueAtTime(1, ctx!.currentTime + 2); }, 650); } },
  /** short UI tick / whoosh */
  ui(kind: "tick" | "whoosh" | "confirm" = "tick") {
    if (!ctx || !useStore.getState().audio) return; const t = ctx.currentTime; const o = ctx.createOscillator(), g = ctx.createGain();
    if (kind === "tick") { o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(600, t + .05); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); }
    else if (kind === "confirm") { o.type = "triangle"; o.frequency.setValueAtTime(440, t); o.frequency.setValueAtTime(660, t + .08); g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); }
    else { o.type = "sawtooth"; o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(30, t + .6); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .7); }
    o.connect(g).connect(master); o.start(t); o.stop(t + .8);
  },
};

/* ——— The Doomsday clock: an original synthesized tick–tock, locked to the real second boundary. ———
   A soft, muffled tick on even seconds and a slightly lower tock on odd ones. Level follows `clockLevel` (louder in the hero, a whisper elsewhere). */
let clockTimer = 0, clockGain: GainNode | null = null, clockLevel = 1;
function strike(t: number, tock: boolean) {
  if (!ctx || !clockGain) return;
  // a soft, muffled wooden click: a tiny filtered noise burst plus a short low "knock", rounded off by a lowpass
  const len = Math.floor(ctx.sampleRate * .025); const b = ctx.createBuffer(1, len, ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const n = ctx.createBufferSource(); n.buffer = b;
  const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = tock ? 900 : 1300; bp.Q.value = 2.2;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(tock ? .5 : .42, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
  n.connect(bp).connect(lp).connect(g).connect(clockGain); n.start(t);
  const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(tock ? 330 : 440, t); o.frequency.exponentialRampToValueAtTime(tock ? 220 : 300, t + .06);
  og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.16, t + .003); og.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(og).connect(clockGain); o.start(t); o.stop(t + .1);
}
export const Clock = {
  start() {
    ensure(); ctx!.resume(); if (clockTimer) return;
    clockGain = ctx!.createGain(); clockGain.gain.value = 0; clockGain.connect(master);
    clockGain.gain.linearRampToValueAtTime(.35 * clockLevel, ctx!.currentTime + 1.2);
    const schedule = () => { // schedule the next strike exactly on the wall-clock second
      const now = Date.now(), ms = 1000 - (now % 1000); const sec = Math.floor((now + ms) / 1000);
      strike(ctx!.currentTime + ms / 1000, sec % 2 === 1);
      clockTimer = window.setTimeout(schedule, ms + 5);
    };
    schedule();
  },
  stop() { clearTimeout(clockTimer); clockTimer = 0; if (clockGain && ctx) { clockGain.gain.linearRampToValueAtTime(0, ctx.currentTime + .3); } },
  level(v: number) { clockLevel = v; if (clockGain && ctx) clockGain.gain.setTargetAtTime(.35 * v, ctx.currentTime, .4); },
  running: () => !!clockTimer,
};
