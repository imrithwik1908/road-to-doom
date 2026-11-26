/* Every timing in the opening, in seconds on the intro's own clock (0 = the moment Enter is pressed).
   Tune these in dev mode (open the site with ?intro=dev), then press "Copy cues" and paste the JSON
   into public/audio/cues.json to make it permanent. Precedence: dev-mode edits saved in this browser >
   public/audio/cues.json > the defaults below.

   Doom's line. The verified, official recording is the close of Marvel Entertainment's
   "Countdown to Avengers: Doomsday | Every Moment on Disney+" (youtube.com/watch?v=Kl7nG1nD0mk):
   "Now you must answer to me. For I am Doom." (≈0:50–0:57). It is played through YouTube's official
   embedded player, shown on screen, as YouTube permits. A local public/audio/doom-voice.mp3 takes
   priority if you supply one you are authorised to use. ("Hell answers to me" does not appear in
   Marvel's own captions for the D23 Special Look; it appears to be a misreport.) */
export interface IntroCues {
  files: { overture: string; doomMusic: string; voice: string; impact: string; ambience: string; fracture: string };
  /** seconds into the overture recording at which the intro starts */
  musicOffset: number;
  /** the overture's beat grid on the intro clock: tempo and the time of one downbeat (flips lock to it) */
  bpm: number; beatZero: number;
  /** landing time of A, V, E, N, G, E, R */
  letters: number[];
  /** the reality fracture: the music is cut here */
  fracture: number;
  /** when Doom's line starts */
  voiceAt: number;
  /** a local dialogue file: seconds into it where "Doom" is spoken */
  doomWord: number;
  /** the official embed: video id, where to start, where "Doom" is spoken, where to stop (seconds in the video) */
  yt: { id: string; start: number; doom: number; stop: number };
  /** with no dialogue at all: how long the suspense holds after the fracture */
  suspense: number;
  /** after the hit: AVENGERS → DOOMSDAY, then the countdown */
  doomsdayHold: number;
  clockHold: number;
  handMs: number;
  gains: { music: number; dialogue: number; ambience: number; sfx: number };
  duckDb: number;
  font: "archivo" | "oswald" | "bigshoulders" | "anton";
}

export const DEFAULT_CUES: IntroCues = {
  files: { overture: "audio/avengers-overture.mp3", doomMusic: "audio/doom-music.mp3", voice: "audio/doom-voice.mp3", impact: "audio/doom-impact.mp3", ambience: "audio/latveria-ambience.mp3", fracture: "audio/reality-fracture.mp3" },
  // Tuned to "The Rise of Heroes" (Shane Ivers, 80 BPM): the intro starts at 1:50.40; A–E land on the six bar and
  // half-bar hits from 1:51.06; R lands on the full-orchestra entrance at 2:00.06; the music is cut on the hit at
  // 2:02.26. Measured with an onset detector, not by ear.
  musicOffset: 110.4,
  bpm: 80, beatZero: .66,
  letters: [.66, 2.12, 3.66, 5.12, 6.66, 8.14, 9.66],
  fracture: 11.86,
  voiceAt: 12.3,
  doomWord: 2.6,
  yt: { id: "Kl7nG1nD0mk", start: 50.6, doom: 56.6, stop: 57.5 },
  suspense: 1.5,
  doomsdayHold: 1.4,
  clockHold: .8,
  handMs: 1050,
  gains: { music: .9, dialogue: 1, ambience: .55, sfx: .85 },
  duckDb: -9,
  font: "archivo",
};

export const FONTS: Record<IntroCues["font"], { css: string; weight: number; stretch?: string; label: string }> = {
  archivo: { css: "'Archivo', sans-serif", weight: 900, stretch: "125%", label: "Archivo Expanded Black" },
  oswald: { css: "Oswald, sans-serif", weight: 600, label: "Oswald SemiBold" },
  bigshoulders: { css: "'Big Shoulders Display', sans-serif", weight: 900, label: "Big Shoulders Display Black" },
  anton: { css: "Anton, sans-serif", weight: 400, label: "Anton" },
};

const KEY = "rtd-intro-cues-v2";
export async function loadCues(): Promise<IntroCues> {
  let c: IntroCues = structuredClone(DEFAULT_CUES);
  try { const r = await fetch("audio/cues.json", { cache: "no-store" }); if (r.ok && (r.headers.get("content-type") ?? "").includes("json")) c = merge(c, await r.json()); } catch { /* none */ }
  try { const s = localStorage.getItem(KEY); if (s) c = merge(c, JSON.parse(s)); } catch { /* none */ }
  return c;
}
export const saveCues = (c: IntroCues) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ } };
export const clearSavedCues = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
const merge = (a: IntroCues, b: Partial<IntroCues>): IntroCues => ({ ...a, ...b, files: { ...a.files, ...(b.files ?? {}) }, gains: { ...a.gains, ...(b.gains ?? {}) }, yt: { ...a.yt, ...(b.yt ?? {}) } });

/** Expected DOOM time (the live intro measures the real one from the dialogue's own clock). */
export const expectedDoom = (c: IntroCues, voice: "file" | "youtube" | "none") =>
  voice === "file" ? c.voiceAt + c.doomWord : voice === "youtube" ? c.voiceAt + (c.yt.doom - c.yt.start) + .25 : c.fracture + c.suspense;
/** Everything after DOOM, relative to it. */
export const after = (c: IntroCues, doom: number) => { const flip = doom + .55, clock = flip + c.doomsdayHold, handoff = clock + c.clockHold, end = handoff + c.handMs / 1000 + .15; return { flip, clock, handoff, end }; };
