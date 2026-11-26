import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
scrollTo(0, 0);
createRoot(document.getElementById("root")!).render(<App />);
