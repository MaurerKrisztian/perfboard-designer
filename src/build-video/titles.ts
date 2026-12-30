import type {VideoOptions} from "./options";
import {type Backdrop, BACKDROPS, mix, type Picture, pictureOf, share, smooth} from "./picture";
import type {Storyboard} from "./storyboard";
import type {Touch} from "./take";

// The words over the film, drawn on each frame: the project's name and what's on the board as it opens,
// then smaller over it; each step's caption with how far the build has got; what's happening once it's
// powered; and the card at the end, with the name again and where it was made. All of them, only the card, or
// none, as asked.

const FONT = '"Barlow", system-ui, -apple-system, "Segoe UI", sans-serif';
// The editor's own colours (src/style.css).
const SILK = "#edf2ec";
const SILK_DIM = "#a5b4ab";
const COPPER = "#d08c4c";
const COPPER_HI = "#eaa96a";
export const SITE = "perfboarddesigner.com";

// How long words take to come and go, in s, and how far they come, in px.
const COMES = 0.28;
const RISES = 26;
// The project's name, in px of an upright picture as all sizes here: as it opens, over the board, and on the card.
const NAME = {opening: 104, small: 66, card: 112};
// The card's words keep this far from the sides.
const CARD_MARGIN = 96;
// When it has gone from the one to the other.
const SHRINKS = {from: 1, to: 1.7};

type Ctx = CanvasRenderingContext2D;

const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

/** Gets the typeface: without it a canvas draws with another at once instead of waiting for it. */
export async function loadTypeface(text: string) {
  await Promise.all([500, 600, 700].map(weight => document.fonts.load(font(weight, 60), `${text} ${SITE}`))).catch(() => undefined);
}

/** `text` over at most `most` lines no wider than `width`, cut short when it's too long for them. */
export function linesOf(measure: (text: string) => number, text: string, width: number, most: number): string[] {
  const lines: string[] = [];
  // One word too long for a line is broken wherever it has to be.
  const words = text.split(/\s+/).filter(Boolean).flatMap(word => {
    const pieces: string[] = [];
    for (const letter of Array.from(word)) {
      if (pieces.length && measure(pieces[pieces.length - 1] + letter) <= width) pieces[pieces.length - 1] += letter;
      else pieces.push(letter);
    }
    return pieces.map((piece, i) => ({piece, goesOn: i > 0}));
  });
  for (const {piece, goesOn} of words) {
    const last = lines[lines.length - 1];
    const longer = last === undefined ? undefined : `${last}${goesOn ? "" : " "}${piece}`;
    if (longer !== undefined && !goesOn && measure(longer) <= width) lines[lines.length - 1] = longer;
    else lines.push(piece);
  }
  if (lines.length <= most) return lines;
  const last = Array.from(lines[most - 1]);
  while (last.length && measure(`${last.join("").trimEnd()}…`) > width) last.pop();
  return [...lines.slice(0, most - 1), `${last.join("").trimEnd()}…`];
}

interface Block {
  lines: string[];
  size: number;
}

export class Titles {
  private readonly picture: Picture;
  private readonly ink: Backdrop["ink"];
  // Where a line of words is put, and how big words are beside an upright picture's.
  private readonly across: number;
  private readonly scale: number;
  private readonly name: {opening: Block; small: Block; card: Block};
  private readonly captions: {from: number; to: number; over: string; block: Block}[];

