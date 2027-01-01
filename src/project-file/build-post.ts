import {initialLayout, layoutProject} from "./layouts";
import {isPowerName} from "./nets";
import {partList} from "./part-list";
import {ProjectFile, projectIcEntries} from "./project-file";
import {isSolderPath} from "./wire-path";

// Build posts: what someone writes about a board they made (its story, photos and tags), published
// with a copy of the board as a page of its own on the builds site (docs/build-posts.md). Not the
// build guide (build-order.ts), which says how to solder a board. What the editor, which writes a
// post, and the server, which keeps and shows it, must agree on: the limits, what a post needs, how
// its tags and address are made, and the shapes the two send each other. Pure, like the rest of
// this folder.

// Where build posts are shown. The editor and the server can each be pointed at another copy
// (PERFBOARD_BUILDS_URL).
export const BUILDS_URL = "https://builds.perfboarddesigner.com";

export const POST_LIMITS = {
  title: {min: 5, max: 90},
  // Shown on cards and as the page's description in search results, which cut it off about here.
  summary: {min: 20, max: 170},
  story: {max: 20_000},
  // Informational moderation flag only. A story and a real photo are both optional.
  shortStory: 200,
  author: {min: 2, max: 40},
  tags: 5,
  tagLength: 24,
  photos: 6,
  caption: 140,
  revisionNote: 240,
  question: 220,
  // The longest side of a photo as it's kept, and of its small copy for cards, in px.
  photoSide: 1600,
  smallPhotoSide: 800,
  photoBytes: 1_500_000,
  smallPhotoBytes: 500_000,
  // The picture shown where a post's link is pasted.
  preview: {width: 1200, height: 630, bytes: 900_000},
  parts: 2,
  // No board anybody solders comes near these. Past them its pictures are more than a reader's browser likes to
  // load, and drawing them takes the server too long.
  board: {holes: 40_000, parts: 1000, wires: 1000},
  // For one account.
  postsPerDay: 5,
  editsPerDay: 60,
  postsPerAccount: 100,
} as const;

// What has become of a post. Its link works in all but "removed"; only a live one is listed on the
// site and offered to search engines.
//   waiting   published, not looked at yet
//   live      approved: in the gallery, the sitemap and search engines
//   unlisted  looked at and fine, but kept to its link
//   removed   taken down by a moderator
export type PostStatus = "waiting" | "live" | "unlisted" | "removed";
export const POST_STATUSES: readonly PostStatus[] = ["waiting", "live", "unlisted", "removed"];

// A post's id: six characters that can't be mistaken for each other (no l, o, 0, 1).
export const POST_ID_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
export const POST_ID = /^[a-km-np-z2-9]{6}$/;

// The reactions a reader can leave, in the order they're shown.
export const REACTIONS = [
  {id: "nice", label: "Nice work"},
  {id: "clean", label: "Clean wiring"},
  {id: "clever", label: "Clever"},
  {id: "want", label: "I'd build it"},
] as const;
export type ReactionId = typeof REACTIONS[number]["id"];
export type ReactionCounts = Partial<Record<ReactionId, number>>;
export const isReaction = (value: unknown): value is ReactionId => REACTIONS.some(({id}) => id === value);
// How a build's reactions stand, for whoever looks at its page: `mine` are their own.
export interface BuildStanding {
  owner?: boolean;
  reactions: ReactionCounts;
  mine: ReactionId[];
  signedIn: boolean;
}

// Why a reader reports a post.
export const REPORT_REASONS = [
  {id: "spam", label: "Spam or advertising"},
  {id: "copied", label: "Someone else's work"},
  {id: "unsafe", label: "Dangerous to build"},
  {id: "rude", label: "Rude or not suitable"},
  {id: "other", label: "Something else"},
] as const;
export type ReportReason = typeof REPORT_REASONS[number]["id"];
export const isReportReason = (value: unknown): value is ReportReason => REPORT_REASONS.some(({id}) => id === value);

