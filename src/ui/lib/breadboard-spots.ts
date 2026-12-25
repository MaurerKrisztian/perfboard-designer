import {boardsIn, type BreadboardSetup, type BreadboardSpot} from "../../project-file/breadboard";

// What a button that adds a breadboard in a free place says: "Add a breadboard to the right of A".
export function addBreadboardText({arrangement}: BreadboardSetup, {across, down}: BreadboardSpot): string {
  const boards = boardsIn(arrangement);
  const at = (a: number, d: number) => boards.find(board => board.across === a && board.down === d)?.letter;
  // One on its own has no letter to say.
  if (!arrangement) return `Add a breadboard ${down ? "below" : "to the right"}`;
  const [side, letter] = [
    ["below", at(across, down - 1)], ["to the right of", at(across - 1, down)], ["above", at(across, down + 1)], ["to the left of", at(across + 1, down)],
  ].find(([, found]) => found) ?? [];
  return `Add a breadboard ${side} ${letter}`;
}
