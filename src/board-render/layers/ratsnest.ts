import {gridToPx} from "../../project-file/grid";
import {BoardView} from "../board-view";
import {Painter} from "../painter/painter";

// The ratsnest: a thin dashed line for each connection the requirements still want and the board
// doesn't make yet (src/project-file/ratsnest.ts), straight from pin to pin over everything else,
// with a dark edge so it reads over the board, wires and bodies alike. While some lines are marked
// `strong` (the selected parts', the lit net's), those are drawn bold and the others faint.

const RATSNEST_COLOR = "#fde047";
const RATSNEST_EDGE = "rgba(2,6,23,0.75)";
const DASH = [10, 6];
const FAINT = 0.3;

type RatsnestLines = NonNullable<BoardView["ratsnest"]>;

export function drawRatsnest(painter: Painter, ratsnest: RatsnestLines) {
  const draw = (lines: RatsnestLines, width: number) => {
    for (const {from, to} of lines) {
      const points = [{x: gridToPx(from[0]), y: gridToPx(from[1])}, {x: gridToPx(to[0]), y: gridToPx(to[1])}];
      painter.line(points, {paint: RATSNEST_EDGE, width: width + 2.5, cap: "round"});
      painter.line(points, {paint: RATSNEST_COLOR, width, cap: "round", dash: DASH});
    }
  };
  if (!ratsnest.some(line => line.strong)) {
    draw(ratsnest, 2);
    return;
  }
  painter.group({opacity: FAINT}, () => draw(ratsnest.filter(line => !line.strong), 2));
  draw(ratsnest.filter(line => line.strong), 3);
}