// A comment on a post, by whoever is signed in. Its text is the small part of Markdown a story uses (description.ts),
// where a part's name finds that part on the board's picture.
export const COMMENT_LIMITS = {
  text: {min: 2, max: 2000},
  images: 3, imageSide: 1280, imageBytes: 400_000,
  // The latest a post's page shows.
  shown: 200,
  // For one account, in 24 hours.
  perDay: 30,
} as const;

// What has become of a comment.
//   waiting   only its writer sees it, until a moderator has looked
//   live      on the post's page
//   removed   taken down by a moderator: only its writer sees that it was
export type CommentStatus = "waiting" | "live" | "removed";

// Made of the same letters as a post's id.
export const COMMENT_ID = /^[a-km-np-z2-9]{8}$/;

// Why a reader reports a comment.
export const COMMENT_REPORT_REASONS: readonly {id: ReportReason; label: string}[] = [
  {id: "spam", label: "Spam or advertising"},
  {id: "rude", label: "Rude or not suitable"},
  {id: "unsafe", label: "Dangerous advice"},
  {id: "other", label: "Something else"},
];

// A picture on a post: its two copies are files under <site>/media/<post id>/.
export interface PostPhoto {
  name: string;
  width: number;
  height: number;
  small: string;
  smallWidth: number;
  smallHeight: number;
  caption?: string;
  // The editor's own 3D picture of the board, not a photo of the thing itself.
  render?: true;
}

// A picture as it's sent: one published before, kept by its name, or a new one, whose copies are the
// request's `photo-<file>` and `small-<file>` parts.
export type SentPhoto = {caption?: string; render?: true} & ({name: string} | {file: number});

// The author's project status is independent of the post's moderation status.
export const BUILD_STAGES = ["progress", "ready", "built"] as const;
export type BuildStage = typeof BUILD_STAGES[number];
export const STAGE_LABELS: Record<BuildStage, string> = {
  progress: "Work in progress", ready: "Ready to build", built: "Built and working",
};
export const FEEDBACK_LABEL = "Looking for feedback";

export function isBuildStage(value: unknown): value is BuildStage {
  return BUILD_STAGES.some(stage => stage === value);
}

// Never infer readiness from an older post that didn't claim to work.
export function buildStage(raw: {stage?: unknown; built?: unknown}): BuildStage {
  return isBuildStage(raw.stage) ? raw.stage : raw.built === true ? "built" : "progress";
}

export interface BuildLabels {
  question?: string;
  stage: BuildStage;
  feedback: boolean;
}

// What an author writes, sent as the `post` part of a multipart request.
export interface PostText extends BuildLabels {
  title: string;
  summary: string;
  // The small part of Markdown descriptions use (description.ts).
  story: string;
  tags: string[];
  // The public name on every post of this account.
  author: string;
  // Legacy clients read the stage as a boolean. Always derived from stage when sending.
  built: boolean;
}

export interface BoardRevision {
  revision: number;
  revisionAt: number;
  revisionNote: string;
}

export interface SentPost extends PostText {
  // Both are required when editing. Text, status and photo edits only advance updatedAt.
  baseRevision?: number;
  baseUpdatedAt?: number;
  remixOf?: string;
  revisionNote?: string;
  photos: SentPhoto[];
  // The editor's id of the project it was made from, so any device can offer to update the post.
  projectId?: string;
}

// A post as its author's own list shows it (GET /account/builds).
export interface OwnPost extends BuildLabels {
  revision?: number;
  id: string;
  url: string;
  title: string;
  status: PostStatus;
  // A moderator's word to the author, with a post that was taken down.
  note?: string;
  createdAt: number;
  updatedAt: number;
  projectId?: string;
  // The cover's small copy.
  cover?: string;
  reactions: ReactionCounts;
  // Reactions since the author last looked at their list.
  newReactions: number;
  // Other people's comments on its page, and how many of them came since then. An older server says neither.
  comments?: number;
  newComments?: number;
  views: number;
  // How often a copy was opened in the editor.
  opened: number;
}

