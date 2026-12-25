import {getAdvancedComponentDefinition, getAdvancedIconPath} from "../parts/advanced-component-definitions";
import {COMPONENT_ICON_DIR, getComponentDefinition, getIconPath} from "../parts/component-definitions";
import {customPartShape} from "../parts/custom-parts";
import type {ProjectFile} from "../project-file/project-file";
import {customPartIconSvg} from "./artists/custom-board";
import {ChipPlace, isBoard} from "./artists/ic-package/chip-body";
import {boardPicture} from "./artists/ic-package/module-shape";

// Each placed part's catalog artwork, as the parts list shows it: the Nets panel's pins, the
// component list, the project PDF and the shared board's page. An image source each: a catalog
// icon's address (relative, as the editor's pages and the view/ page sit side by side) or, for
// artwork drawn from the part itself, an SVG data: URI.

export const svgDataUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

// Any DIP chip's picture, and any dev board's that has none of its own (tools/part-art writes both).
export const DIP_ICON = `${COMPONENT_ICON_DIR}dip-chip.svg`;
export const DEV_BOARD_ICON = `${COMPONENT_ICON_DIR}dev-board.svg`;

// A dual-row part's: the catalog's own dev boards have one each.
export function chipIcon(chip: Omit<ChipPlace, "at">): string {
  if (!isBoard(chip)) return DIP_ICON;
  const picture = boardPicture(chip);
  return picture ? COMPONENT_ICON_DIR + picture.icon : DEV_BOARD_ICON;
}

// Each part's artwork by its ref; a part this version doesn't know has none.
export function partIcons(project: ProjectFile): Map<string, string> {
  const icons = new Map<string, string>();
  for (const entry of project.placedStandardComponents) {
    const def = getComponentDefinition(entry.definitionId);
    if (def) icons.set(entry.ref, getIconPath(def));
  }
  for (const entry of project.placedAdvancedComponents) {
    if (entry.custom) {
      const shape = customPartShape(entry.custom.shape);
      icons.set(entry.ref, shape ? getAdvancedIconPath(shape) : svgDataUri(customPartIconSvg(entry.custom)));
      continue;
    }
    const def = getAdvancedComponentDefinition(entry.definitionId);
    if (def && !def.noIcon) icons.set(entry.ref, getAdvancedIconPath(def));
  }
  for (const ic of project.placedIcs) icons.set(ic.ref, chipIcon(ic));
  return icons;
}
