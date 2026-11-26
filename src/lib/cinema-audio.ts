/* The intro's sound: recorded files on four channels (music, dialogue, ambience, sfx) through a gentle
   compressor and a limiter. Everything is scheduled on the AudioContext clock, and the picture reads its
   time from that same clock, so dropped frames never pull sound and picture apart.
   Files come from public/audio/ (see IntroCues); a missing file is skipped. Only the two effects
   (reality fracture, Doom impact) have a small synthesized stand-in until a recording is supplied. */
import type { IntroCues } from "../data/intro-cues";

type Key = keyof IntroCues["files"];
export type Status = Record<Key, "loaded" | "missing" | "error">;

export class CinemaAudio {
  ctx: AudioContext; master: GainNode; bus: Record<"music" | "dialogue" | "ambience" | "sfx", GainNode>; an: AnalyserNode;
  buffers: Partial<Record<Key, AudioBuffer>> = {}; status = {} as Status; private t0 = 0; private nodes: AudioScheduledSourceNode[] = []; private ab: Uint8Array<ArrayBuffer>;
  constructor(volume = 1) {
    const AC = window.AudioContext || (window as any).webkitAudioContext; this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = volume;
    const comp = this.ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    const lim = this.ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .1;
    this.an = this.ctx.createAnalyser(); this.an.fftSize = 1024; this.ab = new Uint8Array(this.an.fftSize);
    this.master.connect(comp).connect(lim).connect(this.an).connect(this.ctx.destination);
    const mk = () => { const g = this.ctx.createGain(); g.connect(this.master); return g; };
    this.bus = { music: mk(), dialogue: mk(), ambience: mk(), sfx: mk() };
  }
  /** fetch + decode every file named in the cues (in parallel); resolves with each file's status */
  async load(c: IntroCues) {
    await Promise.all((Object.keys(c.files) as Key[]).map(async k => {
      try { const r = await fetch(c.files[k].startsWith("http") || c.files[k].startsWith("/") ? c.files[k] : import.meta.env.BASE_URL + c.files[k]); const type = r.headers.get("content-type") ?? "";
        if (!r.ok || !(type.startsWith("audio") || type.includes("octet") || type.includes("mpeg"))) { this.status[k] = "missing"; return; }
        this.buffers[k] = await this.ctx.decodeAudioData(await r.arrayBuffer()); this.status[k] = "loaded"; } catch { this.status[k] = "error"; } }));
    return this.status;
  }
  has = (k: Key) => !!this.buffers[k];
  /** seconds since the intro's 0, read from the audio clock */
  /** seconds since the intro's 0 as you HEAR it: the audio clock minus the output latency (Bluetooth headphones can add 150–250 ms) */
  time = () => this.ctx.currentTime - this.t0 - ((this.ctx as any).outputLatency || 0) - (this.ctx.baseLatency || 0);
  async resume() { try { await this.ctx.resume(); } catch { /* ignore */ } return this.ctx.state === "running"; }

