// Merges the hand-curated dataset with TMDB-verified metadata (src/data/tmdb.json).
import { PRODUCTIONS, type Production } from "../data/productions";
import TM from "../data/tmdb.json";
import { FALLBACK_RT } from "./logic";

export interface Ep { n: number; name: string; rt: number | null; still?: string | null }
export interface Title extends Production {
  poster: string | null; backdrop: string | null; backdrops: string[]; trailer: string | null; imdb: string | null;
  providers: Record<string, { link: string; flat: string[]; rent: string[] }>; epList: Ep[]; verified: boolean; tmdbId?: number;
}
const T = TM as any;
export const HAS_TMDB = !!T.fetchedAt;
export const FETCHED_AT: string | null = T.fetchedAt;
export const DOOMSDAY = T.doomsday as null | { poster: string; posters: string[]; backdrops: string[]; videos: { key: string; name: string; type: string; date: string }[] };
export const PEOPLE: Record<string, string> = T.people ?? {};

// Manual corrections where TMDB lists a non-theatrical cut (documented in README).
const RT_OVERRIDE: Record<string, number> = { ff2005: 106 };
export const TITLES: Title[] = PRODUCTIONS.map(p => {
  const t = T.items?.[p.id] ? { ...T.items[p.id], ...(RT_OVERRIDE[p.id] ? { rt: RT_OVERRIDE[p.id] } : {}) } : undefined;
  const epCount = t?.ep ?? p.ep ?? 0;
  const epList: Ep[] = t?.epList ?? Array.from({ length: epCount }, (_, i) => ({ n: i + 1, name: `Episode ${i + 1}`, rt: null }));
  const d = t?.date && /^\d{4}-\d\d-\d\d$/.test(t.date) ? t.date : p.d;
  return { ...p, d, y: +d.slice(0, 4), syn: t?.overview || p.syn, rt: t?.rt ?? p.rt, ep: epCount || undefined, poster: t?.poster ?? null, backdrop: t?.backdrops?.[0] ?? t?.backdrop ?? null,
    backdrops: t?.backdrops ?? [], trailer: t?.trailer ?? null, imdb: t?.imdb ?? null, providers: t?.providers ?? {}, epList, verified: !!t?.rt, tmdbId: t?.tmdbId };
});
export const TITLE = Object.fromEntries(TITLES.map(t => [t.id, t])) as Record<string, Title>;

export const img = (path: string | null | undefined, size: "w185" | "w342" | "w500" | "w780" | "w1280" | "original" = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
export const srcset = (path: string | null, kind: "poster" | "backdrop") => !path ? undefined :
  kind === "poster" ? `${img(path, "w185")} 185w, ${img(path, "w342")} 342w, ${img(path, "w500")} 500w, ${img(path, "w780")} 780w`
                    : `${img(path, "w780")} 780w, ${img(path, "w1280")} 1280w, ${img(path, "original")} 2400w`;

export const runtime = (t: Title) => t.rt ?? FALLBACK_RT;
export const epRuntime = (t: Title, n: number) => t.epList.find(e => e.n === n)?.rt ?? (t.ep ? Math.round(runtime(t) / t.ep) : 0);
/** remaining minutes given watched set + per-episode progress */
export const remaining = (t: Title, watched: Set<string>, eps: Record<string, number[]>) => {
  if (watched.has(t.id)) return 0;
  if (t.k === "Series" && t.ep) { const done = new Set(eps[t.id] ?? []); return t.epList.filter(e => !done.has(e.n)).reduce((a, e) => a + epRuntime(t, e.n), 0); }
  return runtime(t);
};
export const inPath = (pathId: number) => TITLES.filter(t => t.path <= pathId);
