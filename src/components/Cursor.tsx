import { useEffect, useRef } from "react";
/** A quiet cursor: one small dot that follows the pointer exactly (no lag, no ring) and softly swells
    over anything clickable. Inverts against what's beneath it so it never disappears. Desktop only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const mv = (e: PointerEvent) => { const d = dot.current; if (!d) return; d.style.translate = `${e.clientX}px ${e.clientY}px`;
      d.dataset.big = (e.target as Element)?.closest?.("a,button,select,input,label,[role=button],[role=tab]") ? "1" : ""; d.style.opacity = "1"; };
    const out = () => { if (dot.current) dot.current.style.opacity = "0"; };
    addEventListener("pointermove", mv, { passive: true }); document.addEventListener("pointerleave", out);
    return () => { removeEventListener("pointermove", mv); document.removeEventListener("pointerleave", out); document.documentElement.classList.remove("has-cursor"); };
  }, []);
  return <div ref={dot} aria-hidden className="cursor-dot pointer-events-none fixed left-0 top-0 z-[300] hidden opacity-0 [@media(hover:hover)]:block" />;
}
