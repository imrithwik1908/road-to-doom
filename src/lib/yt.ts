/* YouTube's official IFrame Player API — the sanctioned way to play an official video inside another site.
   The player stays visible and unobstructed while it plays, as YouTube's terms require. */
type YTPlayer = { playVideo(): void; pauseVideo(): void; seekTo(s: number, allow: boolean): void; getCurrentTime(): number; getPlayerState(): number; setVolume(v: number): void; unMute(): void; mute(): void; destroy(): void };
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let api: Promise<any> | null = null;
export function loadYT(): Promise<any> {
  if (api) return api;
  api = new Promise((res, rej) => {
    if (window.YT?.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true; s.onerror = () => rej(new Error("YouTube API blocked")); document.head.appendChild(s);
    setTimeout(() => rej(new Error("YouTube API timeout")), 8000);
  });
  return api;
}
/** Create a player cued at `start` (not playing). Resolves once the player is ready. */
export async function cuePlayer(host: HTMLElement, id: string, start: number): Promise<YTPlayer> {
  const YT = await loadYT();
  return new Promise((res, rej) => {
    const p = new YT.Player(host, { videoId: id, width: "100%", height: "100%",
      playerVars: { start: Math.floor(start), controls: 0, rel: 0, playsinline: 1, disablekb: 1, iv_load_policy: 3, fs: 0, modestbranding: 1, cc_load_policy: 0 },
      events: { onReady: () => { p.setVolume(100); res(p); }, onError: () => rej(new Error("YouTube player error")) } });
    setTimeout(() => rej(new Error("YouTube player timeout")), 9000);
  });
}
export const PLAYING = 1;
