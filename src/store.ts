import { create } from "zustand";
import { persist } from "zustand/middleware";
import { TITLE } from "./lib/catalog";

export type Quality = "cinematic" | "balanced" | "performance";
export interface State {
  watched: string[]; log: Record<string, number>; eps: Record<string, number[]>; spoil: 0 | 1 | 2; path: number; order: "narrative" | "release" | "chrono";
  char: string; quality: Quality; motion: "auto" | "reduce" | "full"; audio: boolean; volume: number; seenIntro: boolean; region: string;
  planner: { hours: number; days: number[]; rewatch: boolean; buffer: number };
  open: string | null; navOpen: boolean; searchOpen: boolean;
  set: (p: Partial<State>) => void;
  toggleWatched: (id: string) => void;
  toggleEp: (id: string, n: number) => void;
  isDone: (id: string) => boolean;
}
const guessQuality = (): Quality => {
  if (typeof navigator === "undefined") return "balanced";
  const mem = (navigator as any).deviceMemory ?? 8, cores = navigator.hardwareConcurrency ?? 8, mobile = matchMedia("(max-width: 760px)").matches;
  return mobile || mem <= 4 || cores <= 4 ? "performance" : cores >= 8 ? "cinematic" : "balanced";
};
const region = () => (typeof navigator !== "undefined" ? (navigator.language.split("-")[1] ?? "US").toUpperCase() : "US");

export const useStore = create<State>()(persist((set, get) => ({
  watched: [], log: {}, eps: {}, spoil: 0, path: 2, order: "narrative", char: "", quality: guessQuality(), motion: "auto", audio: false, volume: 0.5,
  seenIntro: typeof sessionStorage !== "undefined" && sessionStorage.getItem("rtd-entered") === "1", region: region(), planner: { hours: 2.5, days: [0, 1, 2, 3, 4, 5, 6], rewatch: false, buffer: 2 },
  open: null, navOpen: false, searchOpen: false,
  set: (p) => set(p),
  toggleWatched: (id) => set(s => {
    const w = new Set(s.watched); const on = !w.has(id); on ? w.add(id) : w.delete(id);
    const t = TITLE[id]; const eps = { ...s.eps }; if (t?.k === "Series" && t.ep) eps[id] = on ? t.epList.map(e => e.n) : [];
    const log = { ...s.log }; on ? (log[id] = Date.now()) : delete log[id];
    return { watched: [...w], eps, log };
  }),
  toggleEp: (id, n) => set(s => {
    const cur = new Set(s.eps[id] ?? []); cur.has(n) ? cur.delete(n) : cur.add(n);
    const t = TITLE[id]; const w = new Set(s.watched); const full = !!t.ep && cur.size >= t.ep; full ? w.add(id) : w.delete(id);
    const log = { ...s.log }; full ? (log[id] ??= Date.now()) : delete log[id];
    return { eps: { ...s.eps, [id]: [...cur].sort((a, b) => a - b) }, watched: [...w], log };
  }),
  isDone: (id) => get().watched.includes(id),
}), { name: "road-to-doom:v2", merge: (p, c) => ({ ...c, ...(p as object), seenIntro: c.seenIntro }), partialize: ({ open, navOpen, searchOpen, seenIntro, set, toggleWatched, toggleEp, isDone, ...rest }) => rest }));

export const reducedMotion = () => {
  const m = useStore.getState().motion;
  return m === "reduce" || (m === "auto" && typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
};
