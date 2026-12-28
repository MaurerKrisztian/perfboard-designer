import {holeName, breadboardAt, breadboardBlocks, breadboardShape, breadboardSummary, isOnBoard, partPins, ProjectFile, railColumnsText, widthAcross} from "./editor";
import {plural} from "./text";

// A project in a few words, for the top of replies.

export const boardSummary = (board: ProjectFile["board"]) =>
  (board.panels ? board.panels.map(p => {
    const strips = p.type === "stripboard" ? " " + p.strips : "";
    const corner = holeName(p, [0, 0]);
    return `${p.id}${p.name ? " (" + p.name + ")" : ""} ${p.cols}×${p.rows} ${p.type}${strips}, ${p.id}:${corner} at [${p.x},${p.y}]`;
  }).join(" / ") : board.type === "breadboard" ? breadboardName(board) : `${board.cols}×${board.rows} ${board.type}`)
  + (board.offBoardSpace ? `, with ${board.offBoardSpace} holes of space round it for parts off it` : "");

type Breadboard = Extract<ProjectFile["board"], {type: "breadboard"}>;

const breadboardName = (board: Breadboard) => {
  const {name, tiePoints} = breadboardSummary(board);
  const several = board.arrangement
    ? `s, arranged ${JSON.stringify(board.arrangement)}${board.gap === undefined ? "" : `, ${plural(board.gap, "row")} between one and the next below`}` : "";
  return `${name.toLowerCase()} breadboard${several} (${tiePoints} holes, a ${board.cols}×${board.rows} grid)`;
};

// The same in a sentence: "a half size breadboard (…)".
export const aBreadboard = (board: Breadboard) => `${board.arrangement ? "" : "a "}${breadboardName(board)}`;

// How things are placed on breadboards: a hole goes by the name printed on it.
function breadboardNamesText(board: Breadboard): string {
  const labels = breadboardBlocks(board).map(({label}) => label);
  const example = (label: string, name: string) => `"${label ? `${label}:` : ""}${name}"`;
  const names = [example(labels[0], "e5"), ...(breadboardShape(board.size).rails.length ? [example(labels[labels.length - 1], "top +12")] : [])];
  return `Holes go by the names printed on them: ${names.join(", ")}.`;
}

// What joins several breadboards, and which two a dev board goes across, and where; nothing to say of
// one.
function severalBreadboardsText(board: Breadboard): string {
  if (!board.arrangement) return "";
  const blocks = breadboardBlocks(board);
  const pairs = blocks.flatMap(upper => {
    const below = blocks.find(({across, down}) => across === upper.across && down === upper.down + 1);
    return below ? [{upper: upper.label, lower: below.label}] : [];
  });
  const width = pairs.length ? widthAcross(board.size, board.gap ?? 0) : undefined;
  return "Each has strips and rails of its own: only jumper wires join them."
    + (width ? ` A dev board ${width} wide goes across two, its pins in ${pairs.map(({upper, lower}) => `${upper}'s row a and ${lower}'s row j`).join(", or ")} (add_part's \`at\`: "${pairs[0].upper}:a5"), which leaves four free holes by every pin.` : "");
}

// What to know of the breadboards once they've been set up or added to.
export const breadboardPlacesText = (board: Breadboard) => [breadboardNamesText(board), severalBreadboardsText(board)].filter(Boolean).join(" ");

// Which of several breadboards each part stands on, by their letters: under "A+B" one across the two.
export function partsByBreadboard(project: ProjectFile): Record<string, string[]> | undefined {
  const {board} = project;
  if (board.type !== "breadboard" || !board.arrangement) return undefined;
  const on: Record<string, string[]> = Object.fromEntries(breadboardBlocks(board).map(({label}) => [label, []]));
  for (const {ref, pins} of partPins(project)) {
    const labels = new Set(pins.flatMap(pin => isOnBoard(board, pin.at) ? breadboardAt(board, pin.at)?.label ?? [] : []));
    if (labels.size) (on[[...labels].sort().join("+")] ??= []).push(ref);
  }
  return on;
}

// How a breadboard's holes are joined, for whoever reads its picture.
export function breadboardLayoutText(board: Breadboard): string {
  const {columns, upper, lower, rails} = breadboardShape(board.size);
  const {label, left, top} = breadboardBlocks(board)[0];
  const corner = (name: string, row: number) => `${label ? `${label}:` : ""}${name} is [${left + 1}, ${top + row}]`;
  return [
    breadboardNamesText(board),
    `In each column, 1-${columns}, rows a-e are one strip of five joined holes and rows f-j another: a chip lies across the channel between them, its pins in rows e and f.`,
    rails.length
      ? `Each rail (${rails.map(rail => `${rail.side} ${rail.sign === "+" ? "+" : "−"}`).join(", ")}) is joined all along, its holes at columns ${railColumnsText(board.size)}.`
      : "No power rails.",
    "A hole takes one lead or one wire end: join things by putting them in the same strip.",
    severalBreadboardsText(board),
    `[column, row] works too, counted over the whole grid: ${corner("j1", upper[0])}, ${corner("a1", lower[4])}.`,
  ].filter(Boolean).join(" ");
}

export const partCount = (project: ProjectFile) =>
  project.placedIcs.length + project.placedStandardComponents.length + project.placedAdvancedComponents.length;
