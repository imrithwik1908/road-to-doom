/* The Sacred Timeline, TVA-style: a river of fine golden threads braided together and running through
   time, left (1998) to right (Doomsday). Every other reality is a branch that peels off the timeline in
   the year it began, runs alongside it, and is drawn back in at Doomsday, where all of them converge.
   Each production is a bead of light on its strand with its real poster floating beside it (DOM cards
   projected from 3D, so TMDB images need no CORS). Pruned titles (not recommended) glow red. */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { img, type Title } from "../lib/catalog";
import { UNIVERSES, type UniKey } from "../data/productions";
import type { Quality } from "../store";

import { ORDERED, XOF, DOOMX, XMIN, SPAN as span, branchMid, toX, toT } from "../lib/timeline";
const OFF: Record<UniKey, [number, number]> = { mcu: [0, 0], xmen: [5.5, -5], ff: [-5, -7], sony: [-4.5, 5], ff828: [6, 4], anim: [9, -11], legacy: [-8.5, -3] };
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wave = (x: number) => Math.sin(x * .07) * 1.4 + Math.sin(x * .023 + 1) * 1.2;
/** how far a reality has peeled away from the Sacred Timeline at time x (0 = merged) */
const peel = (u: UniKey, x: number) => u === "mcu" ? 0 : sstep(span[u][0] - 7, span[u][0] - 1, x) * (1 - sstep(Math.max(span[u][1] + 4, DOOMX - 16), DOOMX - .5, x));
export const pos = (u: UniKey, x: number, out = new THREE.Vector3()) => { const k = peel(u, x); return out.set(x, wave(x) + OFF[u][0] * k, OFF[u][1] * k); };
const startX = (u: UniKey) => (u === "mcu" ? XMIN : span[u][0] - 8);

const threadMat = (color: string, opacity: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uO: { value: opacity } },
  vertexShader: `attribute float aU; attribute float aS; varying float vU; varying float vS; void main(){ vU=aU; vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uT,uO; uniform vec3 uC; varying float vU; varying float vS;
    void main(){ float p=pow(fract(vU*7.-uT*.12+vS*.37),14.)*2.2; float tw=.65+.35*sin(vU*90.+uT*1.7+vS*11.);
      float edge=smoothstep(0.,.03,vU)*smoothstep(1.,.97,vU); gl_FragColor=vec4(uC*(tw+p),(.35*tw+p)*uO*edge); }`,
});

