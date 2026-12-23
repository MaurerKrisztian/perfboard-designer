import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "../style.css";
import "./moderate.css";
import {ModeratePage} from "./ModeratePage";

// The moderation page's entrypoint (moderate/index.html loads it).
const root = document.getElementById("root");
if (!root) throw new Error("moderate/index.html has no #root to show the page in.");
createRoot(root).render(
  <StrictMode>
    <ModeratePage/>
  </StrictMode>,
);