  /** schedule everything up to the fracture; `from` lets dev mode start mid-way. DOOM is fired separately (doom()). */
  start(c: IntroCues, from = 0) {
    this.stopAll(); this.cues = c; const now = this.ctx.currentTime + .08; this.t0 = now - from; const T = (s: number) => Math.max(now, this.t0 + s);
    const g = c.gains; Object.values(this.bus).forEach(b => { b.gain.cancelScheduledValues(0); b.gain.setValueAtTime(0, now); });
    // music: the overture rises out of silence and is cut dead at the fracture
    const mb = this.bus.music.gain; mb.linearRampToValueAtTime(g.music, now + .35);
    this.play("overture", 0, this.bus.music, c.musicOffset, from);
    if (from < c.fracture) { mb.setValueAtTime(g.music, Math.max(now + .36, T(c.fracture) - .03)); mb.linearRampToValueAtTime(0, Math.max(now + .4, T(c.fracture) + .02)); }
    // ambience under the suspense, dipped beneath the dialogue
    const ab = this.bus.ambience.gain; if (this.play("ambience", c.fracture, this.bus.ambience, 0, from)) { ab.setValueAtTime(0, T(c.fracture)); ab.linearRampToValueAtTime(g.ambience, T(c.fracture) + .6);
      ab.setValueAtTime(g.ambience, T(c.voiceAt) - .2); ab.linearRampToValueAtTime(g.ambience * Math.pow(10, c.duckDb / 20), T(c.voiceAt)); }
    this.bus.dialogue.gain.setValueAtTime(g.dialogue, now); this.bus.sfx.gain.setValueAtTime(g.sfx, now);
    this.play("voice", c.voiceAt, this.bus.dialogue, 0, from);
    if (from <= c.fracture + .1) { if (!this.play("fracture", c.fracture, this.bus.sfx, 0, from)) this.synthFracture(T(c.fracture)); }
  }
  /** DOOM: the impact and the dark cue, right now (called by the picture the instant "Doom" is heard) */
  doom() { const c = this.cues!, t = this.ctx.currentTime, g = c.gains;
    if (this.buffers.impact) { const s = this.ctx.createBufferSource(); s.buffer = this.buffers.impact; s.connect(this.bus.sfx); s.start(t); this.nodes.push(s); } else this.synthImpact(t);
    const mb = this.bus.music.gain; mb.cancelScheduledValues(t); mb.setValueAtTime(0, t); mb.linearRampToValueAtTime(g.music, t + .04);
    if (this.buffers.doomMusic) { const s = this.ctx.createBufferSource(); s.buffer = this.buffers.doomMusic; s.connect(this.bus.music); s.start(t); this.nodes.push(s); }
    const ab = this.bus.ambience.gain; ab.cancelScheduledValues(t); ab.setValueAtTime(ab.value, t); ab.linearRampToValueAtTime(0, t + 1.5); }
  /** the music settles under the countdown, then breathes out */
  settle(seconds: number) { const t = this.ctx.currentTime, mb = this.bus.music.gain; mb.cancelScheduledValues(t); mb.setValueAtTime(mb.value, t); mb.linearRampToValueAtTime(this.cues!.gains.music * .5, t + .8); mb.linearRampToValueAtTime(0, t + seconds); }
  private cues: IntroCues | null = null;
  private play(k: Key, at: number, bus: GainNode, offset: number, from: number) { const b = this.buffers[k]; if (!b) return null; const now = this.ctx.currentTime + .08;
    const late = Math.max(0, from - at); if (offset + late >= b.duration) return null; const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(bus);
    s.start(Math.max(now, this.t0 + at), offset + late); this.nodes.push(s); return s; }
  /** RMS loudness 0–1, for audio-reactive light */
  level() { this.an.getByteTimeDomainData(this.ab); let s = 0; for (let i = 0; i < this.ab.length; i++) { const v = (this.ab[i] - 128) / 128; s += v * v; } return Math.min(1, Math.sqrt(s / this.ab.length) * 3); }
  setVolume(v: number) { this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  stopAll() { this.nodes.forEach(n => { try { n.stop(); } catch { /* done */ } }); this.nodes = []; }
  fadeOut(s = 1.5) { const t = this.ctx.currentTime; this.master.gain.cancelScheduledValues(t); this.master.gain.setValueAtTime(this.master.gain.value, t); this.master.gain.linearRampToValueAtTime(0, t + s);
    setTimeout(() => { this.stopAll(); this.ctx.close().catch(() => undefined); }, s * 1000 + 150); }

  private noise(sec: number, shape: (x: number) => number) { const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * sec), this.ctx.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * shape(i / d.length); const s = this.ctx.createBufferSource(); s.buffer = b; this.nodes.push(s); return s; }
  private synthFracture(t: number) { const n = this.noise(1.1, x => Math.pow(1 - x, 2)); const hp = this.ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700; const g = this.ctx.createGain(); g.gain.value = .5; n.connect(hp).connect(g).connect(this.bus.sfx); n.start(t);
    const o = this.ctx.createOscillator(), og = this.ctx.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + .8); og.gain.setValueAtTime(.7, t); og.gain.exponentialRampToValueAtTime(.001, t + 1.2); o.connect(og).connect(this.bus.sfx); o.start(t); o.stop(t + 1.3); this.nodes.push(o); }
  private synthImpact(t: number) { const o = this.ctx.createOscillator(), og = this.ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(26, t + 1.6); og.gain.setValueAtTime(1, t); og.gain.exponentialRampToValueAtTime(.001, t + 3); o.connect(og).connect(this.bus.sfx); o.start(t); o.stop(t + 3.1); this.nodes.push(o);
    const n = this.noise(1.6, x => Math.pow(1 - x, 4)); const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(150, t + 1.2); const g = this.ctx.createGain(); g.gain.value = .6; n.connect(lp).connect(g).connect(this.bus.sfx); n.start(t); }
}

/** Dev helper: strongest percussive onsets in a recording (a simple energy-flux detector), as candidate landing times. */
export function detectHits(buf: AudioBuffer, from: number, to: number, count: number, minGap = .9) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr * .02); const env: number[] = [];
  for (let i = Math.floor(from * sr); i < Math.min(d.length, to * sr); i += hop) { let s = 0; for (let k = 0; k < hop; k++) s += (d[i + k] ?? 0) ** 2; env.push(Math.sqrt(s / hop)); }
  const flux = env.map((v, i) => Math.max(0, v - (env[i - 1] ?? v)));
  const order = flux.map((v, i) => [v, i] as const).sort((a, b) => b[0] - a[0]); const picks: number[] = [];
  for (const [, i] of order) { const t = from + i * .02; if (picks.every(p => Math.abs(p - t) >= minGap)) picks.push(t); if (picks.length >= count) break; }
  return picks.sort((a, b) => a - b).map(t => +t.toFixed(2));
}
