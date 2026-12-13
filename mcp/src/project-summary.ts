import {breadboardShape, ProjectFile} from "./editor";

// A project in a few words, for the top of replies.

export const boardSummary = (board: ProjectFile["board"]) =>
  `${board.type === "breadboard" ? breadboardName(board.size) : `${board.cols}×${board.rows} ${board.type}`}${board.offBoardSpace ? `, with ${board.offBoardSpace} holes of space round it for parts off it` : ""}`;

const breadboardName = (size: Parameters<typeof breadboardShape>[0]) => {
  const shape = breadboardShape(size);
  return `${shape.name.toLowerCase()} breadboard (${shape.tiePoints} holes, a ${shape.cols}×${shape.rows} grid)`;
};

// Where a breadboard's holes are, for agents: its strips' rows and columns, the channel, the rails.
export function breadboardLayoutText(size: Parameters<typeof breadboardShape>[0]): string {
  const shape = breadboardShape(size);
  const rows = (list: number[]) => `rows ${list[0]}-${list[list.length - 1]}`;
  const groups: string[] = [];
  const cols = shape.rails[0]?.cols ?? [];
  for (let i = 0; i < cols.length; i += 5) groups.push(`${cols[i]}-${cols[Math.min(i + 4, cols.length - 1)]}`);
  const rails = shape.rails.length
    ? ` Rails, each joined all along: ${shape.rails.map(rail => `row ${rail.row} ${rail.side} ${rail.sign === "+" ? "+" : "−"}`).join(", ")}; their holes at columns ${groups.join(", ")}.`
    : " No power rails.";
  return `Its numbered columns 1-${shape.columns} each hold two strips of five joined holes: ${rows(shape.upper)} (j-f) above the channel and ${rows(shape.lower)} (e-a) below it. `
    + `Rows ${shape.channel[0]}-${shape.channel[1]} are the channel, no holes: a chip straddles it, its pins in rows ${shape.upper[shape.upper.length - 1]} and ${shape.lower[0]}.`
    + `${rails} Columns 0 and ${shape.columns + 1}, and rows ${shape.numberRows.join(" and ")}, have no holes. A hole takes one lead or one wire end: join things by putting them in the same strip.`;
}

export const partCount = (project: ProjectFile) =>
  project.placedIcs.length + project.placedStandardComponents.length + project.placedAdvancedComponents.length;
