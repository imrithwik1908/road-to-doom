import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { reducedMotion, useStore } from "../store";
import { DOOMSDAY, TITLES, TITLE, img } from "../lib/catalog";
gsap.registerPlugin(ScrollTrigger);

/** The throne: Doom sits in a small window; scrolling opens it to full-bleed while the line writes itself in and stays. */
export function Portal() {
  const root = useRef<HTMLDivElement>(null);
  const art = DOOMSDAY?.backdrops?.[1] ?? DOOMSDAY?.backdrops?.[0] ?? TITLE["endgame"]?.backdrop;
  useGSAP(() => {
    if (reducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 80%", end: "bottom 60%", scrub: .5 } });
    tl.fromTo(".pt-win", { clipPath: "inset(28% 32% 28% 32% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 })
      .fromTo(".pt-img", { scale: 1.45 }, { scale: 1.02, ease: "power2.inOut", duration: 1 }, 0)
      .fromTo(".pt-shade", { opacity: .85 }, { opacity: .35, ease: "none", duration: 1 }, 0)
      .fromTo(".pt-w", { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .08, duration: .35, ease: "power3.out" }, .45)
      .fromTo(".pt-meta", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .3 }, .75);
    gsap.to(".pt-eyes", { opacity: 1, repeat: -1, yoyo: true, duration: 1.6, ease: "sine.inOut" });
  }, { scope: root });
  const words = "Every road ends at his throne.".split(" ");
  return (
    <section ref={root} aria-label="Every road ends at his throne" className="relative h-[110svh] overflow-hidden bg-void">
      <div className="pt-win absolute inset-0 will-change-[clip-path]">
        {art && <img src={img(art, "original")!} alt="" loading="lazy" className="pt-img h-full w-full object-cover will-change-transform" />}
        <div className="pt-shade absolute inset-0 bg-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#050506_95%),linear-gradient(0deg,#050506,transparent_40%)]" />
        <div className="pt-eyes pointer-events-none absolute left-1/2 top-[41%] h-24 w-48 -translate-x-1/2 opacity-30 mix-blend-screen" style={{ background: "radial-gradient(closest-side, #2fd68b88, transparent)" }} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[14%] px-[clamp(20px,5vw,80px)] text-center">
        <h2 className="font-display text-[clamp(44px,7.5vw,132px)] uppercase leading-[.95] text-paper">{words.map((w, i) => <span key={i} className="inline-block overflow-hidden pb-[.08em] align-bottom"><span className="pt-w inline-block">{w}&nbsp;</span></span>)}</h2>
        <p className="pt-meta mt-5 font-mono text-[11px] uppercase tracking-[.4em] text-emerald">70 steps · 5 parts · 18 December 2026</p>
      </div>
    </section>
  );
}

/** Rolling titles: three tilted bands of posters that drift on their own and speed up as you scroll. */
export function PosterWall() {
  const root = useRef<HTMLDivElement>(null); const set = useStore(s => s.set);
  const pool = TITLES.filter(t => t.poster && t.part !== "side");
  const rows = [0, 1, 2].map(r => pool.filter((_, i) => i % 3 === r));
  useGSAP(() => {
    if (reducedMotion()) return;
    gsap.utils.toArray<HTMLElement>(".pw-band").forEach((row, i) =>
      gsap.fromTo(row, { xPercent: i % 2 ? -12 : 4 }, { xPercent: i % 2 ? 4 : -12, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: .6 } }));
  }, { scope: root });
  const size = ["w-[clamp(120px,13vw,200px)]", "w-[clamp(90px,9vw,140px)]", "w-[clamp(110px,11vw,170px)]"];
  return (
    <section ref={root} aria-label="Every title on the road" className="relative overflow-hidden bg-void py-24">
      <div className="-rotate-[5deg] scale-110 space-y-5">
        {rows.map((r, i) => <div key={i} className="pw-band will-change-transform">
          <div className="flex w-max gap-4" style={{ animation: `pw ${70 + i * 18}s linear infinite ${i % 2 ? "reverse" : ""}` }}>
            {[...r, ...r].map((t, k) => <button key={t.id + k} onClick={() => set({ open: t.id })} aria-label={t.t} tabIndex={k >= r.length ? -1 : 0}
              className={`group relative ${size[i]} shrink-0 overflow-hidden rounded-xl ring-1 ring-white/5 transition duration-500 hover:-translate-y-2 hover:ring-emerald/60`}>
              <img src={img(t.poster, "w342")!} alt="" loading="lazy" className="aspect-[2/3] w-full object-cover brightness-[.6] saturate-[.8] transition duration-500 group-hover:brightness-110 group-hover:saturate-100" />
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black to-transparent p-2 text-left text-[11px] leading-tight text-paper transition duration-500 group-hover:translate-y-0">{t.t}</span>
            </button>)}
          </div>
        </div>)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-[16vw] bg-gradient-to-r from-void to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[16vw] bg-gradient-to-l from-void to-transparent" />
      <style>{`@keyframes pw{from{transform:translateX(0)}to{transform:translateX(-50%)}}.pw-band:hover>div{animation-play-state:paused}`}</style>
    </section>
  );
}
