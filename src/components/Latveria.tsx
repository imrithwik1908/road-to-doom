import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { reducedMotion } from "../store";
import { TITLE, DOOMSDAY, img } from "../lib/catalog";
import { DOOM_COMICS } from "../data/lore";
gsap.registerPlugin(ScrollTrigger);

const CH = [
  { k: "I", h: "The Boy from Haasenstadt", tag: "Comic continuity", img: () => TITLE["ff2005"]?.backdrops[1] ?? TITLE["ff2005"]?.backdrop,
    p: "Victor von Doom was born to a Romani family in the kingdom of Latveria. His mother, a sorceress, died bargaining with the demon Mephisto; his father died fleeing the Baron's soldiers. Victor inherited her hidden books of magic — and a hatred of anyone who held power over him." },
  { k: "II", h: "The Mind", tag: "Comic continuity", img: () => TITLE["ff2015"]?.backdrop,
    p: "At Empire State University he met Reed Richards. A machine to reach the netherworld — to reach his mother — exploded. Victor blamed Reed rather than his own calculation, and sealed a forged mask to his face while it was still red-hot. Time machines, Doombots, armor that rivals any Stark design: few minds on Earth are his equal." },
  { k: "III", h: "The Sorcerer", tag: "Comic continuity", img: () => TITLE["mom"]?.backdrops[1] ?? TITLE["mom"]?.backdrop,
    p: "Unlike almost any rival, Doom fuses science with sorcery. He has descended into Hell each year to fight for his mother's soul, and in recent comics he has held the title of Sorcerer Supreme." },
  { k: "IV", h: "Reed Richards", tag: "Comic continuity", img: () => TITLE["first-steps"]?.backdrops[1] ?? TITLE["first-steps"]?.backdrop,
    p: "The rivalry is the spine of Doom. Reed is everything Victor believes he should be — and Reed's humility makes it unbearable. Yet he is godfather to Reed and Sue's daughter Valeria. His enmity is intimate, almost respectful." },
  { k: "V", h: "God Emperor", tag: "Comic continuity", img: () => TITLE["loki-s2"]?.backdrops[1] ?? TITLE["loki-s2"]?.backdrop,
    p: "In Secret Wars (2015) the multiverse dies through incursions — universes colliding. Doom salvages the fragments into Battleworld and rules it as God. A villain who genuinely saves reality, and cannot bear that Reed might have done it better." },
  { k: "VI", h: "Arrival", tag: "Officially confirmed", img: () => DOOMSDAY?.backdrops[1] ?? DOOMSDAY?.backdrops[0],
    p: "Robert Downey Jr. plays Victor von Doom in Avengers: Doomsday, revealed at San Diego Comic-Con in July 2024 alongside the return of directors Joe and Anthony Russo. Release: 18 December 2026; Avengers: Secret Wars follows on 17 December 2027. How closely the films adapt the comics has not been stated." },
];

