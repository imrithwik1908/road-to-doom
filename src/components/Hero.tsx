import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useStore, reducedMotion } from "../store";
import { DOOMSDAY, img } from "../lib/catalog";
import { Countdown } from "./Countdown";
import { CONFIG } from "../data/config";

export const webgl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();
export function useInView<T extends Element>(margin = "200px") {
  const ref = useRef<T>(null); const [v, setV] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin: margin }); ref.current && o.observe(ref.current); return () => o.disconnect(); }, [margin]);
  return [ref, v] as const;
}

/** Cheap 2D embers + drifting smoke, paused off-screen. */
function Embers({ active }: { active: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null); const q = useStore(s => s.quality);
  useEffect(() => {
    if (!active || reducedMotion()) return;
    const el = cv.current!, ctx = el.getContext("2d")!; const dpr = Math.min(1.5, devicePixelRatio); let W = 0, H = 0;
    const fit = () => { W = el.offsetWidth; H = el.offsetHeight; el.width = W * dpr; el.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }; fit(); addEventListener("resize", fit);
    const n = { cinematic: 90, balanced: 55, performance: 25 }[q];
    const P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: .00025 + Math.random() * .0007, r: .6 + Math.random() * 1.8, s: Math.random() * 6 }));
    let raf = 0; const draw = (t: number) => { raf = requestAnimationFrame(draw); ctx.clearRect(0, 0, W, H);
      for (const p of P) { p.y -= p.v * 16; p.x += Math.sin(t / 1400 + p.s) * .0004; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        const a = .35 + .4 * Math.sin(t / 300 + p.s); ctx.fillStyle = `rgba(${p.s > 4 ? "255,170,90" : "141,255,198"},${a})`; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r, 0, 6.283); ctx.fill(); } };
    raf = requestAnimationFrame(draw); return () => { cancelAnimationFrame(raf); removeEventListener("resize", fit); };
  }, [active, q]);
  return <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}

/** Six faint Infinity Stone lights drifting through the hero — space, mind, reality, power, time, soul. */
function Stones() {
  const c = ["#3d7bff", "#ffd23d", "#ff2a3d", "#a45cff", "#2fd68b", "#ff8a1f"];
  return <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
    {c.map((col, i) => <span key={col} className="stone absolute h-2 w-2 rounded-full" style={{ background: col, boxShadow: `0 0 18px 6px ${col}88, 0 0 60px 20px ${col}33`,
      left: `${12 + i * 15}%`, top: `${20 + (i % 3) * 18}%`, animation: `stone ${18 + i * 3}s ease-in-out ${-i * 4}s infinite alternate` }} />)}
    <style>{`@keyframes stone{0%{transform:translate(0,0) scale(.8);opacity:.35}50%{transform:translate(6vw,-5vh) scale(1.2);opacity:.9}100%{transform:translate(-4vw,6vh) scale(.9);opacity:.5}}`}</style>
  </div>;
}

