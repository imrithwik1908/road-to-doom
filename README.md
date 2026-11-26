# DOOMSDAY — The Road to Doom

An unofficial, non-commercial fan experience for *Avengers: Doomsday*, released 18 December 2026. It isn't affiliated with Marvel, Disney or Sony. It uses the TMDB API but isn't endorsed or certified by TMDB.

## Run
```bash
npm install
npm run assets      # fetch verified metadata and imagery from TMDB (needs .env, see below)
npm run dev         # http://localhost:5199
npm test            # Vitest unit tests (18)
npm run test:e2e    # Playwright, desktop + Pixel 7 (16)
npm run build       # static output in dist/
```

## Deploy (free)
`dist/` is a static site, so any free static host works: Vercel, Netlify, Cloudflare Pages or GitHub Pages.
- Build command: `npm run build`. Output folder: `dist`.
- The TMDB key is used only by `scripts/fetch-tmdb.ts` at build time. It never ships to the browser.
- Images hot-link to `image.tmdb.org`, which TMDB permits.

## Imagery
1. Create a free account at themoviedb.org.
2. Go to Settings → API and copy either key.
3. Copy `.env.example` to `.env` and set `TMDB_TOKEN` (v4 read token) or `TMDB_API_KEY` (v3).
4. Run `npm run assets`. It writes:
   - `src/data/tmdb.json`: runtimes, per-episode lists, posters, backdrops, trailers, IMDb ids and streaming providers by region (JustWatch data via TMDB).
   - `public/asset-manifest.json`: provenance, dimensions and usage for every image (469 at last fetch).

Re-run the script whenever you want fresher data.

**Couldn't be sourced legally:**
- **Comic covers.** Marvel's public developer API was retired, and covers aren't licensed for reuse. The Doom reading order uses original halftone panels that link to Marvel.com.
- **Character artwork.** Character art isn't available from TMDB, so the roster uses the actors' TMDB profile portraits set against the backdrop of each character's latest film.

## Architecture
| Area | Files |
|---|---|
| Content, curated by hand | `src/data/productions.ts` (87 titles), `lore.ts` (cast, intel, comics), `config.ts` (release date) |
| Verified metadata | `src/data/tmdb.json`, merged in `src/lib/catalog.ts`. `RT_OVERRIDE` corrects non-theatrical runtimes, e.g. Fantastic Four (2005), where TMDB lists the extended cut. |
| Pure logic (tested) | `src/lib/logic.ts`: countdown, scheduler, ICS export, spoiler gate |
| State | `src/store.ts` (Zustand, persisted to localStorage `road-to-doom:v2`) |
| WebGL | `src/three/DoomScene.tsx` (fog and god-ray shader, fracture, embers, forged mask), `MultiverseScene.tsx` (R3F universe clusters, flowing-energy tube shader, incursion pulse, camera flights) |
| Motion | GSAP ScrollTrigger (hero parallax, Latveria clip reveals, pinned horizontal Legacy), Motion (shared-element posters, digit springs, FLIP library, overlays), Lenis smooth scroll |
| Audio | `src/lib/score.ts` (intro score) and `src/lib/audio.ts`: an original tick–tock clock locked to real seconds, started from the Enter gate. `src/lib/audio.ts`: original WebAudio synthesis with a mood per chapter. Off by default, with persistent mute and volume. |

**Performance**
- The 3D scenes are lazy-loaded chunks and pause when off-screen.
- Particle counts and DPR follow the Graphics setting (Cinematic, Balanced or Performance), which is auto-detected from the device.
- Reduced motion turns off Lenis, the pinning and the intro.
- Without WebGL, the multiverse falls back to an accessible list.

## Roadmap methodology
Every title gets one of six ratings:
- **Essential** (path 1): establishes a Marvel-announced Doomsday character's current status, or the multiverse mechanics the film builds on. Seven titles qualify.
- **Highly recommended, Recommended, Optional, Completionist:** decreasing narrative value.
- **Not recommended** (30 titles): reviewed and excluded, each with a written reason.

Paths build on each other. The tests enforce that every Essential title is in path 1 and that each path is strictly larger than the one before.

## Updating content
- **Release date:** edit `src/data/config.ts`.
- **News:** add an `INTEL` entry with its date and source in `lore.ts`.
- **Cast:** set the character's `s` field to `confirmed`, `unconfirmed` or `speculative`.
- **New title:** add a row to `productions.ts`, then run `npm run assets` and `npm test`.

## Sources
- Release date: TechRadar, Rotten Tomatoes and GamesRadar, verified 2026-11-25.
- Cast: Marvel's March 2025 livestream, plus Marvel's December 2025 teaser confirming Chris Evans as Steve Rogers (https://www.marvel.com/articles/movies/avengers-doomsday-teaser-trailer).
- Metadata: TMDB.

## Known limitations
- The news archive is curated by hand.
- Streaming availability is whatever TMDB/JustWatch reported at fetch time.
- The `three` chunk is about 440 KB gzipped, but it's only loaded once a 3D scene is needed.
- Playwright clicks the planner's export button through `dispatchEvent` on mobile, because animating content shifts the layout while the click is attempted.

## Intro voice line (optional)
The intro leaves a dark, near-silent beat after the static shock on the R for Doom's line. If you place
an audio clip at `public/audio/doom-voice.mp3`, it plays there, in sync, and "Doom" lands on the green hit
about 3.5 s later (trim the clip so the word "Doom" falls at 3.5 s). No trailer audio ships with this
project; only add a clip you have the right to use.

## Profiles (local login)
The account button opens **Profiles**. Each profile (a name and an optional 4-digit PIN) has its own progress,
saved in the browser's IndexedDB database (`src/lib/localdb.ts`). Nothing is sent to a server. A new profile
starts with whatever the browser already has ticked; signing in to an existing profile merges in anything
ticked as a guest. The PIN is a convenience lock for shared devices, not real security. To move progress to
another device, use Export / Import in the Watch plan.

## Publishing (GitHub Pages)
The live site is built with `BASE=/road-to-doom/ npm run build` and the `dist/` folder is pushed to the
`gh-pages` branch, which GitHub Pages serves. To redeploy after changes, run `npm run deploy`.
