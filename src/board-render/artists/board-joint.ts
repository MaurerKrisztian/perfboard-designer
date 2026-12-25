import {Painter, Point} from "../painter/painter";
import {dome} from "./shading";

// A pin through a module's own board and soldered there, in mm: its plated pad (square at pin 1), the
// solder and the pin's end. As tools/part-art draws them on the catalog's modules.
export function drawBoardJoint(painter: Painter, x: number, z: number, first: boolean, light: Point) {
  const pad = {fill: "#d9ab4b", stroke: {paint: "#6f4e14", width: 0.07}};
  painter.group({translate: [x, z]}, () => {
    if (first) painter.rect(-0.93, -0.93, 1.86, 1.86, pad, 0.12);
    else painter.circle(0, 0, 1, pad);
    painter.circle(0, 0, 0.78, {fill: "#ccd2d8", stroke: {paint: "#565e67", width: 0.05}});
    painter.circle(0, 0, 0.78, {fill: dome(0.78, {x: light.x * 0.4, y: light.y * 0.4}, 0.9, 0.36)});
    painter.rect(-0.28, -0.28, 0.56, 0.56, {fill: "#e9cf8a", stroke: {paint: "#7c5a1a", width: 0.05}}, 0.06);
  });
}
