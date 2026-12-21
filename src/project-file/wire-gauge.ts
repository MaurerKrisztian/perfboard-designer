import type {BoardType} from "./project-file";

// SavedWire.width is a drawing width in pixels. Keep the existing presets so old boards
// render and merge as before. AWG describes the bare solid conductor, excluding insulation.
export const DEFAULT_WIRE_WIDTH = 4;
const DEFAULT_BREADBOARD_WIRE_WIDTH = 5;
export const WIRE_GAUGES = [
  {width: 2, awg: 30, diameterMm: 0.255},
  {width: 2.5, awg: 28, diameterMm: 0.321},
  {width: 3.2, awg: 26, diameterMm: 0.405},
  {width: DEFAULT_WIRE_WIDTH, awg: 24, diameterMm: 0.511},
  {width: DEFAULT_BREADBOARD_WIRE_WIDTH, awg: 22, diameterMm: 0.644},
  {width: 7, awg: 20, diameterMm: 0.812},
] as const;

// Defaults for new jumpers. Omitted widths in saved files always mean 24 AWG.
export const NEW_WIRE_WIDTH: Readonly<Record<BoardType, number>> = {
  perfboard: DEFAULT_WIRE_WIDTH,
  stripboard: DEFAULT_WIRE_WIDTH,
  breadboard: DEFAULT_BREADBOARD_WIRE_WIDTH,
};

// Files and API clients can also supply custom drawing widths with no known gauge.
export function wireGauge(width: number = DEFAULT_WIRE_WIDTH) {
  return WIRE_GAUGES.find(gauge => gauge.width === width);
}
