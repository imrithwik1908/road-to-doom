import { useEffect, useMemo, useRef, useState } from "react";
import { useStore, reducedMotion } from "../store";
import { TITLE, DOOMSDAY, img } from "../lib/catalog";
import { Clock } from "../lib/audio";
import { CinemaAudio } from "../lib/cinema-audio";
import { cuePlayer, PLAYING } from "../lib/yt";
import { DEFAULT_CUES, FONTS, loadCues, after, type IntroCues } from "../data/intro-cues";
import { Countdown } from "./Countdown";

/* The opening — one continuous shot, cut to the music.
   The camera flies through a storm of comic-book pages that flip as they rush past, faster with every letter.
   Each letter of AVENGERS is introduced with a one-frame match cut to its own films, then lands with its own
   move — A pulls out of its own image, V whip-pans in, E drops, N turns like a page, G spirals out of a close-up,
   E slices in, and R rises from the depths on the orchestra's biggest entrance and holds for a moment of
   Iron Man gold. Then the music is cut dead: the storm freezes, static and green lightning tear the title, and
   Doom's broadcast hijacks the screen. As he speaks, the title is corrupted letter by letter; on the word
   "Doom" the impact hits, the S slams in, everything turns emerald and AVENGERS flips, letter by letter,
   into DOOMSDAY — and the live countdown takes over. Picture time is read from the audio clock. */
const ids = (...x: string[]) => x;
export const THEMES = [
  { c: "A", d: "D", cap: "Assemble", ids: ids("avengers", "age-of-ultron", "infinity-war", "endgame", "civil-war") },
  { c: "V", d: "O", cap: "Villains & variants", ids: ids("loki-s1", "loki-s2", "quantumania", "mom", "thor", "black-panther") },
  { c: "E", d: "O", cap: "Earth's mightiest", ids: ids("cap-first-avenger", "thor", "doctor-strange", "captain-marvel", "shang-chi", "winter-soldier") },
  { c: "N", d: "M", cap: "New Avengers", ids: ids("black-widow", "fws", "hawkeye", "thunderbolts", "bnw") },
  { c: "G", d: "S", cap: "Guardians & the cosmos", ids: ids("gotg", "gotg2", "gotg3", "the-marvels", "eternals", "ragnarok") },
  { c: "E", d: "D", cap: "Earth-10005", ids: ids("xmen-2000", "x2", "dofp", "logan", "deadpool", "dp-wolverine") },
  { c: "R", d: "A", cap: "Robert Downey Jr. · Iron Man since 2008", ids: ids("iron-man", "iron-man-2", "iron-man-3", "avengers", "endgame", "homecoming") },
  { c: "S", d: "Y", cap: "", ids: ids("first-steps") },
];
const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const deckOf = (list: string[], size: "w780" | "w1280", extra: string[] = []) => { const per = list.map(id => (TITLE[id]?.backdrops ?? []).map(p => img(p, size)!)); const out: string[] = [...extra];
  for (let k = 0; k < 10; k++) per.forEach(d => { if (d[k]) out.push(d[k]); }); return out; };
const doomExtra = (size: "w780" | "w1280") => [...(DOOMSDAY?.backdrops ?? []), ...(DOOMSDAY?.posters ?? [])].map(p => img(p, size)!);
const N_CARDS = 12, GAP = 1150;
const LOADED = new Set<string>(); const warm = (u: string) => { if (!u || LOADED.has(u)) return; const i = new Image(); i.decoding = "async"; i.onload = () => LOADED.add(u); i.src = u; };

