/* Asset + metadata pipeline. Runs locally (never in the browser), so the key stays private.
   Usage:  TMDB_TOKEN=<v4 read access token> npm run assets      (or put it in .env)
   Writes: src/data/tmdb.json  (verified runtime, episodes, images, trailers, providers)
           public/asset-manifest.json (provenance registry for every image)
   TMDB terms: free for non-commercial use with attribution. Images are hot-linked from
   image.tmdb.org as TMDB permits; nothing is re-hosted. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { PRODUCTIONS } from "../src/data/productions.ts";
import { CHARACTERS } from "../src/data/lore.ts";

if (existsSync(".env")) for (const l of readFileSync(".env", "utf8").split("\n")) { const m = l.match(/^\s*(\w+)\s*=\s*(.*)\s*$/); if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, ""); }
const TOKEN = process.env.TMDB_TOKEN; const KEY = process.env.TMDB_API_KEY;
if (!TOKEN && !KEY) { console.error("Missing TMDB_TOKEN. See README → 'Imagery'."); process.exit(1); }

const api = async (path: string, q: Record<string, string | number> = {}) => {
  const u = new URL("https://api.themoviedb.org/3" + path); Object.entries(q).forEach(([k, v]) => u.searchParams.set(k, String(v))); if (!TOKEN) u.searchParams.set("api_key", KEY!);
  for (let i = 0; i < 4; i++) {
    const r = await fetch(u, { headers: TOKEN ? { Authorization: `Bearer ${TOKEN}`, accept: "application/json" } : { accept: "application/json" } });
    if (r.status === 429) { await new Promise(s => setTimeout(s, 1500)); continue; }
    if (!r.ok) throw new Error(`${r.status} ${path}`); return r.json();
  }
  throw new Error("rate limited " + path);
};
const QUERY: Record<string, string> = { "daredevil-s1": "Marvel's Daredevil", "daredevil-s2": "Marvel's Daredevil", "daredevil-s3": "Marvel's Daredevil",
  "jessica-jones-s1": "Marvel's Jessica Jones", "punisher-s1": "Marvel's The Punisher", "punisher-s2": "Marvel's The Punisher", "hawkeye": "Hawkeye", "hawkeye-finale": "Hawkeye", "punisher-olk": "The Punisher: One Last Kill", "daredevil-ba-s1": "Daredevil: Born Again", "daredevil-ba-s2": "Daredevil: Born Again",
  "what-if-s1": "What If...?", "what-if-s2": "What If...?", "what-if-s3": "What If...?", "loki-s1": "Loki", "loki-s2": "Loki", "fns-spidey": "Your Friendly Neighborhood Spider-Man" };
const SERIES_YEAR: Record<string, number> = { "daredevil-s2": 2015, "daredevil-s3": 2015, "punisher-s2": 2017, "loki-s2": 2021, "what-if-s2": 2021, "what-if-s3": 2021, "daredevil-ba-s2": 2025 };

type Img = { file_path: string; width: number; height: number; iso_639_1: string | null; vote_average: number };
const manifest: any[] = []; const out: any = { fetchedAt: new Date().toISOString(), items: {}, people: {}, doomsday: null };
const rec = (file: string | null, w: number, h: number, usage: string, subject: string) => file && manifest.push({
  url: `https://image.tmdb.org/t/p/original${file}`, width: w, height: h, usage, subject, source: "TMDB (themoviedb.org)", license: "TMDB API terms — non-commercial use with attribution; rights remain with studios" });
const pickBackdrops = (imgs: Img[]) => imgs.sort((a, b) => (a.iso_639_1 === null ? -1 : 0) - (b.iso_639_1 === null ? -1 : 0) || b.vote_average - a.vote_average).slice(0, 10);

for (const p of PRODUCTIONS) {
  try {
    const q = QUERY[p.id] ?? p.t.replace(/ — Season \d+$/, "");
    const yr = SERIES_YEAR[p.id] ?? p.y;
    let type: "movie" | "tv" = p.tmdbType;
    let s = await api(`/search/${type}`, type === "tv" ? { query: q, first_air_date_year: yr } : { query: q, year: yr, primary_release_year: yr });
    if (!s.results?.length) { type = type === "tv" ? "movie" : "tv"; s = await api(`/search/${type}`, { query: q }); } // specials can be filed either way
    const hit = s.results?.[0]; if (!hit) { console.warn("× no match", p.id); continue; }
    const det = await api(`/${type}/${hit.id}`, { append_to_response: "images,videos,watch/providers,external_ids", include_image_language: "en,null" });
    const item: any = { tmdbId: hit.id, tmdbTitle: det.title ?? det.name, poster: det.poster_path, backdrop: det.backdrop_path,
      backdrops: pickBackdrops(det.images?.backdrops ?? []).map((i: Img) => i.file_path),
      imdb: det.external_ids?.imdb_id ?? det.imdb_id ?? null,
      trailer: (det.videos?.results ?? []).find((v: any) => v.site === "YouTube" && v.type === "Trailer" && v.official)?.key
        ?? (det.videos?.results ?? []).find((v: any) => v.site === "YouTube" && v.type === "Trailer")?.key ?? null,
      providers: Object.fromEntries(Object.entries(det["watch/providers"]?.results ?? {}).map(([cc, v]: any) => [cc, { link: v.link, flat: (v.flatrate ?? []).map((x: any) => x.provider_name), rent: (v.rent ?? []).slice(0, 3).map((x: any) => x.provider_name) }])),
      overview: det.overview };
    if (type === "movie") { item.rt = det.runtime || null; item.date = det.release_date || null; }
    else if (p.tmdbType === "movie") { item.rt = det.episode_run_time?.[0] ?? null; item.date = det.first_air_date || null; }
    else {
      const season = await api(`/tv/${hit.id}/season/${p.season ?? 1}`);
      const eps = season.episodes.filter((e: any) => !p.epRange || (e.episode_number >= p.epRange[0] && e.episode_number <= p.epRange[1]));
      item.date = eps[0]?.air_date ?? season.air_date ?? null; if (season.overview) item.overview = season.overview;
      item.epList = eps.map((e: any) => ({ n: e.episode_number, name: e.name, rt: e.runtime ?? null, still: e.still_path }));
      item.ep = item.epList.length; item.rt = item.epList.reduce((a: number, e: any) => a + (e.rt ?? 0), 0) || null;
      if (season.poster_path) item.poster = season.poster_path;
    }
    const pi = det.images?.posters?.find((i: Img) => i.file_path === item.poster);
    rec(item.poster, pi?.width ?? 2000, pi?.height ?? 3000, "poster", p.t);
    item.backdrops.forEach((f: string) => { const b = det.images.backdrops.find((i: Img) => i.file_path === f); rec(f, b.width, b.height, "backdrop", p.t); });
    out.items[p.id] = item; console.log("✓", p.id, "→", item.tmdbTitle, item.rt, "min");
  } catch (e) { console.warn("×", p.id, (e as Error).message); }
}
for (const c of CHARACTERS as any[]) {
  for (const actor of c.a.split(" / ")) {
    if (out.people[actor]) continue;
    const s = await api("/search/person", { query: actor }); const hit = s.results?.[0];
    if (hit?.profile_path) { out.people[actor] = hit.profile_path; rec(hit.profile_path, 1000, 1500, "actor portrait", actor); }
  }
}
const ds = (await api("/search/movie", { query: "Avengers: Doomsday", year: 2026 })).results?.[0];
if (ds) { const det = await api(`/movie/${ds.id}`, { append_to_response: "images,videos", include_image_language: "en,null" });
  out.doomsday = { tmdbId: ds.id, poster: det.poster_path, posters: (det.images?.posters ?? []).slice(0, 6).map((i: Img) => i.file_path),
    backdrops: pickBackdrops(det.images?.backdrops ?? []).map((i: Img) => i.file_path),
    videos: (det.videos?.results ?? []).filter((v: any) => v.site === "YouTube").map((v: any) => ({ key: v.key, name: v.name, type: v.type, date: v.published_at })) };
  out.doomsday.backdrops.forEach((f: string) => rec(f, 3840, 2160, "hero backdrop", "Avengers: Doomsday")); }

writeFileSync("src/data/tmdb.json", JSON.stringify(out, null, 1));
writeFileSync("public/asset-manifest.json", JSON.stringify({ generated: out.fetchedAt, count: manifest.length, assets: manifest }, null, 1));
console.log(`\nDone: ${Object.keys(out.items).length}/${PRODUCTIONS.length} titles, ${manifest.length} images.`);
