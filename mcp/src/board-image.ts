import {type GridPos, ProjectFile, renderBoardSvg, renderSchematicSvg, schematicBounds, SCHEMATIC_GRID_PX} from "./editor";

// Pictures of a board as SVG, drawn by the editor's own board renderer (src/board-render/) with
// the part icons build.mjs baked in, so they look like the editor. The hosted server serves them
// at /render.svg (image-requests.ts).

// The hosted server's, which make_share_link points images at unless told otherwise.
export const PUBLIC_IMAGE_URL = "https://mcp.perfboarddesigner.com/render.svg";

// `area`: only these holes, from the top-left one to the bottom-right one, with `room` holes of canvas
// left round them, across and down.
export function boardSvg(project: ProjectFile, area?: {from: GridPos; to: GridPos; room?: readonly [number, number]}): string {
  const holeLabels = project.board.type !== "breadboard" && !!(project.board.appearance || project.board.panels);
  return renderBoardSvg(project, {icons: icon => COMPONENT_ICONS[icon], view: {partLabels: true, holeLabels}, crop: area});
}

// Grid steps of paper round a schematic's picture.
const SCHEMATIC_MARGIN = 2;

// The project's schematic as SVG, as on paper (the editor's light theme, its download), with its
// size; undefined without a schematic.
export function schematicSvg(project: ProjectFile): {svg: string; width: number; height: number} | undefined {
  const schematic = project.schematic;
  if (!schematic) return undefined;
  const bounds = schematicBounds(schematic) ?? {x: 0, y: 0, w: 20, h: 12};
  return {
    svg: renderSchematicSvg(schematic, {view: {theme: "light", pinNumbers: true}, margin: SCHEMATIC_MARGIN}),
    width: (bounds.w + 2 * SCHEMATIC_MARGIN) * SCHEMATIC_GRID_PX,
    height: (bounds.h + 2 * SCHEMATIC_MARGIN) * SCHEMATIC_GRID_PX,
  };
}

// The picture of the board a share fragment (without its #) carries, at `base`.
export function boardImageUrl(base: string, fragment: string): string {
  return `${base}?${fragment}`;
}