type Voice = "file" | "youtube" | "none";
export function Intro({ onDone, dev }: { onDone: () => void; dev?: { cues: IntroCues; from: number; onAudio?: (a: CinemaAudio) => void; onVoice?: (v: Voice) => void } }) {
  const { seenIntro, set, volume } = useStore();
  const show = useRef(dev ? true : !seenIntro).current; const [entered, setEntered] = useState(!!dev); const [ready, setReady] = useState(false);
  const [cues, setCues] = useState<IntroCues>(dev?.cues ?? DEFAULT_CUES);
  const FULL = useMemo(() => THEMES.map((th, i) => deckOf(th.ids, "w1280", i === 7 ? doomExtra("w1280") : [])), []);
  const SMALL = useMemo(() => THEMES.map((th, i) => deckOf(th.ids, "w780", i === 7 ? doomExtra("w780") : [])), []);
  const root = useRef<HTMLDivElement>(null), word = useRef<HTMLDivElement>(null), flight = useRef<HTMLDivElement>(null), cut = useRef<HTMLDivElement>(null);
  const tv = useRef<HTMLCanvasElement>(null), bolts = useRef<SVGSVGElement>(null), clockRef = useRef<HTMLDivElement>(null), ytHost = useRef<HTMLDivElement>(null), ytFrame = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLDivElement | null)[]>([]); const cards = useRef<(HTMLDivElement | null)[]>([]);
  const audio = useRef<CinemaAudio | null>(null); const yt = useRef<Awaited<ReturnType<typeof cuePlayer>> | null>(null); const voiceKind = useRef<Voice>("none"); const ended = useRef(false);

  const finish = (fast = false) => {
    if (ended.current) return; ended.current = true;
    if (!dev) { set({ seenIntro: true }); try { sessionStorage.setItem("rtd-entered", "1"); } catch { /* ignore */ } }
    audio.current?.fadeOut(fast ? .6 : 2.4); try { yt.current?.pauseVideo(); } catch { /* gone */ } Clock.level(1);
    const heroClock = document.querySelector<HTMLElement>("#top [data-testid=countdown]"); const restore = () => { if (heroClock) heroClock.style.opacity = ""; };
    const el = root.current; if (!el) { restore(); return onDone(); }
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 400 : 500, easing: "ease-out", fill: "forwards" }).onfinish = () => { restore(); try { yt.current?.destroy(); } catch { /* gone */ } onDone(); };
  };
  const enter = async () => { set({ audio: true }); if (reducedMotion()) { finish(true); return; } await audio.current?.resume(); Clock.start(); setEntered(true); };

  useEffect(() => { if (!show) onDone(); }, []); // eslint-disable-line
  // at the gate: cues, audio decode, Doom's broadcast cued, the first images warmed
  useEffect(() => {
    if (!show) return; let alive = true;
    const a = new CinemaAudio(useStore.getState().volume); audio.current = a; dev?.onAudio?.(a);
    [...FULL.map(d => d[0]), ...SMALL.slice(0, 4).flat().slice(0, 60)].forEach(warm);
    (async () => { const c = dev?.cues ?? await loadCues(); if (!alive) return; setCues(c);
      await Promise.race([Promise.all([a.load(c), document.fonts?.load(`${FONTS[c.font].weight} 100px ${FONTS[c.font].css.split(",")[0]}`)]), new Promise(r => setTimeout(r, 6000))]);
      if (a.has("voice")) voiceKind.current = "file";
      else if (ytHost.current) { try { yt.current = await Promise.race([cuePlayer(ytHost.current, c.yt.id, c.yt.start), new Promise<never>((_, r) => setTimeout(() => r(new Error("slow")), 5000))]); voiceKind.current = "youtube"; } catch { voiceKind.current = "none"; } }
      dev?.onVoice?.(voiceKind.current);
      if (alive) setReady(true); })();
    return () => { alive = false; };
  }, []); // eslint-disable-line
  useEffect(() => { audio.current?.setVolume(volume); }, [volume]);

  useEffect(() => {
    if (!show || !entered || !ready || !audio.current) return;
    const A = audio.current; Clock.level(0); if (dev) A.resume();
    const from = dev?.from ?? 0; A.start(cues, from);
    const L = cues.letters, FR = cues.fracture, VO = cues.voiceAt; const R = root.current!; const W = innerWidth, H = innerHeight;
    SMALL.flat().forEach(warm);
    const expectDoom = voiceKind.current === "file" ? VO + cues.doomWord : voiceKind.current === "youtube" ? VO + (cues.yt.doom - cues.yt.start) + .3 : FR + cues.suspense;
    let doomAt = Infinity, post = after(cues, expectDoom);
    // ——— the gallery: a slow flight past monumental film panels, angled like the walls of a corridor ———
    const deckFor = (t: number) => t >= FR ? 7 : Math.min(6, L.findIndex(x => t < x) === -1 ? 6 : L.findIndex(x => t < x));
    const pickLoaded = (deck: string[], k: number) => { for (let j = 0; j < deck.length; j++) { const u = deck[(k + j) % deck.length]; if (LOADED.has(u)) return u; } return ""; };
    const st = cards.current.map((el, k) => ({ el: el!, x: 0, y: 0, z: -300 - k * GAP, ry: 0, n: k, side: k % 2 ? 1 : -1 }));
    const spawn = (c: typeof st[number], t: number) => { c.x = c.side * (.36 + Math.random() * .16) * W; c.y = (Math.random() - .5) * .34 * H; c.ry = -c.side * (12 + Math.random() * 8);
      const src = pickLoaded(SMALL[deckFor(t)], c.n * 7 + Math.floor(t * 3)); (c.el.firstChild as HTMLElement).style.backgroundImage = src ? `url(${src})` : "none"; c.el.style.visibility = src ? "" : "hidden"; };
    st.forEach(c => spawn(c, 0));
    let v = 600;
    // ——— letters ———
    const lNext = THEMES.map(() => 0), lPage = THEMES.map(() => 0);
    const face = (i: number) => letters.current[i]!.querySelector<HTMLElement>(".lf-front")!;
    /** a slow dissolve to the letter's next film (no flipping) */
    const lFlip = (i: number, t: number, rate: number) => { const el = letters.current[i]; const deck = SMALL[i]; if (!el || !deck.length) return;
      lPage[i]++; const f = face(i), back = el.querySelector<HTMLElement>(".lf-back")!; back.style.backgroundImage = f.style.backgroundImage;
      const u = pickLoaded(deck, lPage[i] * 3 + 1); if (u) f.style.backgroundImage = `url(${u})`;
      f.animate([{ transform: "rotateX(-90deg)", opacity: .4 }, { transform: "rotateX(0)", opacity: 1 }], { duration: 200, easing: "cubic-bezier(.2,.75,.25,1)" }); lNext[i] = t + rate; };
    const center = (i: number) => { const r = letters.current[i]!.getBoundingClientRect(); return { dx: W / 2 - (r.left + r.width / 2), dy: H / 2 - (r.top + r.height / 2) }; };
    const landing = (i: number): Keyframe[] => { const { dx, dy } = center(i);
      switch (i) {
        case 0: return [{ transform: `translate(${dx}px,${dy}px) scale(8)`, opacity: 0, filter: "blur(12px)" }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1, filter: "blur(0)" }];
        case 1: return [{ transform: "translateX(26vw) translateZ(-300px)", opacity: 0, filter: "blur(8px)" }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1, filter: "blur(0)" }];
        case 2: return [{ transform: "translateY(-22vh) rotateX(38deg)", opacity: 0, filter: "blur(6px)" }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1, filter: "blur(0)" }];
        case 3: return [{ transform: "rotateY(-80deg) translateZ(-200px)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1 }];
        case 4: return [{ transform: `translate(${dx}px,${dy}px) scale(6)`, opacity: 0, filter: "blur(10px)" }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1, filter: "blur(0)" }];
        case 5: return [{ clipPath: "inset(0 100% 0 0)", transform: "translateX(-4vw)", opacity: 1 }, { clipPath: "inset(0 0 0 0)", transform: "none", opacity: 1 }];
        case 6: return [{ transform: "translateZ(-2600px) scale(.25)", opacity: 0, filter: "brightness(4) blur(6px)" }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1, filter: "brightness(1) blur(0)" }];
        default: return [{ transform: "translateZ(900px) scale(3)", opacity: 0, filter: "brightness(5)" }, { transform: "none", opacity: 1, filter: "brightness(1)" }];
      } };
    const DUR = [300, 300, 320, 300, 320, 260, 460, 300];
    // ——— static + lightning ———
    const cv = tv.current!, cx = cv.getContext("2d")!; const SW = 240, SH = 135; cv.width = SW; cv.height = SH; const im = cx.createImageData(SW, SH); let rollS = 0;
    const drawStatic = (g: number) => { rollS = (rollS + 2) % SH; const d = im.data; for (let y = 0; y < SH; y++) { const band = Math.abs(y - rollS) < 9 ? 1.6 : 1;
      for (let x = 0; x < SW; x++) { const q = Math.random() * 255 * band * (y % 2 ? .78 : 1); const k = (y * SW + x) * 4; d[k] = q * (1 - g * .82); d[k + 1] = q; d[k + 2] = q * (1 - g * .6); d[k + 3] = 255; } } cx.putImageData(im, 0, 0); };
    const strike = () => { const svg = bolts.current; if (!svg) return; svg.innerHTML = "";
      for (let n = 0; n < 5; n++) { let x = n % 2 ? W * (.55 + Math.random() * .4) : W * Math.random() * .4, y = H * (.25 + Math.random() * .5); let d = `M${x} ${y}`;
        for (let s = 0; s < 16; s++) { x += W / 20 * (n % 2 ? -1 : 1) * (.6 + Math.random()); y += (Math.random() - .5) * 64; d += ` L${x} ${y}`; }
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); svg.appendChild(p); } };
    const cap = R.querySelector<HTMLElement>(".cap")!; const flash = R.querySelector<HTMLElement>(".pulse")!, streak = R.querySelector<HTMLElement>(".streak")!, ring = R.querySelector<HTMLElement>(".ring")!, wave = R.querySelector<HTMLElement>(".wave")!;
    let lastSub = -1, prerolled = false; let raf = 0, last = A.time(), landed = -1, cutDone = -1, fractured = false, voiced = false, ytStopped = false, doomed = false, flipped = false, clocked = false, handed = false, lastBolt = -1, corrupted = -1, capShown = -1;
    const fireDoom = (t: number) => { if (doomed) return; doomed = true; doomAt = t; post = after(cues, t); A.doom(); R.classList.add("green", "doom"); R.classList.remove("voice");
      flash.animate([{ opacity: 1, background: "#eafff4" }, { opacity: .6, background: "#2fd68b", offset: .25 }, { opacity: 0 }], { duration: 900 });
      wave.animate([{ transform: "translate(-50%,-50%) scale(.1)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(4)", opacity: 0 }], { duration: 1100, easing: "cubic-bezier(.16,1,.3,1)" });
      v = 2600; const s = letters.current[7]!; s.classList.add("in", "set"); face(7).style.backgroundImage = `url(${SMALL[7][0]})`;
      s.querySelector(".lf-in")!.animate(landing(7), { duration: 360, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" }); lNext[7] = t + .2; };
    const tick = () => { raf = requestAnimationFrame(tick); const t = A.time(); if (t < 0) return; const dt = Math.min(.05, Math.max(0, t - last)); last = t;
      const amp = A.level(); R.style.setProperty("--amp", amp.toFixed(3)); R.classList.add("on");
      const nextL = L.findIndex(x => t < x); const built = nextL === -1 ? 7 : nextL; const inten = Math.min(1, built / 7);
      // speed: a steady, unhurried glide that gathers pace letter by letter; it all but stops for R; frozen by the fracture
      const target = doomed ? (t - doomAt < .7 ? 3000 : 260) : t >= VO ? 70 : t >= FR ? 0 : t >= L[6] ? 180 : 760 + inten * 1700;
      v += (target - v) * Math.min(1, dt * (t >= FR && t < FR + .1 ? 30 : 1.6));
      // camera: long, slow arcs — no whips, no roll jitter; only the fracture shakes it
      const yaw = Math.sin(t * .17) * 9, pitch = Math.sin(t * .11 + 1) * 3, roll = Math.sin(t * .13 + .5) * 1.6;
      const shake = (t > FR && t < FR + .5 ? (1 - (t - FR) / .5) * 22 : 0) * (Math.random() - .5);
      if (flight.current) flight.current.style.transform = `translate(${shake}px,${shake * .6}px) rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg)`;
      for (const c of st) { c.z += v * dt; if (c.z > 700) { c.z -= GAP * N_CARDS; spawn(c, t); }
        const fade = Math.min(1, (c.z + GAP * N_CARDS - 600) / 2600) * Math.min(1, (760 - c.z) / 520);
        c.el.style.opacity = String(Math.max(0, fade)); c.el.style.transform = `translate3d(${c.x}px,${c.y}px,${c.z}px) rotateY(${c.ry}deg)`; }
      // flips locked to the music's beat grid: 8ths at first, 16ths as it builds, one per beat for R, frozen by the fracture
      const beatLen = 60 / cues.bpm; const div = doomed ? 4 : t >= L[6] && t < FR ? 1 : inten < .45 ? 2 : 4;
      const sub = Math.floor((t - cues.beatZero) / (beatLen / div)), key = div * 100000 + sub;
      if (key !== lastSub && !(t >= FR && !doomed)) { lastSub = key; const deck = SMALL[deckFor(t)]; const d = Math.max(90, (beatLen / div) * 1000 * .85);
        st.forEach((c, k) => { if (+c.el.style.opacity < .05) return; const u = pickLoaded(deck, c.n * 5 + sub); if (!u) return; const f = c.el.firstChild as HTMLElement;
          setTimeout(() => { f.style.backgroundImage = `url(${u})`; c.el.style.visibility = ""; f.animate([{ transform: "rotateY(-100deg)", filter: "brightness(1.8)" }, { transform: "rotateY(0)", filter: "brightness(1)" }], { duration: d, easing: "cubic-bezier(.2,.75,.25,1)" }); }, k * 14); });
        // the letters turn their pages on the beat too
        const ldiv = doomed ? 4 : inten < .6 ? 1 : 2; if (sub % (div / Math.min(div, ldiv)) === 0) for (let i = 0; i < 8; i++) if (letters.current[i]?.classList.contains("set") && t < post.flip) setTimeout(() => lFlip(i, t, 0), i * 22); }
      // each letter's film rises softly behind the gallery, then the letter lands carrying it
      for (let i = cutDone + 1; i < 7 && L[i] - .9 <= t; i++) { cutDone = i; if (t - L[i] > .2) continue; const src = FULL[i][0] ?? SMALL[i][0]; const c = cut.current!;
        c.style.backgroundImage = `url(${src})`; c.getAnimations().forEach(a => a.cancel());
        c.animate([{ opacity: 0, transform: "scale(1.1)" }, { opacity: .42, transform: "scale(1.05)", offset: .4 }, { opacity: .3, transform: "scale(1)" }], { duration: 1500, easing: "ease-out", fill: "forwards" });
        face(i).style.backgroundImage = `url(${SMALL[i][0]})`; }
      while (landed + 1 < 7 && L[landed + 1] - DUR[landed + 1] / 1000 <= t) { landed++; const i = landed; const el = letters.current[i]!; el.classList.add("in");
        const lateMs = Math.max(0, (t - (L[i] - DUR[i] / 1000)) * 1000); el.querySelector(".lf-in")!.animate(landing(i), { duration: DUR[i], delay: -lateMs, easing: i === 6 ? "cubic-bezier(.12,.9,.2,1)" : "cubic-bezier(.16,1,.3,1)", fill: "both" });
        setTimeout(() => { el.classList.add("set"); lNext[i] = A.time() + .3; if (lateMs > 400) return;
          const k = (i + 1) / 7; v += 900 + k * 900; flash.animate([{ opacity: .12 + k * .3 }, { opacity: 0 }], { duration: 420 + k * 200 });
          streak.animate([{ opacity: 1, transform: "scaleX(.15)" }, { opacity: 0, transform: `scaleX(${1.2 + k})` }], { duration: 600, easing: "ease-out" });
          word.current?.animate([{ transform: `scale(${1 + .02 + k * .035})` }, { transform: "scale(1)" }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)", composite: "add" });
          if (i === 6) { R.classList.add("ironman"); ring.animate([{ opacity: 0, transform: "translate(-50%,-50%) scale(.3)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: .3 }, { opacity: .7, transform: "translate(-50%,-50%) scale(1.15)" }], { duration: 2000, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }); } }, Math.max(0, DUR[i] - lateMs)); }
      // captions
      const ci = t >= L[6] - .3 && t < FR ? 6 : built < 7 && t >= (L[built] ?? 0) - .3 ? built : -1;
      if (ci !== capShown && t < FR) { capShown = ci; if (ci >= 0) { cap.textContent = `${THEMES[ci].c}  —  ${THEMES[ci].cap}`; cap.animate([{ opacity: 0, letterSpacing: ".8em" }, { opacity: 1, letterSpacing: ".45em" }], { duration: 700, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }); } }
      // letters keep flipping through their films, faster as the storm builds
      // the title's camera
      const push = t >= L[6] && t < FR ? smooth((t - L[6]) / (FR - L[6])) * .1 : 0; const jolt = (t > FR && t < FR + .55 ? (Math.random() - .5) * 24 * (1 - (t - FR) / .55) : 0) + (doomed && t - doomAt < .45 ? (Math.random() - .5) * 28 * (1 - (t - doomAt) / .45) : 0);
      const lift = t >= VO && !doomed ? 20 : 0; const up = clocked ? -15 : 0;
      if (word.current) word.current.style.transform = `translate(${jolt}px, calc(${jolt * .6}px + ${lift + up}vh)) scale(${(clocked ? .55 : 1) + push + amp * .015}) rotateX(${4 - 6 * smooth(t / 14)}deg) rotateY(${-8 + 12 * smooth(t / 14)}deg)`;
      // the fracture: the music is cut, the storm freezes, static and lightning
      if (t >= FR && !fractured) { fractured = true; R.classList.remove("ironman"); R.classList.add("shock"); strike(); cap.style.opacity = "0"; }
      if (t >= FR && t < (doomed ? doomAt + .3 : Infinity)) { const burst = t < FR + .55; const flick = burst || Math.random() < (t >= VO ? .06 : .14); R.classList.toggle("static-on", flick); if (flick) drawStatic(t > VO ? 1 : .2);
        if (t - lastBolt > (burst ? .08 : .75)) { lastBolt = t; strike(); R.classList.add("bolt-on"); setTimeout(() => R.classList.remove("bolt-on"), 90); } }
      else R.classList.remove("static-on");
      // Doom's broadcast
      // the signal is hijacked at the fracture: the broadcast starts (muted) so it is already running when he speaks
      if (t >= FR && !prerolled && voiceKind.current === "youtube" && yt.current) { prerolled = true; ytFrame.current!.classList.add("live");
        try { yt.current.mute(); yt.current.seekTo(Math.max(0, cues.yt.start - (VO - t)), true); yt.current.playVideo(); } catch { /* fall back below */ } }
      if (t >= VO && !voiced) { voiced = true; R.classList.add("voice");
        if (voiceKind.current === "youtube" && yt.current) { try { yt.current.unMute(); yt.current.setVolume(100); if (yt.current.getPlayerState() !== PLAYING) { yt.current.seekTo(cues.yt.start, true); yt.current.playVideo(); } } catch { /* fall back below */ } } }
      if (voiced && !doomed) {
        if (voiceKind.current === "youtube" && yt.current) { let yt_t = 0, playing = false; try { yt_t = yt.current.getCurrentTime(); playing = yt.current.getPlayerState() === PLAYING; } catch { /* */ }
          if (playing && yt_t >= cues.yt.doom) fireDoom(t); else if ((!playing && t > VO + 3) || t > expectDoom + 2.5) { voiceKind.current = "none"; ytFrame.current!.classList.remove("live"); fireDoom(t); } }
        else if (t >= expectDoom) fireDoom(t);
        // corruption spreads across the title while he speaks
        const span = Math.max(.5, expectDoom - VO); const k = Math.floor(((t - VO) / span) * 7.5);
        while (corrupted < Math.min(6, k)) { corrupted++; letters.current[corrupted]?.classList.add("corrupt"); } }
      if (doomed && !ytStopped && voiceKind.current === "youtube" && (() => { try { return yt.current!.getCurrentTime() >= cues.yt.stop; } catch { return true; } })()) { ytStopped = true; try { yt.current!.pauseVideo(); } catch { /* */ } ytFrame.current!.classList.remove("live"); }
      if (doomed && !ytStopped && t > doomAt + 1.4) { ytStopped = true; try { yt.current?.pauseVideo(); } catch { /* */ } ytFrame.current?.classList.remove("live"); }
      // AVENGERS → DOOMSDAY, one letter at a time
      if (doomed && t >= post.flip && !flipped) { flipped = true; letters.current.forEach((el, i) => { if (!el) return; const inner = el.querySelector<HTMLElement>(".lf-in")!;
        setTimeout(() => { inner.animate([{ transform: "rotateX(0)" }, { transform: "rotateX(90deg)" }], { duration: 110, easing: "ease-in", fill: "forwards" }).onfinish = () => {
          el.querySelectorAll("span").forEach(s => { s.textContent = THEMES[i].d; }); el.classList.add("doomsday");
          inner.animate([{ transform: "rotateX(-90deg)" }, { transform: "rotateX(8deg)", offset: .7 }, { transform: "rotateX(0)" }], { duration: 260, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }); }; }, i * 75); }); }
      // the countdown rises beneath; then it glides into the hero
      if (doomed && t >= post.clock && !clocked) { clocked = true; R.classList.add("fold"); A.settle(post.end - t + 1.5); Clock.level(.6); }
      if (doomed && t >= post.handoff && !handed) { handed = true; const a = clockRef.current, b = document.querySelector<HTMLElement>("#top [data-testid=countdown]");
        if (a && b) { b.style.opacity = "0"; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); const k = rb.width / ra.width;
          a.animate([{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${rb.left + rb.width / 2 - (ra.left + ra.width / 2)}px, ${rb.top + rb.height / 2 - (ra.top + ra.height / 2)}px) scale(${k})` }],
            { duration: cues.handMs, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" }); }
        R.classList.add("leaving"); Clock.level(1); }
      if (doomed && t >= post.end && !dev) finish();
    };
    raf = requestAnimationFrame(tick);
    const skip = (e: Event) => { if (dev) return; if (e instanceof KeyboardEvent && e.key !== "Escape") return; finish(true); };
    addEventListener("keydown", skip); addEventListener("wheel", skip, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("keydown", skip); removeEventListener("wheel", skip); if (dev) { A.stopAll(); try { yt.current?.pauseVideo(); } catch { /* */ } } };
  }, [entered, ready]); // eslint-disable-line

  if (!show) return null;
  const f = FONTS[cues.font];
  return (
    <div ref={root} className="mv-intro fixed inset-0 z-[100] overflow-hidden text-paper" role="dialog" aria-label="Opening sequence" data-testid="intro" style={{ ["--amp" as any]: 0 }}>
      <div className="mv-bg absolute inset-0 bg-black" />
      {entered && <>
        <div className="rays absolute inset-0" aria-hidden />
        <div ref={cut} className="cut absolute inset-0 bg-cover bg-center opacity-0" aria-hidden />
        <div className="field absolute inset-0 [perspective:900px]" aria-hidden>
          <div ref={flight} className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d] will-change-transform">
            {Array.from({ length: N_CARDS }, (_, k) => <div key={k} ref={el => { cards.current[k] = el; }} className="card"><div className="card-face" /></div>)}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_26%_at_50%_50%,#000d,#0006_60%,transparent)]" aria-hidden />
        <div className="pulse absolute inset-0 bg-white opacity-0" aria-hidden />
        <div className="ring pointer-events-none absolute opacity-0" aria-hidden />
        <div className="absolute inset-0 grid place-items-center [perspective:1700px]">
          <div ref={word} className="mv-word flex [transform-style:preserve-3d]" aria-label="Avengers" style={{ fontFamily: f.css, fontWeight: f.weight, fontStretch: f.stretch }}>
            {THEMES.map((th, i) => <div key={i} ref={el => { letters.current[i] = el; }} className="lf">
              <div className="lf-in [transform-style:preserve-3d]">
                {Array.from({ length: 16 }, (_, k) => <span key={k} className="lf-ext" style={{ transform: `translateZ(${-(k + 1) * 2.2}px)`, ["--k" as any]: k }}>{th.c}</span>)}
                <span className="lf-back">{th.c}</span><span className="lf-front">{th.c}</span><span className="lf-gloss">{th.c}</span><span className="lf-rim">{th.c}</span>
              </div>
            </div>)}
          </div>
        </div>
        <div className="wave pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] rounded-full opacity-0" aria-hidden />
        <p className="cap pointer-events-none absolute inset-x-0 bottom-[10%] text-center font-[Oswald] text-[clamp(12px,1.15vw,16px)] font-medium uppercase tracking-[.45em] text-white/80 opacity-0" />
        <div className="streak pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[linear-gradient(90deg,transparent,#d8fff0,#fff,#d8fff0,transparent)] opacity-0 shadow-[0_0_40px_10px_#ffffff44]" aria-hidden />
        <canvas ref={tv} className="tv absolute inset-0 h-full w-full" aria-hidden />
        <svg ref={bolts} className="bolts pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
        <div className="absolute inset-0 grid place-items-center"><div ref={clockRef} className="clock-in w-[min(92vw,1100px)] translate-y-[12vh]"><Countdown /></div></div>
        <div className="vign pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_50%,#000c)]" aria-hidden />
      </>}
      {/* Doom's broadcast: YouTube's official player, visible and unobstructed while it plays */}
      <div ref={ytFrame} className="ytframe absolute left-1/2 top-[7vh] z-[250] w-[min(48vw,660px)] -translate-x-1/2">
        <div className="crt">
          <div className="crt-bar"><span className="flex items-center gap-2"><i className="crt-rec" /> Signal hijacked</span><span>Latveria · Castle Doom</span><span className="crt-blink">Live</span></div>
          <div className="crt-screen aspect-video"><div ref={ytHost} className="h-full w-full" /></div>
          <div className="crt-bar"><span>Official footage · Marvel Entertainment</span><span className="crt-sig" aria-hidden><i /><i /><i /><i /></span></div>
        </div>
      </div>
      {!entered ? <div className="absolute inset-0 grid place-items-center cursor-auto">
        <div className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_50%,#0a1f16,#000_70%)]" />
        <div className="relative flex flex-col items-center text-center">
          <p className="font-mono text-[11px] uppercase tracking-[.5em] text-white/40">An unofficial fan experience</p>
          <button onClick={enter} data-testid="enter" className="group relative mt-12 grid h-36 w-36 place-items-center rounded-full">
            <span className="absolute inset-0 rounded-full border border-emerald/40 animate-[gate_2.6s_ease-out_infinite]" />
            <span className="absolute inset-0 rounded-full border border-emerald/25 animate-[gate_2.6s_1.3s_ease-out_infinite]" />
            <span className="absolute inset-3 rounded-full bg-white/[.04] ring-1 ring-white/15 backdrop-blur-sm transition duration-500 group-hover:bg-emerald/20 group-hover:ring-emerald/60" />
            <span className="relative font-mono text-[12px] uppercase tracking-[.4em] text-paper">{ready ? "Enter" : "Loading"}</span>
          </button>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[.35em] text-white/35">Sound on · best with headphones</p>
        </div>
        <style>{`@keyframes gate{from{transform:scale(1);opacity:1}to{transform:scale(1.9);opacity:0}}`}</style>
      </div> : !dev && <div className="absolute bottom-4 right-4 z-[300] flex gap-2">
        <button onClick={() => finish(true)} className="rounded-full border border-white/20 bg-black/40 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-silver backdrop-blur hover:border-white">Skip intro</button>
      </div>}
    </div>
  );
}
