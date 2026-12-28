import {withParts} from "../../project-file/autoplace/placement";
import type {Preview, Quality} from "./edits";
import {boardImage} from "./review-image";
import type {Reply} from "./api";

export const reviewPasses: Record<Quality, number> = {fast: 0, balanced: 3, thorough: 6};

// Render only generated entries on a fresh board. Never copy original labels, notes,
// parts, project metadata or wiring into the image sent to the reviewer.
export function proposedBoard(preview: Preview) {
  const {cols, rows} = preview.project.board;
  return withParts({
    version: 16, board: {type: "perfboard", cols, rows}, pads: [], customIcs: [],
    wires: preview.wires, placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [],
  }, preview.parts);
}

export async function reviewData(reply: Reply, preview?: Preview, problem?: string) {
  const draft = JSON.stringify({
    summary: reply.text.slice(0, 800), changes: reply.proposal, layout: reply.layout,
    routing: preview?.routing, warnings: preview?.warnings.length,
    // Local failure messages can mention private parts. Only return a category.
    failure: problem ? problem.startsWith("Could not route") ? "Unrouted connection" :
      problem.startsWith("No room") ? "Placement failed" :
      problem.startsWith("Unknown pin") ? "Invalid pin" : "Rejected by editor checks" : undefined,
  });
  if (draft.length > 10000) throw new Error("Review too large");
  if (!preview?.parts.length && !preview?.wires.length) return {draft};
  return {draft, image: await boardImage(proposedBoard(preview))};
}
