import {COMPONENT_DEFINITIONS, getIconPath} from "../../parts/component-definitions";
import {ADVANCED_COMPONENT_DEFINITIONS, AdvancedComponentDefinition, getAdvancedIconPath} from "../../parts/advanced-component-definitions";
import {deleteCustomIc, Ic, selectIc} from "../../features/ic";
import {getIcDefinition, IcDefinition} from "../../parts/ic-definitions";
import {chipIcon, customPartIconSvg} from "../../board-render";
import {ToolState} from "../../state/ToolState";
import {setActiveTool} from "../../features/active-tool";
import {CategoryId} from "../../parts/catalog-categories";
import {datasheetFor, getDatasheet, PartDatasheet} from "../../parts/datasheets";
import {advancedKey, customPartKey, icKey, standardKey} from "../../features/catalog/catalog-keys";
import {CUSTOM_PART_ID, customPartShape, CustomPartSpec} from "../../parts/custom-parts";
import {CustomParts, isArmed as isCustomPartArmed} from "../../features/custom-parts";
import {openDialog} from "../dialogs/dialog-store";
import {catalogVersion} from "../../features/catalog/catalog-events";
import {WorkspaceState} from "../../state/WorkspaceState";
import type {RequiredPart} from "../../project-file/requirements";
import {advancedPlan, icPlan, schematicArmedWith, standardPlan} from "../../features/schematic/schematic-parts";
import {armSymbol, setSchematicTool} from "../../features/schematic/schematic-tools";

// One entry in the Components panel, whichever placement system backs it. The panel and search
// only ever deal with these - activate/isArmed/remove hide which system a part belongs to.
export interface CatalogItem {
  // Unique across all sources, e.g. "standard:resistor", "ic:ne555", "action:custom".
  key: string;
  // Actions (e.g. "Custom…") open something instead of arming a part for placement.
  isAction: boolean;
  name: string;
  // Omitted for top-level entries that sit above the category tree (the Custom… action).
  categoryId?: CategoryId;
  keywords: readonly string[];
  // Artwork next to the name; `emoji` stands in when there's no icon file or it fails to load.
  iconPath?: string;
  emoji: string;
  // Parts that have one: a part of the user's own by its link, or by a part number for a name.
  datasheet?: PartDatasheet;
  activate: () => void;
  plan?: () => RequiredPart;
  // Whether this is the part currently armed for placement.
  isArmed: () => boolean;
  // Only on user-created parts.
  edit?: () => void;
  remove?: () => void;
}

function isArmed(kind: "standard-component" | "advanced-component", definitionId: string): boolean {
  const active = ToolState.active;
  return active.kind === kind && active.definitionId === definitionId;
}

// While the schematic is in front, a part picked arms its symbol instead, to place on the schematic
// (src/features/schematic/), and the parts list's highlight follows that: `plan` is what's placed
// for it, `matches` says whether a symbol being placed is one of it.
function onSchematicToo(item: CatalogItem, plan: () => RequiredPart, matches: (part: RequiredPart) => boolean): CatalogItem {
  const {activate, isArmed: armedOnBoard} = item;
  const forSchematic = () => WorkspaceState.focus === "schematic";
  return {
    ...item,
    plan,
    activate: () => {
      if (!forSchematic()) activate();
      else if (schematicArmedWith(matches)) setSchematicTool({kind: "select"});
      else void armSymbol(plan(), undefined, item.key);
    },
    isArmed: () => forSchematic() ? schematicArmedWith(matches) : armedOnBoard(),
  };
}

// A newly created part goes straight to the current canvas, even when a similar
// symbol was already selected. Editing a library entry never starts placement.
export function placeNewPart(part: Ic | CustomPartSpec) {
  const schematic = WorkspaceState.focus === "schematic";
  if (part instanceof Ic) {
    if (schematic) void armSymbol(icPlan(part), undefined, icKey(part));
    else selectIc(part.id);
  } else if (schematic) {
    void armSymbol(advancedPlan(CUSTOM_PART_ID, part), undefined, customPartKey(part.id));
  } else {
    setActiveTool({kind: "advanced-component", definitionId: CUSTOM_PART_ID, rotation: 0, custom: part});
  }
}

// Every kind the custom part chooser makes, so a search for any of them finds it.
const CUSTOM_PART_KEYWORDS = [
  "custom", "new", "create", "add", "ic", "chip", "dip", "dev board", "module", "breakout", "sensor", "board", "pins",
  "transistor", "package", "to-92", "to-220", "bjt", "mosfet", "regulator",
];

// The IC icons are drawn in code (generic DIP / dev board), not stored as files.
function svgDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Catalog labels only. The saved name still identifies the footprint, artwork and pinout.
function catalogLabel(def: IcDefinition | AdvancedComponentDefinition) {
  const {name, keywords = []} = def;
  if (def.category !== "modules.dev-boards") return {name, keywords};

  // Include both outer pin positions, even on boards with unequal header lengths.
  const span = (values: number[]) => Math.max(...values) - Math.min(...values) + 1;
  const [width, height] = "pinOffsets" in def
    ? [span(def.pinOffsets.map(p => p.dx)), span(def.pinOffsets.map(p => p.dy))]
    : [def.widthPin, def.heightPin];
  const size = `${width}×${height}`;
  // The ESP32 DevKits share similar names, so show the pin count alongside the size.
  const label = def.id.startsWith("esp32-") && "heightPin" in def
    ? `${name.split(" (")[0]} (${2 * height}-pin, ${size})`
    : name.endsWith(")") ? `${name.slice(0, -1)}, ${size})` : `${name} (${size})`;
  return {name: label, keywords: [...keywords, name, `${width}x${height}`]};
}