  /** `counted`: what's on the board, in a few words. `touches`: what's worked once it runs. */
  constructor(
    private readonly ctx: Ctx, private readonly project: {name: string; counted: string}, private readonly plan: Storyboard,
    private readonly options: VideoOptions, private readonly end: {powered: boolean; touches: Touch[]},
  ) {
    const {width, words} = this.picture = pictureOf(options);
    this.ink = BACKDROPS[options.backdrop].ink;
    this.across = words.centred ? words.left + words.width / 2 : words.left;
    const scale = this.scale = words.scale;
    this.name = {
      opening: this.fitted(project.name, NAME.opening * scale, 72 * scale, 3, words.width),
      small: this.fitted(project.name, NAME.small * scale, 50 * scale, 2, words.width),
      card: this.fitted(project.name, NAME.card * scale, 76 * scale, 3, width - 2 * CARD_MARGIN),
    };
    const caption = (from: number, to: number, over: string, title: string) =>
      ({from, to: Math.min(to, plan.card), over, block: this.fitted(title, 76 * scale, 58 * scale, words.centred ? 2 : 3, words.width)});
    const {captions, steps, built, on, card} = plan;
    const powered = end.powered ? [
      {at: on, text: "Power on"},
      ...end.touches.flatMap(({at, until, text}) => [{at: on + at, text}, {at: on + until, text: "Running"}]),
    ] : [{at: built + 0.1, text: "All built"}];
    this.captions = [
      ...captions.map(({from, to, title, step}) => caption(from, to, `Step ${step} of ${steps}`, title)),
      ...powered.map(({at, text}, i) => caption(at, powered[i + 1]?.at ?? card, end.powered ? "Circuit simulation" : "Finished board", text)),
    ].filter(({from, to}) => to - from > 0.3);
  }

  // As big as it goes from `most` px down to `least` in so many lines, and cut short below that.
  private fitted(text: string, most: number, least: number, lines: number, width: number): Block {
    const {ctx} = this;
    for (let size = most; ; size -= 8) {
      const smallest = size - 8 < least;
      ctx.font = font(700, size);
      const found = linesOf(each => ctx.measureText(each).width, text, width, smallest ? lines : lines + 1);
      // A big name on two lines at most.
      if (smallest || found.length <= Math.min(2, lines)) return {lines: found.slice(0, lines), size};
    }
  }

