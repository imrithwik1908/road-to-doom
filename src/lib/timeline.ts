// Layout of the Sacred Timeline map along time (pure math, no three.js — shared by the page and the 3D scene).
import { TITLES } from "./catalog";
import type { UniKey } from "../data/productions";

export const SP = 1.35; // world units between consecutive productions
export const ORDERED = [...TITLES].sort((a, b) => a.d.localeCompare(b.d));
export const X0 = -(ORDERED.length * SP) / 2;
export const XOF: Record<string, number> = Object.fromEntries(ORDERED.map((t, i) => [t.id, X0 + i * SP]));
export const DOOMX = X0 + ORDERED.length * SP + 9;
export const XMIN = X0 - 8;
export const SPAN = (() => { const m = {} as Record<UniKey, [number, number]>; ORDERED.forEach(t => { const x = XOF[t.id]; const r = (m[t.u] ??= [x, x]); r[0] = Math.min(r[0], x); r[1] = Math.max(r[1], x); }); return m; })();
export const branchMid = (u: UniKey) => (SPAN[u][0] + SPAN[u][1]) / 2;
export const toX = (t: number) => XMIN + 6 + t * (DOOMX - XMIN - 6);
export const toT = (x: number) => (x - XMIN - 6) / (DOOMX - XMIN - 6);
/** the year being shown at scrub position t */
export const yearAt = (t: number) => { const i = Math.round((toX(t) - X0) / SP); return i >= ORDERED.length ? 2026 : ORDERED[Math.max(0, i)].y; };
