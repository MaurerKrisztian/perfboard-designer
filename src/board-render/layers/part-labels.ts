import {Painter, TextStyle} from "../painter/painter";
import {drawLabelPlate} from "../label-plate";
import {LABEL_COLOR, LABEL_HALO} from "../palette";
import {BoardPart, PartLabel} from "../artists/part-artist";
import {artistFor} from "../artists";

// Silkscreen-style part labels, each part's ref and value ("R1 10kΩ"): upright light text with a
// dark halo, on a dark plate when beside the part, so they stay readable over holes, wires and bodies. Where each goes is the part's
// artist's call (PartArtist.label); this keeps them on the board, or for a part off the board
// (`offBoard`, by ref), in the picture round it (`area`).

const LABEL_FONT = {family: "mono", size: 14, weight: 700} as const;
// Keeps the halo stroke from being shaved off by the board edge.
const LABEL_EDGE_MARGIN = 2;

const STYLE: TextStyle = {font: LABEL_FONT, color: LABEL_COLOR, halo: LABEL_HALO, baseline: "middle"};

// Where labels must stay, in drawing px.
export interface LabelArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// At the first spot whose box fits in `area`, so parts along an edge get their label flipped
// to the other side instead of cut off. If none fits (a part in a corner of a tiny board), the
// preferred spot is nudged inside the edges.
function drawBeside(painter: Painter, label: Extract<PartLabel, {spots: unknown}>, area: LabelArea, style: TextStyle) {
  const w = painter.measureText(label.text, style.font);
  const h = style.font.size;
  const minX = area.left + LABEL_EDGE_MARGIN, minY = area.top + LABEL_EDGE_MARGIN;
  const maxX = area.right - LABEL_EDGE_MARGIN - w, maxY = area.bottom - LABEL_EDGE_MARGIN - h;
  const boxes = label.spots.map(spot => spot(w, h));
  const box = boxes.find(b => b.x >= minX && b.x <= maxX && b.y >= minY && b.y <= maxY) ?? {
    x: Math.min(Math.max(boxes[0].x, minX), maxX),
    y: Math.min(Math.max(boxes[0].y, minY), maxY),
  };
  drawLabelPlate(painter, box.x + w / 2, box.y + h / 2, w, h);
  painter.text(label.text, box.x, box.y + h / 2, {...style, align: "left"});
}

// Printed on the package, turned with it to stay along the body, but never upside down.
function drawOnBody(painter: Painter, label: Extract<PartLabel, {at: unknown}>, style: TextStyle) {
  painter.group({translate: [label.at.x, label.at.y], rotate: label.vertical ? -Math.PI / 2 : 0}, () => {
    painter.text(label.text, 0, 0, {...style, align: "center", baseline: "alphabetic"});
  });
}

export function drawPartLabels(
  painter: Painter, parts: BoardPart[], width: number, height: number, offBoard?: {refs: Set<string>; area: LabelArea}, size: number = LABEL_FONT.size,
) {
  const style: TextStyle = {...STYLE, font: {...LABEL_FONT, size}};
  const board: LabelArea = {left: 0, top: 0, right: width, bottom: height};
  for (const part of parts) {
    const label = artistFor(part).label?.(part.entry);
    if (!label) continue;
    if ("spots" in label) drawBeside(painter, label, offBoard?.refs.has(part.entry.ref) ? offBoard.area : board, style);
    else drawOnBody(painter, label, style);
  }
}
