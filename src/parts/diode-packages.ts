// The small signal diodes and zeners that come in glass (DO-35) rather than moulded (DO-41), by the
// type written as a diode's value: both the 2D board and the 3D one draw them so.
const GLASS_TYPES = /^\s*(1N(4148|4448|914|60|34|52\d\d)|BZX\d|BA[TV]\d)/i;

export const isGlassDiode = (value: string | undefined): boolean => !!value && GLASS_TYPES.test(value);
