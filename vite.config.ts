import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
// BASE lets the site live under a subpath, e.g. GitHub Pages at /road-to-doom/
export default defineConfig({
  base: process.env.BASE ?? "/",
  plugins: [react(), tailwind()],
  build: { rollupOptions: { output: { manualChunks: (id) => id.includes("three") || id.includes("@react-three") ? "three" : id.includes("gsap") ? "gsap" : undefined } } },
  server: { port: 5199 },
  // one copy of React for everything, and the 3D libraries pre-bundled up front, so the dev server never
  // re-optimizes mid-session (which loaded a second React and crashed the page when the 3D scene mounted)
  resolve: { dedupe: ["react", "react-dom", "three"] },
  optimizeDeps: { include: ["react", "react-dom", "react-dom/client", "three", "@react-three/fiber", "@react-three/drei", "@react-three/postprocessing", "postprocessing", "motion/react", "gsap", "gsap/ScrollTrigger", "@gsap/react", "zustand", "zustand/middleware"] },
});
