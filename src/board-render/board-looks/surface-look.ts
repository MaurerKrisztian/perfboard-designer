import type {BoardAppearance} from "../../project-file/board-appearance";
import {boardMarginPx} from "../../project-file/board-size";
import {GRID_PITCH_PX, HOLE_PITCH_MM} from "../../project-file/grid";
import type {SolderedBoardType} from "../../project-file/project-file";
import {CORNER_MM, DRILL_MM, edgePadLayout, FINISHES, MOUNT_MM, mountingHoles, PAD_MM} from "../board-surface";
import type {LinearGradient, Stamp} from "../painter/painter";
import type {BoardLook} from "./board-look";
import {paintStrips} from "./stripboard-look";

const MM = GRID_PITCH_PX / HOLE_PITCH_MM;
// Leave room for notes, selection rings and solder paths in the working
// drawing. The physical outline and pitch stay exact at every zoom.
const ART_SCALE = 0.84;
export const SURFACE_PAD_RADIUS = PAD_MM * MM * ART_SCALE / 2;
const DRILL = DRILL_MM * MM * ART_SCALE / 2;

// Stamps are cached by id across edits, so include every choice that changes the pixels.
function drill(finish?: BoardAppearance["finish"], square = false): Stamp {
  const PAD = SURFACE_PAD_RADIUS;
  return {
    id: `drill-${finish ?? "bare"}${square ? "-square" : ""}`,
    radius: PAD + 1,
    draw(painter) {
      if (finish) {
        const {light, metal, dark} = FINISHES[finish];
        const fill: LinearGradient = {
          kind: "linear", x1: -PAD * 0.6, y1: -PAD, x2: PAD * 0.5, y2: PAD,
          stops: [{offset: 0, color: metal}, {offset: 0.32, color: light}, {offset: 0.7, color: metal}, {offset: 1, color: dark}],
        };
        const style = {fill, stroke: {paint: "rgba(0,0,0,0.44)", width: 1.2}};
        if (square) painter.rect(-PAD, -PAD, PAD * 2, PAD * 2, style, 2);
        else painter.circle(0, 0, PAD, style);
      }
      painter.circle(0, 0, DRILL, {fill: "#0a110f", stroke: {paint: "rgba(255,255,255,0.32)", width: 1.4}});
      painter.arc(0, 0, DRILL, Math.PI * 1.18, Math.PI * 1.82, {fill: "rgba(255,255,255,0.13)"});
    },
  };
}

// A clockwise outline, with the drills wound the other way so the bench or
// paper shows through. Works identically in Canvas Path2D and in printed SVG.
function outline(w: number, h: number, r: number, holes: {x: number; y: number}[]) {
  const x = w / 2, y = h / 2;
  const edge = `M${r-x} ${-y} H${x-r} Q${x} ${-y} ${x} ${r-y} V${y-r} Q${x} ${y} ${x-r} ${y}
    H${r-x} Q${-x} ${y} ${-x} ${y-r} V${r-y} Q${-x} ${-y} ${r-x} ${-y} Z`;
  const d = MOUNT_MM * MM, arc = `a${d/2} ${d/2} 0 0 0`;
  return edge + holes.map(hole => ` M${hole.x*MM-d/2} ${hole.y*MM} ${arc} ${d} 0 ${arc} ${-d} 0 Z`).join("");
}

export function surfaceLook(type: SolderedBoardType, surface: BoardAppearance, below: boolean): BoardLook {
  const padded = type === "perfboard" && (below || surface.sides === "double");
  return {
    paintBoard(painter, board, width, height) {
      const margin = boardMarginPx(board);
      const w = width + margin.x * 2, h = height + margin.y * 2;
      const holes = surface.mounting ? mountingHoles(board) : [];
      const path = outline(w, h, surface.rounded ? CORNER_MM * MM : 0, holes);
      painter.group({translate: [width / 2, height / 2]}, () => {
        painter.path(path, {fill: surface.color});
        painter.path(path, {
          fill: {
            kind: "linear", x1: -w / 2, y1: -h / 2, x2: w / 2, y2: h / 2,
            stops: [{offset: 0, color: "rgba(255,255,255,0.065)"}, {offset: 0.48, color: "rgba(0,0,0,0)"}, {offset: 1, color: "rgba(0,0,0,0.1)"}],
          },
          stroke: {paint: "rgba(255,255,255,0.23)", width: 1.5},
        });
        const edges = padded && edgePadLayout(board, surface);
        if (edges) {
          const {metal, light} = FINISHES[surface.finish];
          const dx = edges.width * MM / 2, dy = edges.height * MM / 2;
          for (const center of edges.centers) {
            const x = center.x * MM, y = center.y * MM;
            painter.rect(x - dx, y - dy, dx * 2, dy * 2, {fill: {
              kind: "linear", x1: x, y1: y - dy, x2: x, y2: y + dy,
              stops: [{offset: 0, color: metal}, {offset: 0.35, color: light}, {offset: 1, color: metal}],
            }}, Math.min(dx, dy));
          }
        }
        for (const hole of holes) {
          painter.circle(hole.x * MM, hole.y * MM, MOUNT_MM * MM / 2 + 1, {stroke: {paint: "rgba(0,0,0,0.45)", width: 3}});
        }
      });
      // Keep strips and cuts visible through the top in the layout editor.
      if (type === "stripboard") {
        const {light, metal} = FINISHES[surface.finish];
        paintStrips(painter, board, width, height, surface.color, {
          kind: "linear", x1: 0, y1: 0, x2: width, y2: height,
          stops: [{offset: 0, color: metal}, {offset: 0.38, color: light}, {offset: 0.85, color: metal}],
        });
      }
    },
    hole: padded ? drill(surface.finish, surface.pads === "square") : drill(),
    locator: padded && surface.pads === "locator" ? drill(surface.finish, true) : undefined,
  };
}