  draw(t: number) {
    const {ctx, plan, options: {text}, picture: {width, height}} = this;
    ctx.save();
    ctx.textBaseline = "alphabetic";
    const over = text === "none" ? 0 : smooth(share(t, plan.card, plan.card + 0.5));
    if (text === "full" && over < 1) {
      ctx.textAlign = this.picture.words.centred ? "center" : "left";
      this.shade(1 - over);
      this.drawName(t, 1 - over);
      this.drawProgress(t, 1 - over);
      for (const each of this.captions) this.drawCaption(t, each);
    }
    ctx.textAlign = "center";
    if (over > 0) this.drawCard(t, over);
    // It opens out of the dark, and closes into it.
    const dark = Math.max(1 - smooth(share(t, 0, 0.35)), smooth(share(t, plan.seconds - 0.35, plan.seconds)));
    if (dark > 0) {
      ctx.fillStyle = `rgba(${this.ink}, ${dark * 0.85})`;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  // The words' own ground: a little darker where they are, so they're read over anything.
  private shade(amount: number) {
    const {ctx, ink, picture: {width, height, shades}} = this;
    for (const {from, to, dark} of shades) {
      const shade = ctx.createLinearGradient(...from, ...to);
      shade.addColorStop(0, `rgba(${ink}, ${dark * amount})`);
      shade.addColorStop(1, `rgba(${ink}, 0)`);
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private write(text: string, x: number, y: number, weight: number, size: number, color: string, opacity = 1) {
    const {ctx} = this;
    ctx.globalAlpha = opacity;
    ctx.font = font(weight, size);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.globalAlpha = 1;
  }

  private drawName(t: number, opacity: number) {
    const {ctx, across, scale, name: {opening, small}, picture: {words}} = this;
    const k = smooth(share(t, SHRINKS.from, SHRINKS.to));
    const top = mix(words.top + 60 * scale, words.top, k), size = mix(opening.size, small.size, k);
    // It shrinks from the one to the other, which may break its lines elsewhere: then the one is gone before the
    // other comes, each no bigger than it fits.
    const same = opening.lines.join() === small.lines.join();
    const shows = same ? [{...opening, drawn: size, shown: 1}]
      : [{...opening, drawn: size, shown: 1 - share(k, 0, 0.45)}, {...small, drawn: small.size, shown: share(k, 0.55, 1)}];
    for (const {lines, size: own, drawn, shown} of shows) {
      if (shown <= 0) continue;
      ctx.save();
      ctx.translate(across, top);
      ctx.scale(drawn / own, drawn / own);
      lines.forEach((line, i) => this.write(line, 0, own * (0.8 + 1.08 * i), 700, own, SILK, opacity * shown));
      ctx.restore();
    }
    const counted = (1 - k) * smooth(share(t, 0.25, 0.6));
    if (counted > 0) this.write(this.project.counted, across, top + size * (0.8 + 1.08 * (opening.lines.length - 1)) + 78 * scale, 500, 46 * scale, COPPER_HI, counted);
  }

  // A line along the foot of the captions, filled as the board is.
  private drawProgress(t: number, opacity: number) {
    const {ctx, plan: {arrivals, built}, picture: {words}, scale} = this;
    const shown = opacity * smooth(share(t, 1.1, 1.5)) * (1 - smooth(share(t, built + 0.2, built + 0.6)));
    if (shown <= 0 || !arrivals.length) return;
    // Shorter than the captions are wide, when it's under the middle of them.
    const inset = words.centred ? 110 : 0;
    const from = arrivals[0].from, [x, y, width, height] = [words.left + inset, words.foot + 44 * scale, words.width - 2 * inset, 10];
    const bar = (wide: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(height, wide), height, height / 2);
      ctx.fill();
    };
    ctx.globalAlpha = shown;
    bar(width, "rgba(237, 242, 236, 0.2)");
    bar(width * share(t, from, built), COPPER);
    ctx.globalAlpha = 1;
  }

  private drawCaption(t: number, {from, to, over, block: {lines, size}}: Titles["captions"][number]) {
    if (t < from || t > to) return;
    const {across, scale, picture: {words}} = this;
    const comes = smooth(share(t, from, from + COMES)), goes = smooth(share(t, to - 0.12, to));
    const opacity = comes * (1 - goes), y = words.foot + RISES * (1 - comes);
    const top = y - (lines.length - 1) * size * 1.08;
    lines.forEach((line, i) => this.write(line, across, top + i * size * 1.08, 700, size, SILK, opacity));
    this.write(over, across, top - size * 0.98, 600, 40 * scale, COPPER_HI, opacity);
  }

  private drawCard(t: number, k: number) {
    const {ctx, plan: {card}, ink, scale, picture, options, name: {card: {lines, size}}} = this;
    ctx.fillStyle = `rgba(${ink}, ${0.8 * k})`;
    ctx.fillRect(0, 0, picture.width, picture.height);
    const up = (after: number) => smooth(share(t, card + after, card + after + 0.45));
    const across = picture.width / 2, middle = picture.height * 0.44, height = size * 1.08;
    const top = middle - (lines.length - 1) * height / 2;
    // The site's mark, a plated hole.
    const mark = up(0.1);
    ctx.globalAlpha = mark;
    ctx.strokeStyle = COPPER;
    ctx.lineWidth = 24 * scale;
    ctx.beginPath();
    ctx.arc(across, top - size - 92 * scale, 40 * scale * (0.7 + 0.3 * mark), 0, 2 * Math.PI);
    ctx.stroke();
    const name = up(0.18);
    lines.forEach((line, i) => this.write(line, across, top + i * height + RISES * (1 - name), 700, size, SILK, name));
    let foot = top + (lines.length - 1) * height;
    const by = options.by.trim();
    if (by) {
      foot += 88 * scale;
      this.write(`by ${by}`, across, foot + RISES * (1 - name), 600, 52 * scale, COPPER_HI, name);
    }
    const made = up(0.34);
    this.write(this.end.powered ? "Designed and simulated with Perfboard Designer" : "Designed with Perfboard Designer", across, foot + 104 * scale + RISES * (1 - made), 500, 40 * scale, SILK_DIM, made);
    const site = up(0.46), y = foot + 176 * scale + RISES * (1 - site), tall = 112 * scale;
    ctx.font = font(700, 58 * scale);
    const wide = ctx.measureText(SITE).width + 92 * scale;
    ctx.globalAlpha = site;
    ctx.fillStyle = COPPER;
    ctx.beginPath();
    ctx.roundRect(across - wide / 2, y, wide, tall, tall / 2);
    ctx.fill();
    this.write(SITE, across, y + 75 * scale, 700, 58 * scale, "#1f1206", site);
  }
}
