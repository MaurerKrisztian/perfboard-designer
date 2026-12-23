// The picture beside an author's name on the builds site and in the editor's preview of it (docs/build-posts.md):
// a small board of their own, its colour and its trace made from their name, so nobody has to upload a face.

// Colours real boards come in.
const MASKS = ["#14603f", "#1b4f8f", "#8f2436", "#23262b", "#5b2f86", "#9a6a16", "#0f6b70"];

// A number that stays the same for the same text.
function numberOf(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}

// As an SVG element, sized by its `class`. `name`: the author's part of their page's address, which goes into the
// drawing only as a number.
export function makerMark(name: string, className = "avatar"): string {
  let bits = numberOf(name);
  const mask = MASKS[bits % MASKS.length];
  bits = Math.floor(bits / MASKS.length);
  const at = (index: number) => 8 + index * 8;
  // A walk over the holes: from the left edge to the right, up or down on its way.
  let row = bits % 4;
  let trace = `M0 ${at(row)}H${at(0)}`;
  const joints = [[0, row]];
  for (let col = 1; col < 4; col++) {
    bits = Math.floor(bits / 4) || numberOf(`${name}${col}`);
    row = (row + 1 + bits % 3) % 4;
    trace += `L${at(col)} ${at(row)}`;
    joints.push([col, row]);
  }
  trace += "H40";
  const holes = Array.from({length: 16}, (_, i) => `<circle cx="${at(i % 4)}" cy="${at(Math.floor(i / 4))}" r="1.5"/>`).join("");
  return `<svg class="${className}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="${mask}"/>`
    + `<g fill="#07100c" fill-opacity=".55">${holes}</g><path d="${trace}" fill="none" stroke="#e9c79f" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<g fill="#fff3e2">${joints.map(([col, y]) => `<circle cx="${at(col)}" cy="${at(y)}" r="2.7"/>`).join("")}</g></svg>`;
}