// Built fresh on every call: custom ICs come and go at runtime, and the catalog is small.
// Within a category, items appear in this order: actions, then each source's definition order.
export function buildCatalog(): CatalogItem[] {
  const items: CatalogItem[] = [
    {
      key: "action:custom", isAction: true, name: "Custom part…",
      keywords: CUSTOM_PART_KEYWORDS, emoji: "➕",
      activate: () => openDialog({kind: "custom-part"}), isArmed: () => false
    },
  ];

  for (const def of COMPONENT_DEFINITIONS) {
    items.push(onSchematicToo({
      key: standardKey(def.id), isAction: false, name: def.name, categoryId: def.category,
      keywords: def.keywords ?? [], iconPath: getIconPath(def), emoji: "🧩", datasheet: getDatasheet(def.id),
      // Clicking the already-armed part again disarms it
      activate: () => setActiveTool(isArmed("standard-component", def.id)
        ? {kind: "select"}
        : {kind: "standard-component", definitionId: def.id}),
      isArmed: () => isArmed("standard-component", def.id)
    }, () => standardPlan(def.id), part => part.kind === "standard-component" && part.definitionId === def.id));
  }

  for (const def of ADVANCED_COMPONENT_DEFINITIONS) {
    const item: CatalogItem = {
      key: advancedKey(def.id), isAction: false, ...catalogLabel(def), categoryId: def.category,
      iconPath: getAdvancedIconPath(def), emoji: "🧩", datasheet: getDatasheet(def.id),
      activate: () => setActiveTool(isArmed("advanced-component", def.id)
        ? {kind: "select"}
        : {kind: "advanced-component", definitionId: def.id, rotation: 0}),
      isArmed: () => isArmed("advanced-component", def.id)
    };
    items.push(!def.pinOffsets.length ? item : onSchematicToo(item, () => advancedPlan(def.id),
      part => part.kind === "advanced-component" && part.definitionId === def.id && !part.custom));
  }

  for (const ic of Ic.IC_CONTAINER) {
    const def = ic.definitionId ? getIcDefinition(ic.definitionId) : undefined;
    items.push(onSchematicToo({
      key: icKey(ic), isAction: false, categoryId: ic.category,
      ...(def ? catalogLabel(def) : {name: ic.name, keywords: []}),
      iconPath: chipIcon({name: ic.name, category: ic.category, widthPin: ic.widthPin, heightPin: ic.heightPin, rotation: 0}), emoji: ic.category.indexOf("modules") === 0 ? "📟" : "📦",
      datasheet: datasheetFor(ic),
      activate: () => selectIc(ic.id),
      isArmed: () => {
        const active = ToolState.active;
        return active.kind === "ic" && active.template.armedFrom === ic;
      },
      edit: ic.isCustom ? () => openDialog({kind: "ic-editor", type: ic.isModule ? "module" : "ic", editing: ic}) : undefined,
      remove: ic.isCustom ? () => deleteCustomIc(ic.id) : undefined
    }, () => icPlan(ic), part => part.kind === "ic" && part.name === ic.name && part.widthPin === ic.widthPin && part.heightPin === ic.heightPin));
  }

  // The user's own parts, each placed with its own spec: modules with pins anywhere, and parts in a
  // built-in part's package, listed beside it.
  for (const part of CustomParts.parts) {
    const shape = customPartShape(part.shape);
    items.push(onSchematicToo({
      key: customPartKey(part.id), isAction: false, name: part.name, categoryId: shape?.category ?? "modules.custom",
      keywords: shape ? ["custom", ...(shape.keywords ?? [])] : ["custom", "module"],
      iconPath: shape ? getAdvancedIconPath(shape) : svgDataUri(customPartIconSvg(part)), emoji: shape ? "🧩" : "📟",
      datasheet: datasheetFor({kind: "advanced-component", definitionId: CUSTOM_PART_ID, custom: part}),
      activate: () => setActiveTool(isCustomPartArmed(part.id)
        ? {kind: "select"}
        : {kind: "advanced-component", definitionId: CUSTOM_PART_ID, rotation: 0, custom: part}),
      isArmed: () => isCustomPartArmed(part.id),
      edit: () => openDialog(shape ? {kind: "custom-shape", editing: part} : {kind: "custom-module", editing: part}),
      remove: () => part.id && CustomParts.remove(part.id),
    }, () => advancedPlan(CUSTOM_PART_ID, part),
    plan => plan.kind === "advanced-component" && !!plan.custom && (plan.custom === part || (!!part.id && plan.custom.id === part.id))));
  }

  return items;
}

// The catalog as it is now: built again only once what it lists has changed (catalogVersion), so
// it's the same array, with the same items, until then.
let built: {version: number; items: CatalogItem[]} | undefined;

export function catalogItems(): CatalogItem[] {
  const version = catalogVersion();
  if (built?.version !== version) built = {version, items: buildCatalog()};
  return built.items;
}
