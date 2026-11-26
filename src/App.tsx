import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useStore, reducedMotion } from "./store";
import { Intro } from "./components/Intro";
import { IntroDev } from "./components/IntroDev";
const DEV_INTRO = typeof location !== "undefined" && new URLSearchParams(location.search).get("intro") === "dev";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Roadmap } from "./components/Roadmap";
import { Detail } from "./components/Detail";
import { Multiverse } from "./components/Multiverse";
import { Progress } from "./components/Progress";
import { Portal, PosterWall } from "./components/ScrollReels";
import { FanMoments, EasterEggs } from "./components/FanMoments";
import { Intel, Search, Footer } from "./components/Intel";
import { Cursor } from "./components/Cursor";
import { Clock } from "./lib/audio";
gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [ready, setReady] = useState(false); const [introPlayed] = useState(() => !useStore.getState().seenIntro); const m = useStore(s => s.motion);
  useEffect(() => { document.documentElement.classList.toggle("reduce", reducedMotion()); }, [m]);
  useEffect(() => { requestAnimationFrame(() => scrollTo(0, 0)); }, []);
  useEffect(() => { if (ready) requestAnimationFrame(() => { scrollTo(0, 0); ScrollTrigger.refresh(); }); }, [ready]);
  // returning visitors who chose sound: resume the clock on their first interaction (browsers block autoplay)
  useEffect(() => { const g = () => { if (useStore.getState().audio && !Clock.running()) Clock.start(); }; addEventListener("pointerdown", g, { once: true }); addEventListener("keydown", g, { once: true });
    return () => { removeEventListener("pointerdown", g); removeEventListener("keydown", g); }; }, []);
  return <>
    <a href="#roadmap" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:bg-emerald focus:p-3 focus:text-black">Skip to roadmap</a>
    {DEV_INTRO ? <IntroDev /> : !ready && <Intro onDone={() => setReady(true)} />}
    <Cursor />
    <Nav />
    <main>
      <Hero ready={ready} introPlayed={introPlayed} /><Portal /><PosterWall /><Roadmap /><Multiverse /><Progress /><FanMoments /><Intel />
    </main>
    <Footer /><Detail /><Search /><EasterEggs />
    <div className="grain" aria-hidden />
  </>;
}