export function Latveria() {
  const root = useRef<HTMLDivElement>(null); const [i, setI] = useState(0);
  useGSAP(() => { if (reducedMotion()) return;
    gsap.from(".lt-panel", { y: 60, opacity: 0, stagger: .06, duration: .8, ease: "power3.out", scrollTrigger: { trigger: ".lt-panels", start: "top 85%" } }); }, { scope: root });
  useEffect(() => { if (reducedMotion()) return; const el = root.current?.querySelector(`.lt-ch[data-i="${i}"]`); if (!el) return;
    gsap.fromTo(el.querySelector(".lt-img"), { clipPath: "inset(45% 0 45% 0)", scale: 1.2 }, { clipPath: "inset(0% 0 0% 0)", scale: 1, duration: 1.1, ease: "expo.out" });
    gsap.fromTo(el.querySelectorAll(".lt-t"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .6, ease: "power3.out" }); }, [i]);
  return (
    <section id="latveria" data-chapter="Latveria" data-mood="doom" aria-labelledby="lt-title" className="relative bg-[#020403]">
      <div ref={root}>
        <div className="lt-stage relative h-[min(92svh,820px)] min-h-[560px] overflow-hidden">
          {/* gothic arch matte */}
          <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <path fill="#020403" fillOpacity=".92" d="M0 0h1600v900H0Z M1520 900V380C1520 170 1190 40 800 30 410 40 80 170 80 380V900Z" fillRule="evenodd" />
            <path fill="none" stroke="#2fd68b" strokeOpacity=".35" d="M80 900V380C80 170 410 40 800 30 1190 40 1520 170 1520 380V900" />
          </svg>
          {CH.map((c, k) => { const src = c.img(); const conf = c.tag === "Officially confirmed"; const i0 = k === 0;
            return <article key={c.k} data-i={k} className="lt-ch absolute inset-0 transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0, pointerEvents: k === i ? "auto" : "none" }} aria-hidden={k !== i} aria-label={c.h}>
              <div className="lt-img absolute inset-0 will-change-transform">{src && <img src={img(src, "w1280")!} alt="" loading="lazy" className="h-full w-full object-cover" style={{ filter: "grayscale(.7) contrast(1.2) brightness(.55)" }} />}
                <div className="absolute inset-0 mix-blend-color" style={{ background: "#0d5c3e" }} /></div>
              <div className="absolute inset-0 bg-[linear-gradient(90deg,#020403f2_0%,#020403b0_45%,transparent_80%)]" />
              <div className="relative z-20 flex h-full flex-col justify-center px-[clamp(28px,9vw,160px)]">
                <p className="lt-t font-mono text-[11px] uppercase tracking-[.3em] text-gold">{i0 ? "Chapter 03 · Sovereign territory" : `${c.k} / VI`}</p>
                <h2 id={i0 ? "lt-title" : undefined} className="lt-t mt-3 max-w-[14ch] font-serif text-[clamp(44px,6.5vw,112px)] font-bold leading-[.95]"><span className="metal">{i0 ? "Victor von Doom" : c.h}</span></h2>
                <span className={`lt-t mt-5 inline-block self-start rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${conf ? "border-emerald text-emerald" : "border-gold/60 text-gold"}`}>{c.tag}</span>
                <p className="lt-t mt-4 max-w-[52ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-silver">{i0 ? "Scientist. Sorcerer. Monarch. The man who believes he alone can save everything — and that everything should therefore belong to him. " + c.p : c.p}</p>
              </div>
            </article>; })}
          <div role="tablist" aria-label="Doom chapters" className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 flex-wrap justify-center gap-2">{CH.map((c, k) => <button key={c.k} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${k === i ? "border-emerald bg-emerald text-black" : "border-white/20 text-silver hover:border-white"}`}>{k === 0 ? "Doom" : c.h}</button>)}</div>
        </div>
        <div className="lt-panels px-[clamp(20px,5vw,72px)] py-20">
          <div className="flex flex-wrap items-end justify-between gap-4"><h3 className="font-serif text-[clamp(34px,4vw,60px)] font-bold">The Doom reading order</h3>
            <p className="max-w-[52ch] font-mono text-[11px] text-mute">Comic continuity, separate from the films. Cover art isn't licensed for reuse (Marvel's public API was retired), so each book is an original panel linking to Marvel.com.</p></div>
          <ol className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4 scroll-hide">
            {[4, 0, 1, 2, 3, 5, 6, 7].map((k, i) => { const c = DOOM_COMICS[k];
              return <li key={c.t + c.y} className="lt-panel group relative aspect-[3/4] w-[min(64vw,250px)] shrink-0 snap-start overflow-hidden border-[3px] border-black bg-[#0b2a1e] p-5 shadow-[6px_6px_0_#000] transition-transform duration-500 hover:-translate-y-2 hover:rotate-[-1deg]">
                <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(#2fd68b 1.2px, transparent 1.4px)", backgroundSize: "9px 9px" }} />
                <div className="absolute inset-0 bg-[linear-gradient(160deg,transparent_35%,#020403f0)]" />
                <div className="relative flex h-full flex-col"><span className="font-mono text-[11px] text-gold">№{i + 1} · {c.y}</span>
                  <a href={`https://www.marvel.com/search?query=${encodeURIComponent(c.t)}`} target="_blank" rel="noopener" className="mt-auto block font-display text-[26px] uppercase leading-[.95] group-hover:text-emerald">{c.t}</a>
                  <span className="mt-2 text-[12px] text-silver">{c.by}</span><p className="mt-2 text-[12.5px] leading-snug text-paper/80">{c.why}</p></div>
              </li>; })}
          </ol>
        </div>
      </div>
    </section>
  );
}
