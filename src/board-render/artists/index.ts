import {physicalPlacement} from "../../project-file/mounting-holes";
import {isOnBoard} from "../../project-file/off-board";
import {ProjectFile} from "../../project-file/project-file";
import {getComponentDefinition, getIconFile} from "../../parts/component-definitions";
import {advancedDefinitionFor} from "../../parts/custom-parts";
import {Painter} from "../painter/painter";
import {advancedArtist} from "./advanced-artist";
import {icArtist} from "./ic-artist";
import {boardPicture} from "./ic-package/module-shape";
import {BoardPart, PartArtist, PartLook} from "./part-artist";
import {standardArtist} from "./standard-artist";

// Every kind of placed part and its artist. A new kind of part is a new artist and a line here
// (plus its BoardPart variant and its array in the project file).
const ARTISTS: {[Kind in BoardPart["kind"]]: PartArtist<Extract<BoardPart, {kind: Kind}>["entry"]>} = {
  "ic": icArtist,
  "standard-component": standardArtist,
  "advanced-component": advancedArtist,
};

// The artist for a part, typed for its entry.
export function artistFor(part: BoardPart): PartArtist<BoardPart["entry"]> {
  return ARTISTS[part.kind] as PartArtist<BoardPart["entry"]>;
}

// Every part on the board, in stacking order: chips, then flexible-lead parts, then fixed-pin
// ones, each in its array's order, as the editor has always stacked them.
export function boardParts(project: ProjectFile): BoardPart[] {
  return [
    ...project.placedIcs.map(entry => ({kind: "ic", entry}) as const),
    ...project.placedStandardComponents.map(entry => ({kind: "standard-component", entry}) as const),
    ...project.placedAdvancedComponents.map(entry => ({
      kind: "advanced-component",
      entry: entry.mounting === "bottom" && (project.board.type === "breadboard" || !isOnBoard(project.board, entry.at))
        ? {...entry, mounting: undefined} : physicalPlacement(project.board, entry),
    }) as const),
  ];
}

// Whether a part lies on the copper side: a surface-mount part or a downward-facing header. The
// board shows these faded from above and at full strength from below.
export function onCopperSide(part: BoardPart): boolean {
  if (part.kind === "advanced-component") return part.entry.mounting === "bottom";
  return part.kind === "standard-component" && !!getComponentDefinition(part.entry.definitionId)?.smd;
}

// One part on its own, as a tool previews where it would go: as its symbol when `look.symbol`.
export function drawPart(painter: Painter, part: BoardPart, look: PartLook) {
  const artist = artistFor(part);
  if (look.symbol) artist.drawSymbol(painter, part.entry, look);
  else artist.draw(painter, part.entry, look);
}

// The icon files a board's parts are drawn with, for painters that have to fetch them first: the
// fixed-pin parts' and the catalog's dev boards'. Everything else is drawn in code.
export function iconsUsedBy(project: ProjectFile): string[] {
  const icons = new Set<string>();
  // Removable modules show empty sockets in the build guide before insertion.
  if ([...project.placedIcs, ...project.placedAdvancedComponents].some(part => part.mounting === "removable")) {
    icons.add(getIconFile({id: "female-header"}));
  }
  // The breadboard's parts too: a picture of it needs theirs.
  const layouts = [project, ...(project.breadboard ? [project.breadboard] : [])];
  for (const chip of layouts.flatMap(layout => layout.placedIcs)) {
    const picture = boardPicture(chip);
    if (picture) icons.add(picture.icon);
  }
  for (const part of layouts.flatMap(layout => layout.placedAdvancedComponents)) {
    const def = advancedDefinitionFor(part);
    if (def && !def.noIcon) icons.add(getIconFile(def));
  }
  return [...icons];
}
