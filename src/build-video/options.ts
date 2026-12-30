// What a build video may be asked to be: the dialog's settings, or a program's. Pure data, read by
// readVideoOptions(), which fills in whatever is missing or not understood. Each choice's values are listed
// once, here. The Make a video dialog (src/ui/dialogs/VideoOptionsFields.tsx) offers them.

// Upright for a phone held in a hand (Shorts, Reels, TikTok), square for a feed, wide for a screen.
export const VIDEO_SHAPES = ["upright", "square", "wide"] as const;
export type VideoShape = typeof VIDEO_SHAPES[number];

export const VIDEO_SCHEMATICS = ["off", "intro", "outro"] as const;
export type VideoSchematic = typeof VIDEO_SCHEMATICS[number];

export const VIDEO_LENGTHS = ["short", "normal", "long"] as const;
export type VideoLength = typeof VIDEO_LENGTHS[number];

// How the camera goes round the board.
export const VIDEO_CAMERAS = ["still", "slow", "fast"] as const;
export type VideoCamera = typeof VIDEO_CAMERAS[number];

// What's behind the board.
export const VIDEO_BACKDROPS = ["green", "blue", "copper", "grey"] as const;
export type VideoBackdrop = typeof VIDEO_BACKDROPS[number];

// The words over it: the project's name, each step and what the circuit does, then the end card with the name
// and the site's address; only that card; or none at all.
export const VIDEO_TEXTS = ["full", "card", "none"] as const;
export type VideoText = typeof VIDEO_TEXTS[number];

// The picture's short side, in px. A smaller one is made quicker.
export const VIDEO_SIZES = [1080, 720] as const;
export type VideoSize = typeof VIDEO_SIZES[number];

// Whose it is, on the end card.
export const LONGEST_BY = 40;

export interface VideoOptions {
  shape: VideoShape;
  schematic: VideoSchematic;
  length: VideoLength;
  camera: VideoCamera;
  backdrop: VideoBackdrop;
  size: VideoSize;
  text: VideoText;
  /** The circuit runs at the end. */
  power: boolean;
  sound: boolean;
  /** Who made it, for the end card. "" for nobody. */
  by: string;
}

export const DEFAULT_VIDEO_OPTIONS: VideoOptions = {
  shape: "upright", schematic: "off", length: "normal", camera: "slow", backdrop: "green", size: 1080, text: "full", power: true, sound: true, by: "",
};

/** The options in `raw`, which may come from anywhere: the usual one for each that's missing or isn't one. */
export function readVideoOptions(raw: unknown): VideoOptions {
  const given = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const usual = DEFAULT_VIDEO_OPTIONS;
  const oneOf = <T>(values: readonly T[], value: unknown, otherwise: T): T => values.includes(value as T) ? value as T : otherwise;
  const either = (value: unknown, otherwise: boolean) => typeof value === "boolean" ? value : otherwise;
  return {
    schematic: oneOf(VIDEO_SCHEMATICS, given.schematic, usual.schematic),
    shape: oneOf(VIDEO_SHAPES, given.shape, usual.shape),
    length: oneOf(VIDEO_LENGTHS, given.length, usual.length),
    camera: oneOf(VIDEO_CAMERAS, given.camera, usual.camera),
    backdrop: oneOf(VIDEO_BACKDROPS, given.backdrop, usual.backdrop),
    size: oneOf(VIDEO_SIZES, given.size, usual.size),
    text: oneOf(VIDEO_TEXTS, given.text, usual.text),
    power: either(given.power, usual.power),
    sound: either(given.sound, usual.sound),
    by: typeof given.by === "string" ? given.by.slice(0, LONGEST_BY) : usual.by,
  };
}
