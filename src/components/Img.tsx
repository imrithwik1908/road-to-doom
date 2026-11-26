import { useState } from "react";
import { img, srcset, type Title } from "../lib/catalog";
import { THEMES, UNIVERSES } from "../data/productions";

/** TMDB image with a designed fallback (used until `npm run assets` has run, or if an image fails). */
export function Poster({ t, className = "", sizes = "(max-width:768px) 40vw, 220px", eager = false }: { t: Title; className?: string; sizes?: string; eager?: boolean }) {
  const [err, setErr] = useState(false);
  const th = THEMES[t.theme] ?? THEMES.avengers;
  if (t.poster && !err)
    return <img src={img(t.poster, "w500")!} srcSet={srcset(t.poster, "poster")} sizes={sizes} alt={`${t.t} poster`} loading={eager ? "eager" : "lazy"} decoding="async"
      onError={() => setErr(true)} className={`aspect-[2/3] w-full rounded-xl object-cover ${className}`} />;
  return (
    <div role="img" aria-label={`${t.t} — poster unavailable`} className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl ${className}`}
      style={{ background: `radial-gradient(120% 80% at 70% 10%, ${th.a}55, transparent 55%), linear-gradient(170deg, ${th.b}, #000 80%)` }}>
      <div className="absolute inset-0 opacity-30" style={{ background: `repeating-linear-gradient(115deg, transparent 0 18px, ${th.a}22 18px 19px)` }} />
      <div className="absolute inset-x-3 top-3 kicker !text-[8px]" style={{ color: th.a }}>{UNIVERSES[t.u].short}</div>
      <div className="absolute inset-x-3 bottom-3">
        <div className="text-[clamp(14px,1.6vw,22px)] uppercase leading-[.9]" style={{ fontFamily: th.font, color: th.ink }}>{t.t}</div>
        <div className="mt-1 font-mono text-[10px] opacity-70">{t.y}</div>
      </div>
    </div>
  );
}

export function Backdrop({ path, alt = "", className = "", eager = false, blur = false }: { path: string | null; alt?: string; className?: string; eager?: boolean; blur?: boolean }) {
  const [err, setErr] = useState(false);
  if (!path || err) return null;
  return <img src={img(path, "w1280")!} srcSet={srcset(path, "backdrop")} sizes="100vw" alt={alt} loading={eager ? "eager" : "lazy"} decoding="async"
    onError={() => setErr(true)} className={`h-full w-full object-cover ${blur ? "spoiler-blur" : ""} ${className}`} />;
}
