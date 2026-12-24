export interface AnswerTable {
  header: string[];
  align: ("left" | "center" | "right")[];
  rows: string[][];
}

// Only treat a pipe as a column break outside inline code. Some copied answers
// escape the opening pipe and end each row with a Markdown hard break.
function cells(line: string) {
  const text = line.trim().replace(/^\\\|/, "|").replace(/\|\\$/, "|");
  if (!text.includes("|")) return;
  const parts: string[] = [];
  let cell = "";
  let code = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && text[i + 1] === "|") {
      cell += "|";
      i++;
    } else if (ch === "|" && !code) {
      if (i > 0) parts.push(cell.trim());
      cell = "";
    } else {
      if (ch === "`") code = !code;
      cell += ch;
    }
  }
  if (cell) parts.push(cell.trim());
  return parts;
}

// Keep ordinary Markdown together for the editor's existing renderer. Require
// a matching delimiter row so prose and partial streamed headers stay text.
export function answerBlocks(text: string): (string | AnswerTable)[] {
  const lines = text.split(/\r\n?|\n/);
  const blocks: (string | AnswerTable)[] = [];
  let start = 0;
  let fence = "";
  for (let i = 0; i < lines.length - 1; i++) {
    const marker = /^\s*(`{3,}|~{3,})/.exec(lines[i])?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker.startsWith(fence)) fence = "";
      continue;
    }
    if (fence || !lines[i + 1].includes("-")) continue;
    const divider = cells(lines[i + 1]);
    if (!divider?.length || !divider.every(value => /^:?-+:?$/.test(value))) continue;
    const header = cells(lines[i]);
    if (header?.length !== divider.length) continue;
    const table: AnswerTable = {
      header, rows: [],
      align: divider.map(value => !value.endsWith(":") ? "left" : value.startsWith(":") ? "center" : "right"),
    };
    const before = lines.slice(start, i).join("\n").trim();
    if (before) blocks.push(before);
    blocks.push(table);
    i++;
    while (i + 1 < lines.length) {
      const row = cells(lines[i + 1]);
      if (!row?.length) break;
      table.rows.push(row);
      i++;
    }
    start = i + 1;
  }
  const after = lines.slice(start).join("\n").trim();
  if (after) blocks.push(after);
  return blocks;
}
