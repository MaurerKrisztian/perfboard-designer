import * as z from "zod";
import {BOARD_COLORS, BOARD_PRESETS, DEFAULT_APPEARANCES, readAppearance, type BoardAppearance, type SolderedBoardType} from "./editor";
import {OpError} from "./edit-error";

const colors = new Map(Object.entries(BOARD_COLORS).map(([name, value]) => [name.toLowerCase(), value]));
const presetNames = (type: SolderedBoardType) => BOARD_PRESETS[type].map(preset => preset.name);
const presets = [...new Set([...presetNames("perfboard"), ...presetNames("stripboard")])];

export const appearanceInput = z.strictObject({
  preset: z.enum(presets).optional().describe(`Perfboard: ${presetNames("perfboard").join(", ")}. Stripboard: ${presetNames("stripboard").join(", ")}.`),
  color: z.union([z.enum([...colors.keys()]), z.string().regex(/^#[0-9a-fA-F]{6}$/)]).optional().describe("Board color by name or #RRGGBB."),
  finish: z.enum(["tin", "copper", "gold"]).optional(),
  sides: z.enum(["single", "double"]).optional().describe("Stripboard is single-sided."),
  pads: z.enum(["round", "square", "locator"]).optional().describe("Perfboard only. Locator marks every fifth row and column intersection with a square pad."),
  silk: z.enum(["auto", "white", "black", "none"]).optional().describe("Printed hole labels."),
  edgePads: z.boolean().optional().describe("Perfboard only. Visual undrilled pads along the short edges. The outline grows as needed. No wiring points."),
  mounting: z.boolean().optional().describe("3 mm corner mounting holes on any perfboard or stripboard. The outline grows without changing the grid."),
  rounded: z.boolean().optional().describe("Round the board corners."),
}).nullable().optional().describe("Board appearance only. Override individual settings or start with a preset. Use null for the original look.");

// Persist the resolved settings, never a catalogue name. An omitted patch must also
// preserve the absence of an appearance on older projects.
export function resolveAppearance(type: SolderedBoardType, input: z.infer<typeof appearanceInput>, current?: BoardAppearance) {
  if (input === null) return undefined;
  if (!input || !Object.keys(input).length) return readAppearance(type, current);
  const {preset, color, ...settings} = input;
  const base = BOARD_PRESETS[type].find(entry => entry.name === preset);
  if (preset && !base) throw new OpError(`Unknown ${type} preset "${preset}". Choose from ${presetNames(type).join(", ")}.`);
  if (type === "stripboard" && settings.edgePads) throw new OpError("Edge pads are available on perfboard only.");
  if (type === "stripboard" && (settings.sides === "double" || (settings.pads && settings.pads !== "round"))) {
    throw new OpError("Stripboard has single-sided strips. Omit sides and pads or choose perfboard.");
  }
  const appearance = base?.appearance ?? current ?? DEFAULT_APPEARANCES[type];
  return readAppearance(type, {...appearance, ...settings, color: color ? colors.get(color) ?? color : appearance.color});
}