// One of them with everything it takes to change it (GET /account/builds/<id>).
export interface EditablePost extends OwnPost, PostText {
  revisions?: BoardRevision[];
  // The published snapshot, even if a different project is open in the editor.
  board: ProjectFile;
  photos: (PostPhoto & {url: string; smallUrl: string})[];
}

export interface OwnPosts {
  // The account's public name, once it has published.
  author?: {name: string; url: string};
  posts: OwnPost[];
}

export const reactionTotal = (counts: ReactionCounts) => REACTIONS.reduce((sum, {id}) => sum + (counts[id] ?? 0), 0);

// Letters and digits of a text, with dashes between its words: "Überlauf 555!" → "uberlauf-555", "it doesn't" →
// "it-doesnt".
function dashed(text: string): string {
  return text.normalize("NFKD").replace(/[\u0300-\u036f'’‘]/g, "").toLowerCase()
    .replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/ø/g, "o").replace(/ł/g, "l").replace(/[đð]/g, "d")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// `text` cut to `max` characters where a dash is, if there's one far enough along.
function cutAtDash(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const dash = text[max] === "-" ? max : cut.lastIndexOf("-");
  return (dash > max / 2 ? cut.slice(0, dash) : cut).replace(/-+$/, "");
}

// The words of a title in its address. A title in letters it can't spell (Чайник) has none.
export const postSlug = (title: string) => cutAtDash(dashed(title), 60) || "build";

export const postPath = (post: {id: string; slug: string}) => `/${post.slug}-${post.id}/`;

// The post id in a page's path, whatever words stand before it: a title may have changed since the
// link was made.
export function postIdInPath(pathname: string): string | undefined {
  const [, id] = /^\/(?:[^/]*-)?([a-z0-9]{6})\/?$/.exec(pathname) ?? [];
  return id && POST_ID.test(id) ? id : undefined;
}

// A tag as it's kept and as it stands in an address: "Power supply" → "power-supply".
export const postTag = (text: string) => cutAtDash(dashed(text), POST_LIMITS.tagLength);

// A tag as it's shown: "esp32-cam" → "ESP32 CAM", "power-supply" → "Power supply".
const TAG_NAMES: Record<string, string> = {"555": "555 timer", iot: "IoT", "usb-c": "USB-C", lipo: "LiPo", mosfet: "MOSFET"};
const INITIALS = new Set(("led lcd oled usb avr rgb smd pcb gps gsm rtc midi diy dc ac rf fm am ir pwm adc dac sd i2c spi uart nfc rfid bms psu tv pc cnc cam ic ics jst "
  + "ttl cmos eeprom").split(" "));
// Letters and digits as part numbers have them: lm386, tda2030a, 74hc595, 12v, 3d.
const PART_NUMBER = /^(?:[a-z]{1,4}\d+[a-z]*|\d+[a-z]{1,3}\d*)$/;

export function tagName(tag: string): string {
  if (Object.prototype.hasOwnProperty.call(TAG_NAMES, tag)) return TAG_NAMES[tag];
  const words = tag.split("-").map((word, i) => {
    if (INITIALS.has(word) || PART_NUMBER.test(word)) return word.toUpperCase();
    if (/^at(tiny|mega)/.test(word)) return `AT${word.slice(2)}`;
    return i ? word : word.charAt(0).toUpperCase() + word.slice(1);
  });
  return words.join(" ");
}

export function keptTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const kept = tags.filter((tag): tag is string => typeof tag === "string").map(postTag).filter(tag => tag.length > 1);
  return [...new Set(kept)].slice(0, POST_LIMITS.tags);
}

// Which parts say what a board is about, by their catalog names.
const PART_TAGS: [RegExp, string][] = [
  [/\b(NE)?55[56]\b/, "555"],
  [/arduino/i, "arduino"],
  [/feather/i, "feather"],
  [/esp32/i, "esp32"],
  [/esp8266|esp-01|nodemcu|wemos/i, "esp8266"],
  [/raspberry pi pico/i, "raspberry-pi-pico"],
  [/stm32/i, "stm32"],
  [/teensy/i, "teensy"],
  [/attiny/i, "attiny"],
  [/atmega/i, "avr"],
  [/guitar jack|footswitch/i, "guitar-pedal"],
  [/lm386|tda\d+|pam8403|audio|speaker|microphone|mp3/i, "audio"],
  [/lm317|78l?05|lm1117|buck|boost|transformer|bridge rectifier/i, "power-supply"],
  [/op amp|lm358|lm741|tl07[24]/i, "op-amp"],
  [/motor|servo|stepper/i, "motor"],
  [/relay/i, "relay"],
  [/sensor|thermistor|photoresistor|accelerometer/i, "sensor"],
  [/lcd|oled|7-segment|bar graph/i, "display"],
  [/bluetooth|radio|wi-fi/i, "wireless"],
  [/74hc|cd40|cd45/i, "logic"],
  [/charger|18650|coin cell/i, "battery"],
];
// Chips and modules people look for by number, without the letters that only name a package or a grade.
const PART_NUMBERS = /\b(?:(?:LM|TL|TDA|CD|ULN|MAX|MCP|PAM|DRV|DHT|BME|BMP|MPU|SIM|TP|ADS|PCF|WS|SSD|TSOP)\d{2,5}|74HC\d{2,3}|NE5532|L293D|A4988|DS18B20|HC-SR04)/g;

// The build a post is about: the board, or the breadboard of a project with nothing on its board.
const shownLayout = (file: ProjectFile) => layoutProject(file, initialLayout(file));

// Tags the board itself suggests: what its parts are for. (What it's made on has lists of its own.)
export function suggestedTags(file: ProjectFile): string[] {
  const names = partList(shownLayout(file)).map(row => row.part);
  const topics = PART_TAGS.filter(([part]) => names.some(name => part.test(name))).map(([, tag]) => tag);
  const numbers = names.flatMap(name => name.match(PART_NUMBERS) ?? []).map(postTag);
  const tags = [...new Set([...topics, ...numbers])];
  // Nearly every board has an LED to say it's on: it says what one is about only when little else does.
  if (tags.length < 2 && names.some(name => /\bled\b/i.test(name))) tags.push("led");
  return tags.slice(0, 8);
}

// The words of a story without its Markdown marks, on one line.
export function storyText(story: string): string {
  return story
    .replace(/\[([^[\]\n]+)\]\(https?:\/\/[^\s]*\)/g, "$1")
    .replace(/^\s{0,3}(?:#{1,6}|[-*+]|\d+[.)])\s+/gm, "")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// The heading a project's description starts with, if it does.
const FIRST_HEADING = /^\s*#{1,6}[ \t]+(.+?)[ \t#]*(?:\n|$)/;

// A first go at the title: the project's name, unless nobody gave it one.
export const suggestedTitle = (name: string, description: string | undefined): string =>
  oneLine(name || storyText(FIRST_HEADING.exec(description ?? "")?.[1] ?? ""), POST_LIMITS.title.max);

// A first go at the story: what the project says of itself, less a heading that would repeat the title over it.
export const suggestedStory = (description: string | undefined): string => (description ?? "").replace(FIRST_HEADING, "").trimStart();

// `text` cut to `max` characters at a word, with an ellipsis if there was more.
export function shortened(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:–-]+$/, "")}…`;
}

// A first go at the summary: the opening sentence or two of what the project says of itself.
export function suggestedSummary(description: string | undefined): string {
  const paragraph = (description ?? "").split(/\n\s*\n/).find(part => part.trim() && !/^\s*#/.test(part)) ?? "";
  let summary = "";
  // A sentence ends at a full stop with a space after it, not at the one in "9.5 V".
  for (const written of storyText(paragraph).match(/\S.*?(?:[.!?](?=\s|$)|$)/g) ?? []) {
    // A link at its end can go. One in the middle would leave a hole, so the whole sentence does.
    const sentence = written.replace(/[\s:(]*https?:\/\/[^\s)]+?\)?[.!?]?$/, ".");
    if (sentence.includes("://")) continue;
    if (summary && `${summary} ${sentence}`.length > POST_LIMITS.summary.max) break;
    summary += `${summary ? " " : ""}${sentence}`;
  }
  if (summary.length <= POST_LIMITS.summary.max) return summary;
  // One long sentence: up to where it starts to list or explain, which reads better than words cut off.
  const clause = /^(.{40,}?)\s*[:;](?=\s)/.exec(summary.slice(0, POST_LIMITS.summary.max))?.[1];
  return clause ? `${clause}.` : shortened(summary, POST_LIMITS.summary.max);
}

const oneLine = (value: unknown, max: number) =>
  // eslint-disable-next-line no-control-regex
  typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max).trim() : "";

// Text of several lines as it's kept: characters nobody can see taken out, no more than two empty lines together.
const severalLines = (value: unknown) => typeof value === "string"
  // eslint-disable-next-line no-control-regex
  ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\n{4,}/g, "\n\n\n").trim()
  : "";

export const keptRevisionNote = (value: unknown) => oneLine(value, POST_LIMITS.revisionNote);

// A caption as it's kept.
export const keptCaption = (value: unknown) => oneLine(value, POST_LIMITS.caption) || undefined;

// What was written, as it's kept: spaces tidied, characters nobody can see (which can turn a line's
// direction round) taken out, everything cut to its limit. Anything that isn't text is empty.
export function tidyPostText(raw: Partial<Record<keyof PostText, unknown>>): PostText {
  return {
    title: oneLine(raw.title, POST_LIMITS.title.max),
    summary: oneLine(raw.summary, POST_LIMITS.summary.max),
    story: severalLines(raw.story).slice(0, POST_LIMITS.story.max),
    tags: keptTags(raw.tags),
    author: keptAuthorName(raw.author),
    stage: buildStage(raw),
    feedback: raw.feedback === true,
    question: raw.feedback === true ? oneLine(raw.question, POST_LIMITS.question) : "",
    built: buildStage(raw) === "built",
  };
}

// The public name on an account's posts and comments, as it's kept.
export const keptAuthorName = (value: unknown) => oneLine(value, POST_LIMITS.author.max);

// A comment as it's kept. Not cut to its limit, as a story is: half an answer is worse than being asked for a shorter one.
export const keptComment = severalLines;

// Why a comment can't be posted as it is; undefined when it can.
export function commentProblem(text: string): string | undefined {
  const {min, max} = COMMENT_LIMITS.text;
  if (storyText(text).length < min) return "Write something first.";
  return text.length > max ? `That's ${text.length.toLocaleString("en")} characters. A comment can have up to ${max.toLocaleString("en")}.` : undefined;
}

export type PostField = "title" | "summary" | "story" | "author" | "photos" | "tags" | "board";

export interface PostCheck {
  field: PostField;
  // As a line of the dialog's checklist: what it asks for.
  label: string;
  done: boolean;
  // Without it the post can't be published; the others only make it better.
  needed: boolean;
}

// What a post needs, and what would make it better, for the editor's checklist and the server.
// `photos`: real ones, not the editor's 3D picture.
export function postChecks(text: PostText, {photos, parts}: {photos: number; parts: number}): PostCheck[] {
  const story = storyText(text.story).length;
  const {title, summary, author} = POST_LIMITS;
  const checks: PostCheck[] = [
    {field: "board", label: `A board with at least ${POST_LIMITS.parts} parts`, done: parts >= POST_LIMITS.parts, needed: true},
    {field: "title", label: "A title", done: text.title.length >= title.min, needed: true},
    {field: "summary", label: "One line that says what it does", done: text.summary.length >= summary.min, needed: true},
    {field: "author", label: "The name to show with it", done: text.author.length >= author.min, needed: true},
    {field: "photos", label: "A photo of the finished build", done: photos > 0, needed: false},
    {field: "story", label: "How it works and what you learned", done: story >= 400, needed: false},
    {field: "tags", label: "Two tags or more, so people find it", done: text.tags.length > 1, needed: false},
  ];
  return checks;
}

// What still stops it being published, in one line; undefined when nothing does.
export function postProblem(text: PostText, on: {photos: number; parts: number}): string | undefined {
  const missing = postChecks(text, on).find(check => check.needed && !check.done);
  if (!missing) return undefined;
  switch (missing.field) {
    case "board": return `Put at least ${POST_LIMITS.parts} parts on the board first.`;
    case "title": return `Give it a title of at least ${POST_LIMITS.title.min} characters.`;
    case "summary": return `Say in one line what it does, in at least ${POST_LIMITS.summary.min} characters.`;
    case "author": return `Add the name to show with it, at least ${POST_LIMITS.author.min} characters long.`;
    default: return missing.label;
  }
}

// What a card says about the board: "Perfboard · 14 parts · 9 wires".
export function boardFacts(file: ProjectFile): {type: ProjectFile["board"]["type"]; parts: number; wires: number} {
  const project = shownLayout(file);
  return {
    type: project.board.type,
    parts: partList(project).length,
    wires: project.wires.filter(wire => !isSolderPath(wire)).length,
  };
}

// Why a board can't be published at all, whatever is written about it; undefined when it can.
export function boardProblem(file: ProjectFile): string | undefined {
  const most = POST_LIMITS.board;
  const fits = [file, ...(file.breadboard ? [file.breadboard] : [])].every(({board, wires, placedIcs, placedStandardComponents, placedAdvancedComponents}) =>
    board.cols * board.rows <= most.holes && wires.length <= most.wires
      && placedIcs.length + placedStandardComponents.length + placedAdvancedComponents.length <= most.parts);
  const [holes, parts, wires] = [most.holes, most.parts, most.wires].map(count => count.toLocaleString("en"));
  return fits ? undefined : `This board is too big to publish. A build can have up to ${holes} holes, ${parts} parts and ${wires} wires.`;
}

// The board as it's published: without what only its owner has a use for, the rest of their custom chips and
// what the project says of itself, as the post says that (and a story may leave out what a note to
// oneself doesn't).
export function publicBoard(file: ProjectFile): ProjectFile {
  const chips = new Set([...file.placedIcs, ...(file.breadboard?.placedIcs ?? [])].map(ic => ic.name));
  const board = {...file, customIcs: projectIcEntries(file.customIcs.filter(ic => chips.has(ic.name)), file)};
  delete board.description;
  return board;
}

// What makes a board the same as another whatever its parts are called: what's on it and where.
export function boardLikeness(file: ProjectFile): string {
  const project = shownLayout(file);
  const {board} = project;
  const things = [
    ...project.placedIcs.map(part => [part.name, part.at, part.rotation]),
    ...project.placedStandardComponents.map(part => [part.definitionId, part.from, part.to]),
    ...project.placedAdvancedComponents.map(part => [part.definitionId, part.at, part.rotation]),
    ...project.wires.map(wire => [wire.from, wire.to]),
  ];
  return JSON.stringify([board.type, board.cols, board.rows, ...things.map(thing => JSON.stringify(thing)).sort()]);
}

// Text that shouts: a title in capitals, but for the names parts really have (NE555, LED, GND).
export function shouts(text: string): boolean {
  const words = text.split(/\s+/).filter(word => /[A-Za-z]{4,}/.test(word) && !/\d/.test(word) && !isPowerName(word));
  return words.length > 2 && words.every(word => word === word.toUpperCase());
}
