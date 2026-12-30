import type {VideoBackdrop, VideoOptions, VideoShape} from "./options";

// The video's picture, in each shape it comes in: how big it is and what goes where in it, in its px. Words are
// clear of where the apps it's posted in lay their own buttons and words: over an upright one's top, bottom
// and right edge.

export const FRAMES_PER_SECOND = 30;
/** The short side of every shape, which all its places are given for: a smaller video is all of it smaller. */
export const SHORT_SIDE = 1080;

interface Room {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Picture {
  width: number;
  height: number;
  // Where the words are: the project's name at `top`, the caption's last line at `foot`, in the middle of
  // their room or from its left edge. `scale`: how big, beside an upright one's.
  words: {left: number; width: number; centred: boolean; top: number; foot: number; scale: number};
  // The board's own room once there are captions, and where its middle is before, while its name is big.
  room: Room;
  opensAt: [number, number];
  // Its room when there are no words but the end card's.
  bare: Room;
  // Darker toward these edges, for the words to be read over anything: how dark at `from`, gone at `to`.
  shades: {from: [number, number]; to: [number, number]; dark: number}[];
}

const PICTURES: Record<VideoShape, Picture> = {
  upright: {
    width: 1080, height: 1920,
    words: {left: 96, width: 888, centred: true, top: 218, foot: 1500, scale: 1},
    room: {left: 27, right: 1053, top: 400, bottom: 1300},
    opensAt: [540, 1070],
    bare: {left: 27, right: 1053, top: 300, bottom: 1620},
    shades: [{from: [0, 0], to: [0, 470], dark: 0.62}, {from: [0, 1920], to: [0, 1180], dark: 0.72}],
  },
  square: {
    width: 1080, height: 1080,
    words: {left: 80, width: 920, centred: true, top: 48, foot: 966, scale: 0.78},
    room: {left: 40, right: 1040, top: 150, bottom: 830},
    opensAt: [540, 640],
    bare: {left: 40, right: 1040, top: 60, bottom: 1020},
    shades: [{from: [0, 0], to: [0, 260], dark: 0.55}, {from: [0, 1080], to: [0, 720], dark: 0.72}],
  },
  // Its words are beside the board, which has all of its height that way.
  wide: {
    width: 1920, height: 1080,
    words: {left: 110, width: 600, centred: false, top: 96, foot: 930, scale: 0.86},
    room: {left: 720, right: 1860, top: 70, bottom: 1010},
    opensAt: [1290, 540],
    bare: {left: 100, right: 1820, top: 50, bottom: 1030},
    shades: [{from: [0, 0], to: [900, 0], dark: 0.6}],
  },
};

/** The picture a video with these options has: all of it the board's, without words beside it. */
export function pictureOf({shape, text}: Pick<VideoOptions, "shape" | "text">): Picture {
  const picture = PICTURES[shape];
  if (text === "full") return picture;
  const {left, right, top, bottom} = picture.bare;
  return {...picture, room: picture.bare, opensAt: [(left + right) / 2, (top + bottom) / 2], shades: []};
}

export interface Backdrop {
  // The light behind the board, from its middle out.
  glow: [string, string, string];
  // What the words' ground and the end card are darkened with, as "r, g, b".
  ink: string;
}

export const BACKDROPS: Record<VideoBackdrop, Backdrop> = {
  green: {glow: ["#34564a", "#1a2f26", "#0b1411"], ink: "11, 20, 17"},
  blue: {glow: ["#385a80", "#1a2c42", "#0a111a"], ink: "10, 17, 26"},
  copper: {glow: ["#7a5334", "#3a2719", "#150e09"], ink: "21, 14, 9"},
  grey: {glow: ["#4b4f51", "#232627", "#0d0e0f"], ink: "13, 14, 15"},
};

/** From 0 to 1 as `t` goes from `from` to `to`, and no further. */
export const share = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
/** Slow to start and slow to stop. */
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