/** A braid of fine threads following one reality's path. */
function Braid({ u, n, spread, color, opacity, dim }: { u: UniKey; n: number; spread: number; color: string; opacity: number; dim: boolean }) {
  const mat = useMemo(() => threadMat(color, opacity), [color, opacity]);
  const geo = useMemo(() => {
    const a = startX(u), b = DOOMX, S = 360, pts: number[] = [], us: number[] = [], ss: number[] = [], idx: number[] = []; const v = new THREE.Vector3();
    for (let s = 0; s < n; s++) {
      const ph = s * 2.399, rr = spread * Math.sqrt((s + .5) / n), fr = .18 + (s % 5) * .04;
      for (let i = 0; i <= S; i++) { const x = a + (b - a) * (i / S); pos(u, x, v); const conv = 1 - sstep(b - 7, b, x) * .92; const ang = x * fr + ph;
        const loose = 1 + Math.sin(x * .05 + ph) * .35; // threads fray and gather
        pts.push(v.x, v.y + Math.cos(ang) * rr * loose * conv, v.z + Math.sin(ang) * rr * loose * conv); us.push(i / S); ss.push(s);
        if (i) idx.push(s * (S + 1) + i - 1, s * (S + 1) + i); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute("aU", new THREE.Float32BufferAttribute(us, 1));
    g.setAttribute("aS", new THREE.Float32BufferAttribute(ss, 1)); g.setIndex(idx); return g;
  }, [u, n, spread]);
  useFrame((_, dt) => { mat.uniforms.uT.value += dt; mat.uniforms.uO.value += ((dim ? opacity * .2 : opacity) - mat.uniforms.uO.value) * .08; });
  return <lineSegments geometry={geo} material={mat} />;
}

const glowTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.2, "rgba(255,255,255,.5)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();

/** Each production: a bead of light on its strand. */
function Beads({ titles, watched, mine, filter, selected }: { titles: Title[]; watched: string[]; mine: boolean; filter: Set<UniKey>; selected: UniKey | null }) {
  return <>{titles.map(t => { const done = watched.includes(t.id); const pruned = t.rel === "N"; const on = filter.has(t.u) && (!selected || selected === t.u) && (!mine || done);
    const c = pruned ? "#ff3b2f" : done ? "#2fd68b" : t.u === "mcu" ? "#ffb347" : UNIVERSES[t.u].color;
    return <sprite key={t.id} position={pos(t.u, XOF[t.id])} scale={pruned ? .9 : 1.5}><spriteMaterial map={glowTex()} color={c} transparent opacity={on ? .95 : .12} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>; })}</>;
}

/** The convergence: Doomsday, where every strand is drawn in. */
function DoomNode() {
  const g = useRef<THREE.Group>(null!);
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); vP=position; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float f=pow(1.-max(dot(vN,vV),0.),2.2); float b=.5+.5*sin(vP.y*14.+uT*1.4+sin(vP.x*5.+uT)*2.);
        vec3 c=mix(vec3(.0,.04,.02),vec3(.18,.84,.55),b*.35)+vec3(.55,1.,.78)*f*2.4; gl_FragColor=vec4(c,1.); }` }), []);
  useFrame((_, dt) => { mat.uniforms.uT.value += dt; g.current.rotation.z += dt * .15; g.current.rotation.y += dt * .05; });
  return <group position={pos("mcu", DOOMX)}>
    <mesh material={mat}><sphereGeometry args={[1.6, 64, 64]} /></mesh>
    <group ref={g}>{[2.4, 3.1, 4.2].map((r, i) => <mesh key={r} rotation={[Math.PI / 2 + i * .5, i * .7, 0]}><torusGeometry args={[r, .015, 8, 160]} /><meshBasicMaterial color={i === 1 ? "#ffb347" : "#2fd68b"} transparent opacity={.7} blending={THREE.AdditiveBlending} /></mesh>)}</group>
    <sprite scale={[12, 12, 1]}><spriteMaterial map={glowTex()} color="#2fd68b" transparent opacity={.4} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
  </group>;
}

/** Warm dust drifting through the Time Theater. */
function Dust({ n }: { n: number }) {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = XMIN + Math.random() * (DOOMX - XMIN + 10); p[i * 3 + 1] = (Math.random() - .5) * 30; p[i * 3 + 2] = (Math.random() - .5) * 40; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g; }, [n]);
  useFrame((_, dt) => { ref.current.rotation.x += dt * .004; });
  return <points ref={ref} geometry={geo}><pointsMaterial size={.07} color="#ffcf8a" transparent opacity={.55} blending={THREE.AdditiveBlending} depthWrite={false} /></points>;
}

/** Posters, year markers and branch tags: DOM elements positioned from 3D each frame. */
function Overlay({ host, titles, watched, selected, mine, filter, onOpen, onSelect }: { onSelect: (u: UniKey | null) => void; host: HTMLDivElement | null; titles: Title[]; watched: string[]; selected: UniKey | null; mine: boolean; filter: Set<UniKey>; onOpen: (id: string) => void }) {
  const { camera, size } = useThree(); const v = useMemo(() => new THREE.Vector3(), []);
  const els = useMemo(() => {
    if (!host) return null; host.innerHTML = "";
    const years: { x: number; d: HTMLDivElement }[] = []; let last = 0;
    ORDERED.forEach(t => { if (t.y !== last) { last = t.y; const d = document.createElement("div"); d.className = "tva-yr"; d.textContent = String(t.y); host.appendChild(d); years.push({ x: XOF[t.id], d }); } });
    const tags = (Object.keys(UNIVERSES) as UniKey[]).filter(u => u !== "mcu" && span[u]).map(u => { const d = document.createElement("div"); d.className = "tva-tag"; d.style.setProperty("--c", UNIVERSES[u].color);
      d.innerHTML = `<b>Branch</b> ${UNIVERSES[u].short}`; d.style.pointerEvents = "auto"; d.style.cursor = "pointer"; d.onclick = () => onSelect(u); host.appendChild(d); return { u, d }; });
    const doom = document.createElement("div"); doom.className = "tva-tag tva-doom"; doom.innerHTML = "<b>Convergence</b> Doomsday · 18.12.2026"; host.appendChild(doom);
    const main = document.createElement("div"); main.className = "tva-tag"; main.style.setProperty("--c", "#ffb347"); main.innerHTML = "<b>Sacred Timeline</b> Earth-616"; host.appendChild(main);
    const cards = titles.filter(t => t.rel !== "N").map((t, i) => { const d = document.createElement("button"); d.className = "mv-card"; d.dataset.side = i % 2 ? "b" : "t"; d.setAttribute("aria-label", `${t.t}, ${t.y}`);
      d.style.setProperty("--c", t.u === "mcu" ? "#ffb347" : UNIVERSES[t.u].color); d.innerHTML = t.poster ? `<img src="${img(t.poster, "w185")}" alt="" loading="lazy" draggable="false"/>` : `<span>${t.t}</span>`;
      d.onclick = () => onOpen(t.id); host.appendChild(d); return { t, d, up: i % 2 ? -1 : 1 }; });
    return { years, tags, doom, main, cards };
  }, [host, titles]); // eslint-disable-line
  useFrame(() => {
    if (!els) return; const W = size.width, H = size.height;
    const proj = (p: THREE.Vector3) => { v.copy(p).project(camera); return { x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H, z: v.z, on: v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.2 }; };
    const put = (d: HTMLElement, p: ReturnType<typeof proj>, show: boolean, extra = "") => { d.style.opacity = show && p.on ? "1" : "0"; if (show && p.on) d.style.transform = `translate(-50%,-50%) translate(${p.x}px,${p.y}px)${extra}`; };
    const tmp = new THREE.Vector3();
    els.years.forEach(({ x, d }) => put(d, proj(pos("mcu", x, tmp).add(new THREE.Vector3(0, -2.2, 0))), true));
    els.tags.forEach(({ u, d }) => { const p = proj(pos(u, branchMid(u), tmp).add(new THREE.Vector3(0, OFF[u][0] > 0 ? 2.6 : -2.6, 0))); put(d, p, filter.has(u)); if (selected && selected !== u) d.style.opacity = ".2"; });
    put(els.doom, proj(pos("mcu", DOOMX, tmp).add(new THREE.Vector3(0, 5.2, 0))), true);
    put(els.main, proj(pos("mcu", XMIN + 6, tmp).add(new THREE.Vector3(0, 2.4, 0))), false);
    els.cards.forEach(({ t, d, up }) => {
      pos(t.u, XOF[t.id], tmp); tmp.y += up * 1.9; const p = proj(tmp); const show = p.on && filter.has(t.u);
      if (!show) { d.style.opacity = "0"; d.style.pointerEvents = "none"; return; }
      const dist = camera.position.distanceTo(tmp); const sc = Math.max(.3, Math.min(1.35, 17 / dist)); const done = watched.includes(t.id);
      const dim = (mine && !done) || (selected && selected !== t.u);
      d.style.opacity = String(dim ? .12 : Math.min(1, sc * 1.1 - .15)); d.style.pointerEvents = dim || sc < .45 ? "none" : "auto";
      d.style.zIndex = String(Math.round(1000 - p.z * 1000)); d.dataset.done = done ? "1" : "";
      d.style.transform = `translate(-50%,${up > 0 ? "-100%" : "0%"}) translate(${p.x}px,${p.y}px) scale(${sc})`; d.style.transformOrigin = up > 0 ? "50% 100%" : "50% 0%";
    });
  });
  return null;
}

/** The camera glides along time; `focus` (a world x) is driven by the scrubber or the selected branch. */
/** Camera glides along time with the TemPad; the pointer adds a gentle parallax. No orbit controls, so
    the page's own scrolling is never captured. */
function Rig({ focus, selected }: { focus: React.MutableRefObject<number>; selected: UniKey | null }) {
  const { camera, pointer } = useThree(); const look = useMemo(() => new THREE.Vector3(), []); const goal = useMemo(() => new THREE.Vector3(), []); const init = useRef(false);
  useFrame(() => {
    if (selected) focus.current += (toT(branchMid(selected)) - focus.current) * .05;
    const u = selected ?? "mcu"; const target = pos(u, toX(focus.current), new THREE.Vector3());
    goal.set(target.x - 8 + pointer.x * 3, target.y + 6 + pointer.y * 2, target.z + 23);
    if (!init.current) { init.current = true; look.copy(target); camera.position.copy(goal); }
    look.lerp(target, .07); camera.position.lerp(goal, .06); camera.lookAt(look);
  });
  return null;
}

export default function MultiverseScene({ labelHost, active = true, quality, selected, onSelect, onOpen, watched, mine, filter, focus }:
  { labelHost: HTMLDivElement | null; active?: boolean; quality: Quality; selected: UniKey | null; onSelect: (u: UniKey | null) => void; onOpen: (id: string) => void; watched: string[]; mine: boolean; filter: Set<UniKey>; focus: React.MutableRefObject<number> }) {
  const titles = ORDERED; const fx = quality !== "performance"; const dense = { cinematic: 1, balanced: .7, performance: .45 }[quality];
  const unis = (Object.keys(UNIVERSES) as UniKey[]).filter(u => span[u]);
  return (
    <Canvas frameloop={active ? "always" : "never"} camera={{ position: [-20, 7, 24], fov: 42, far: 400 }} dpr={quality === "cinematic" ? [1, 1.5] : 1}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}>
      <fog attach="fog" args={["#05060c", 30, 90]} />
      <Rig focus={focus} selected={selected} />
      <Dust n={Math.round(1400 * dense)} />
      {/* the Sacred Timeline itself: a thick braid of gold, plus a hot core */}
      <Braid u="mcu" n={Math.round(46 * dense)} spread={.75} color="#ffa63d" opacity={.9} dim={!!selected && selected !== "mcu"} />
      <Braid u="mcu" n={4} spread={.08} color="#fff1c9" opacity={.7} dim={false} />
      {unis.filter(u => u !== "mcu" && filter.has(u)).map(u => <Braid key={u} u={u} n={Math.round(16 * dense)} spread={.42} color={UNIVERSES[u].color} opacity={.8} dim={!!selected && selected !== u} />)}
      <Beads titles={titles} watched={watched} mine={mine} filter={filter} selected={selected} />
      <DoomNode />
      <Overlay onSelect={onSelect} host={labelHost} titles={titles} watched={watched} selected={selected} mine={mine} filter={filter} onOpen={onOpen} />
      {fx && <EffectComposer multisampling={0}><Bloom intensity={1.1} luminanceThreshold={.12} luminanceSmoothing={.5} mipmapBlur /><Vignette darkness={.75} offset={.22} /></EffectComposer>}
    </Canvas>
  );
}