export function Hero({ ready, introPlayed = false }: { ready: boolean; introPlayed?: boolean }) {
  const [ref, inView] = useInView<HTMLElement>("0px"); const root = useRef<HTMLDivElement>(null);
  const art = DOOMSDAY?.backdrops?.[0] ?? null;
  useGSAP(() => {
    if (!ready || reducedMotion()) return;
    // after the intro the hero is already on screen underneath, so it must not "load" a second time
    if (!introPlayed) gsap.timeline().fromTo(".h-art", { scale: 1.25, filter: "brightness(0)" }, { scale: 1.06, filter: "brightness(1)", duration: 2.4, ease: "expo.out" })
      .from(".h-word > span", { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: .09 }, .2)
      .fromTo(".h-meta > *", { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: .06, duration: .9, ease: "power3.out", clearProps: "opacity,transform" }, .7)
      .fromTo(".h-count", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", clearProps: "opacity,transform" }, .9);
    gsap.to(".h-art", { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".h-copy", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "40% top", end: "bottom top", scrub: true } });
    const mv = (e: PointerEvent) => gsap.to(".h-art", { x: (e.clientX / innerWidth - .5) * -22, y: (e.clientY / innerHeight - .5) * -14, duration: 1.2, ease: "power3.out", overwrite: "auto" });
    addEventListener("pointermove", mv); return () => removeEventListener("pointermove", mv);
  }, { scope: root, dependencies: [ready] });
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  return (
    <section ref={ref} id="top" aria-labelledby="hero-title" data-mood="doom" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-void">
      <div ref={root} className="absolute inset-0">
        <div className="h-art absolute -inset-[4%] will-change-transform">
          {art && <img src={img(art, "original")!} srcSet={`${img(art, "w1280")} 1280w, ${img(art, "original")} 2400w`} sizes="100vw" alt="" fetchPriority="high" className="h-full w-full object-cover object-[65%_30%]" />}
        </div>
        {/* grade: emerald duotone at the shadows, darkened left for type */}
        <div className="pointer-events-none absolute inset-0 mix-blend-color opacity-35" style={{ background: "#0f5c3e" }} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#03050499_0%,#03050400_40%,#03050400_60%,#03050499_100%),linear-gradient(0deg,#030504_0%,#030504cc_35%,#03050400_70%),radial-gradient(60%_50%_at_75%_20%,#2fd68b22,transparent)]" />
        <div className="pointer-events-none absolute inset-0 animate-[fog_26s_linear_infinite] opacity-30 mix-blend-screen" style={{ background: "radial-gradient(40% 30% at 20% 80%, #2fd68b33, transparent), radial-gradient(35% 25% at 80% 90%, #9ec3ff22, transparent)" }} />
        <Embers active={inView} />
        <Stones />
        <div className="h-copy absolute inset-x-0 bottom-0 flex flex-col items-center px-[clamp(20px,5vw,72px)] pb-[clamp(20px,4vh,48px)] text-center">
          <div className="h-meta flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[.28em] text-emerald"><span>Avengers: Doomsday</span><span className="text-white/30">/</span><span className="text-silver">In theaters 18.12.2026</span></div>
          <h1 id="hero-title" className="mt-2 font-display uppercase leading-[.9] text-[clamp(44px,6.2vw,110px)]">
            <span className="h-word split-line inline-block"><span className="metal">The road to&nbsp;</span></span>
            <span className="h-word split-line inline-block"><span className="text-paper">D<span data-intro-o className="o-eye">O</span><span data-intro-o className="o-eye">O</span>M</span></span>
          </h1>
          <p className="h-meta mt-4 font-mono text-[11px] uppercase tracking-[.4em] text-white/50">Doom arrives in</p>
          <div className="h-count mt-6 w-full"><Countdown /></div>
          <div className="h-meta mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={() => go("roadmap")} className="group relative overflow-hidden rounded-full bg-emerald px-6 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-black shadow-[0_0_40px_#2fd68b55]">
              <span className="relative z-10">Start watching</span><span className="absolute inset-0 translate-y-full rounded-full bg-white transition-transform duration-500 group-hover:translate-y-0" /></button>
            <button onClick={() => go("progress")} className="rounded-full border border-white/25 bg-white/5 px-6 py-3.5 font-mono text-[11px] uppercase tracking-[.2em] backdrop-blur-md transition hover:border-white hover:bg-white/10">My progress</button>
          </div>
          <p className="h-meta mt-4 max-w-[70ch] font-mono text-[10px] text-mute"><span>{CONFIG.convention}</span></p>
        </div>
      </div>
      <style>{`@keyframes fog{0%{transform:translateX(-4%)}50%{transform:translateX(4%)}100%{transform:translateX(-4%)}}
        .o-eye{display:inline-block;color:#ece8df;transition:color 1s,text-shadow 1s}.o-eye:hover{color:#8dffc6;text-shadow:0 0 24px #2fd68b}`}</style>
    </section>
  );
}
