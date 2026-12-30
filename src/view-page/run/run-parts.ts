import {SCREENS} from "../../parts/screens";
import type {SimulationCircuit} from "../../simulation";
import {drawScreen} from "../../simulation-view";
import {element} from "./elements";
import {lineToSend} from "./run-programs";
import type {RunningCircuit} from "./running-circuit";

// What some of the running circuit's parts have besides their controls and a line of words: a display's
// picture, and whoever is at the other end of one that talks to someone, a phone or a mobile network.

// The last of what was said, in lines.
const SAID = 60;

/** What a display shows, as wide as there's room, redrawn at each of the screen's frames. */
export function screenView(run: RunningCircuit, circuit: SimulationCircuit, screen: number): {element: HTMLElement; draw: () => void} | undefined {
  const {part, behind, columns, rows} = circuit.screens[screen];
  const {ref, name, definitionId = ""} = circuit.parts[part];
  const look = SCREENS[definitionId];
  if (!look) return undefined;
  const canvas = element("canvas", "view-run-display");
  canvas.style.aspectRatio = `${look.width} / ${look.height}`;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", `What ${ref} (${name}) shows`);
  const light = circuit.lights.findIndex(item => item.part === part && item.id === behind);
  let shown: unknown;
  return {
    element: canvas,
    draw: () => {
      const {frame} = run.played.runner, ctx = canvas.getContext("2d");
      const picture = frame?.screens[screen], width = Math.round(canvas.clientWidth * devicePixelRatio);
      if (!frame || !ctx || !picture || !width || (picture === shown && width === canvas.width)) return;
      shown = picture;
      const scale = width / look.width;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round(look.height * scale);
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawScreen(ctx, look, {columns, rows}, picture.dots, light < 0 ? 1 : frame.lights[light], scale);
    },
  };
}

/** What was said with whoever is at a part's other end, as a phone shows a chat, and a line to say more. */
export function talkView(run: RunningCircuit, circuit: SimulationCircuit, part: number): {element: HTMLElement; update: () => void} | undefined {
  const {id, talks} = circuit.parts[part];
  if (!talks) return undefined;
  const {who, hint} = talks;
  const box = element("div", "view-run-talk"), lines = element("div", "view-run-said");
  lines.setAttribute("role", "log");
  lines.setAttribute("aria-label", `${who}: what was said`);
  lines.tabIndex = 0;
  box.append(lines, lineToSend(hint, text => run.say(id, text)));
  let shown = -1;
  return {
    element: box,
    update: () => {
      const log = run.serialOf(id);
      if (log.version === shown) return;
      shown = log.version;
      lines.replaceChildren(...log.lines.length ? log.lines.slice(-SAID).map(({text, mine}) => element("p", mine ? "is-mine" : "", text || "\u00a0"))
        : [element("span", "view-note-line", `${who}: nothing has come yet`)]);
      lines.scrollTop = lines.scrollHeight;
    },
  };
}
