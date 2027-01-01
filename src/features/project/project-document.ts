import {netColoring, renderSchematicSvg, solderJoints} from "../../board-render";
import type {NetColoring, SvgIcons} from "../../board-render";
import {descriptionHtml} from "../../project-file/description";
import {boardSizeMm} from "../../project-file/board-size";
import {breadboardSummary} from "../../project-file/breadboard";
import {breadboardProject, hasLayoutItems, initialLayout, layoutEntries, LayoutKind, layoutProject} from "../../project-file/layouts";
import {computeNets, isPowerNet, Net, Netlist, pinName} from "../../project-file/nets";
import {groupPartList, billOfMaterials} from "../../project-file/part-list";
import {BoardProblem, checkBoard} from "../../project-file/board-checks";
import {problemText} from "../../project-file/problem-text";
import type {ProjectFile} from "../../project-file/project-file";
import {requiredNetReports} from "../../project-file/requirements";
import {isSolderPath} from "../../project-file/wire-path";
import {isSolderBridge} from "../../project-file/wire-lengths";
import {BuildItem, buildSteps, buildStepView, describeBuildSteps} from "../../project-file/build-order";
import {wireList, wireListSum, wireTotalLength} from "../../project-file/wire-list";
import {BOARD_PRINT_STYLE, boardPicture, checkBar, mm, CIRCUIT_VIEW, PrintInk, SOLDER_VIEW, TOP_VIEW, trueSizePicture} from "./print-board";
import {cuttingGuide, CUTTING_GUIDE_STYLE} from "./print-cutting-guide";
import {panelTitle} from "../../project-file/panels";
import {escapeHtml, printInFrame} from "./print-frame";
import {componentTable, IconFor, shoppingTable, wireLengthsHtml} from "./print-part-list";
import {facts, iconTile, Paper, PAPERS, plural, PRINT_STYLE, tag, today} from "./print-style";
import {embeddedIcons} from "./embedded-icons";
import {reportUsage} from "../analytics";

// File › Export PDF: one document about the project, its sections picked in the Export PDF dialog.
// An overview (the board, its figures and how its checks came out), its description, its schematic,
// the board from both sides and in the circuit view, the components and the shopping list, the wire lengths, its build steps, the nets,
// the checks, and the board at true size to work from. Everything comes from the project file, as the editor and the MCP server read it. It prints
// through the browser's own dialog (print-frame.ts), where "Save as PDF" makes the PDF.

export type PdfSection = "overview" | "description" | "schematic" | "breadboard" | "board" | "circuit" | "components" | "shopping" | "wires" | "build" | "nets" | "checks" | "cutting-guide" | "bare-wire" | "true-size";

// In the order they're printed, with what the dialog says about each.
export const PDF_SECTIONS: {id: PdfSection; label: string; description: string}[] = [
  {id: "overview", label: "Overview", description: "Name, size and figures, the board, and how its checks came out"},
  {id: "description", label: "Description", description: "What you wrote about this board"},
  {id: "schematic", label: "Schematic", description: "The circuit as it's drawn, each part as its symbol"},
  {id: "breadboard", label: "Breadboard", description: "The circuit built on a breadboard to try it, with each part's ref"},
  {id: "board", label: "Board pictures", description: "The top and the solder side, scaled to the page"},
  {id: "circuit", label: "Circuit view", description: "Every net in its own colour and the parts as symbols, to check the wiring"},
  {id: "components", label: "Components", description: "Every part with its icon, value and hole"},
  {id: "shopping", label: "Shopping list", description: "Parts grouped by value, with a box to tick for each"},
  {id: "wires", label: "Wire lengths", description: "Every wire's length to cut and how much to strip, with a box to tick as each is cut"},
  {id: "build", label: "Build steps", description: "The order to solder it in, lowest parts first: a picture and a box to tick for each step"},
  {id: "nets", label: "Nets", description: "Which pins each net joins, to check the build with a meter"},
  {id: "checks", label: "Checks", description: "Short circuits, parts in backwards, missing connections"},
  {id: "cutting-guide", label: "Wire cutting guide", description: "Insulated wires with strip marks and counts by colour and gauge. Print at 100%."},
  {id: "bare-wire", label: "Bare wire for solder paths", description: "Optional 1:1 cutting guide if you use bare wire along solder paths."},
  {id: "true-size", label: "True size, 1:1", description: "Top and solder side at 2.54 mm a hole, to lay parts on"},
];

export interface ProjectPdf {
  project: ProjectFile;
  layout?: LayoutKind;
  name: string;
  sections: PdfSection[];
  paper: Paper;
  // How much bigger to draw what's 1:1, for a printer that shrinks the page (printScale()).
  scale?: number;
  // "mono" draws the board's pictures for a black and white printer.
  ink?: PrintInk;
  // The schematic and circuit view with the US (ANSI) symbols.
  usSymbols?: boolean;
  iconFor: IconFor;
}

export async function exportProjectPdf(pdf: ProjectPdf) {
  printInFrame(projectDocument(pdf, await embeddedIcons(pdf.project)));
  reportUsage({name: "export", export_format: "pdf"});
}

// The page margins (mm), and what's left of a sheet inside them, portrait.
const MARGIN = {top: 14, side: 14, bottom: 16};
const printableArea = (paper: Paper) => ({
  width: PAPERS[paper].width - 2 * MARGIN.side,
  height: PAPERS[paper].height - MARGIN.top - MARGIN.bottom,
});
// What a true-size page's title and check bar take besides the board (mm).
const TRUE_SIZE_EXTRAS = 45;
// What the overview takes besides its board picture, and the Board section besides its two (mm),
// so the pictures are sized to fill the page they're on without spilling off it.
const COVER_EXTRAS = 117;
const BOARD_SECTION_EXTRAS = 83;
const CIRCUIT_SECTION_EXTRAS = 60;

// What the board's checks found: problems to fix, and things only worth a look. The problems are
// the shared checker's (board-checks.ts), as the Nets panel and the MCP server report them; pins
// and wires connected to nothing are listed from the nets, as the Nets panel lists them.
interface Checks {
  problems: BoardProblem[];
  sharedLeads: BoardProblem[];
  required: ReturnType<typeof requiredNetReports>;
  unconnected: Net[];
  stray: Net[];
}

function runChecks(project: ProjectFile, netlist: Netlist): Checks {
  const checks = checkBoard(project, netlist);
  return {
    sharedLeads: checks.filter(problem => problem.level === "note" && problem.kind === "wire-end-on-pin"),
    problems: checks.filter(problem => problem.level !== "note" && problem.kind !== "loose-pins" && problem.kind !== "stray-wires")
      .sort((a, b) => Number(b.level === "error") - Number(a.level === "error")),
    required: requiredNetReports(project, netlist.nets),
    unconnected: netlist.nets.filter(net => net.pins.length === 1),
    stray: netlist.nets.filter(net => net.pins.length === 0),
  };
}

const problemCount = (checks: Checks) =>
  checks.problems.length + checks.required.filter(report => !report.wired).length;
const noteCount = (checks: Checks) => checks.sharedLeads.length + (checks.unconnected.length ? 1 : 0) + (checks.stray.length ? 1 : 0);

function verdict(checks: Checks, linked: boolean): string {
  const see = linked ? ": see Checks" : "";
  const problems = problemCount(checks), notes = noteCount(checks);
  if (problems) return `<p class="verdict bad">${plural(problems, "problem")} to fix${see}</p>`;
  if (notes) return `<p class="verdict note">No problems found, ${plural(notes, "thing")} to look at${see}</p>`;
  return `<p class="verdict good">No problems found</p>`;
}

function sectionHead(number: number, title: string, intro: string): string {
  return `<header class="section-head"><span class="num">${String(number).padStart(2, "0")}</span>
    <div><h2>${escapeHtml(title)}</h2><p class="muted">${intro}</p></div></header>`;
}

const pinChip = (pin: Net["pins"][number], iconFor: IconFor) =>
  `<span class="pin">${iconTile(iconFor(pin.ref), true)}${escapeHtml(pinName(pin))}</span>`;

const GROUND = /^([ADP]?GND|VSS|V-)$/i;
function railBadge(net: Net): string {
  if (!isPowerNet(net)) return "";
  const ground = net.name?.split("/").every(name => GROUND.test(name));
  return `<span class="badge ${ground ? "ground" : "supply"}">${ground ? "Ground" : "Supply"}</span>`;
}

// A net's colour in the circuit view, as a dot: an SVG, since printing leaves CSS backgrounds out,
// ringed so a pale colour still shows on paper.
function netSwatch(net: Net, coloring: NetColoring): string {
  const color = coloring.pinColor(net.pins[0].ref, net.pins[0].pin);
  return color
    ? `<svg class="swatch" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.3" fill="${escapeHtml(color)}" stroke="#5d6b64" stroke-width="1.2"/></svg>`
    : "";
}

// With each net's colour in the circuit view before its name, given `coloring`.
function netsTable(nets: Net[], iconFor: IconFor, coloring?: NetColoring): string {
  const body = nets.map(net => `<tr>
      <td class="net-name"><strong>${coloring ? netSwatch(net, coloring) : ""}${escapeHtml(net.name ?? `Net (${pinName(net.pins[0])})`)}</strong>${railBadge(net)}</td>
      <td class="net-pins">${net.pins.map(pin => pinChip(pin, iconFor)).join("")}</td>
    </tr>`).join("");
  return `<table class="nets"><thead><tr><th>Net</th><th>Pins it joins</th></tr></thead><tbody>${body}</tbody></table>`;
}

// The build guide on paper (src/project-file/build-order.ts): each step with the board as it stands
// then, what it puts on marked (from below for the copper side's steps), beside a line to tick for
// each thing, as the editor's build mode lists them.
function buildSection(project: ProjectFile, icons: SvgIcons, iconFor: IconFor, ink: PrintInk): string {
  const steps = buildSteps(project);
  if (!steps.length) return `<p class="muted">Nothing to build yet.</p>`;
  const texts = describeBuildSteps(steps, project);
  const line = (item: BuildItem) => {
    const text = texts.get(item.key);
    const icon = item.kind === "part" || item.kind === "chip" ? iconTile(iconFor(item.ref), true) : `<span class="icon small"></span>`;
    return `<li><span class="tick"></span>${icon}<span><strong>${escapeHtml(text?.name ?? "")}</strong> ${escapeHtml(text?.what ?? "")}${
      text?.where ? `<span class="where">${escapeHtml(text.where)}</span>` : ""}${
      text?.length ? `<span class="length">${escapeHtml(text.length)}</span>` : ""}${
      text?.tip ? `<span class="tip">${escapeHtml(text.tip)}</span>` : ""}</span></li>`;
  };
  return steps.map((step, index) => {
    const view = buildStepView(project, steps, index);
    const picture = boardPicture(view.project, {...(step.copperSide ? SOLDER_VIEW : TOP_VIEW), build: {todo: view.todo, sockets: view.sockets}}, icons, `bs${index}-`, ink);
    return `<div class="build-step">
      <h3><span class="num">${index + 1}</span>${escapeHtml(step.title)}${step.copperSide ? `<span class="side">from the solder side</span>` : ""}</h3>
      ${step.note ? `<p class="muted note">${escapeHtml(step.note)}</p>` : ""}
      <div class="build-row"><figure class="build-pic">${picture}</figure><ul class="build-list">${step.items.map(line).join("")}</ul></div>
    </div>`;
  }).join("");
}

function checkCard(kind: "bad" | "note" | "good", title: string, body = ""): string {
  return `<div class="check ${kind}"><h3>${title}</h3>${body}</div>`;
}

function checksSection(checks: Checks, project: ProjectFile, iconFor: IconFor): string {
  const cards: string[] = [];
  for (const problem of checks.problems) {
    const text = problemText(problem, project);
    const icon = text.refs.length === 1 ? `${iconTile(iconFor(text.refs[0]), true)} ` : "";
    const pins = problem.kind === "rails-shorted" || problem.kind === "part-shorted"
      ? `<div class="chips">${problem.pins.map(pin => pinChip(pin, iconFor)).join("")}</div>` : "";
    cards.push(checkCard("bad", escapeHtml(text.title), `<p>${icon}${escapeHtml(text.detail)}</p>${pins}`));
  }
  for (const problem of checks.sharedLeads) {
    const text = problemText(problem, project);
    cards.push(checkCard("note", escapeHtml(text.title), `<p>${escapeHtml(text.detail)}</p>`));
  }
  const required = checks.required;
  if (required.length) {
    const missing = required.filter(report => !report.wired);
    const title = missing.length
      ? `Required connections: ${required.length - missing.length} of ${required.length} wired`
      : `Required connections: all ${required.length} wired`;
    const body = missing.map(report => `<p><strong>${escapeHtml(report.name ?? "A net")}</strong> isn't wired yet: ${report.pins.map(pin => tag(pin.name, !pin.onBoard)).join("")}</p>`).join("");
    cards.push(checkCard(missing.length ? "bad" : "good", title, body));
  }
  if (checks.unconnected.length) {
    cards.push(checkCard("note", `${plural(checks.unconnected.length, "pin")} not connected`,
      `<p>Fine for pins left unused on purpose; otherwise they still need wiring.</p><div class="chips">${checks.unconnected.map(net => pinChip(net.pins[0], iconFor)).join("")}</div>`));
  }
  if (checks.stray.length) {
    cards.push(checkCard("note", `${plural(checks.stray.length, "wire")} ${checks.stray.length === 1 ? "connects" : "connect"} no pins`,
      `<p>Probably left over from an edit: ${checks.stray.length === 1 ? "it joins" : "they join"} nothing to anything.</p>`));
  }
  if (!problemCount(checks) && !noteCount(checks) && !required.length) {
    cards.push(checkCard("good", "All clear", "<p>No problems found, and every pin is connected.</p>"));
  }
  return cards.join("");
}

function trueSizePages(project: ProjectFile, icons: SvgIcons, paper: Paper, scale: number, ink: PrintInk): {html: string; landscape: boolean} {
  const {width, height, nominal} = boardSizeMm(project.board);
  const area = printableArea(paper);
  const drawn = {width: width * scale, height: height * scale};
  const fitsPortrait = drawn.width <= area.width && drawn.height <= area.height - TRUE_SIZE_EXTRAS;
  const fitsLandscape = drawn.width <= area.height && drawn.height <= area.width - TRUE_SIZE_EXTRAS;
  const landscape = !fitsPortrait && fitsLandscape;
  const warning = fitsPortrait || fitsLandscape ? ""
    : `<p class="warning">At ${mm(width)} × ${mm(height)} mm this board is bigger than ${PAPERS[paper].label} paper: print these pages on larger paper, or they'll be cut off.</p>`;
  const page = (title: string, view: typeof TOP_VIEW, prefix: string) => `
    <section class="page true-page${landscape ? " landscape" : ""}">
      <h2 class="true-title">${title} <span class="muted">· 1:1, ${mm(width)} × ${mm(height)} mm ${nominal ? "nominal" : "estimated outline"}</span></h2>
      ${warning}
      ${trueSizePicture(project, view, icons, prefix, scale, ink)}
      ${checkBar(scale)}
    </section>`;
  return {
    html: page("Top: the component side", TOP_VIEW, "t1-") + page("Solder side, seen from below", SOLDER_VIEW, "t2-"),
    landscape,
  };
}

// Only the soldered layout has a reverse side and a soldering order.
export function pdfSections(file: ProjectFile, layout: LayoutKind) {
  const {wires} = layoutEntries(file, layout);
  return PDF_SECTIONS.filter(({id}) =>
    (id !== "description" || file.description) && (id !== "schematic" || file.schematic)
    && (id !== "cutting-guide" || wires.some(wire => !isSolderPath(wire)))
    && (id !== "bare-wire" || wires.some(wire => isSolderPath(wire) && !isSolderBridge(wire)))
    && (id !== "breadboard" || (file.breadboard && hasLayoutItems(file.breadboard)))
    && (layout === "board" || (id !== "board" && id !== "build" && id !== "true-size")));
}

export function projectDocument({project: file, layout = initialLayout(file), name, sections, paper, scale = 1, ink = "color", usSymbols, iconFor}: ProjectPdf, icons: SvgIcons): string {
  const project = layoutProject(file, layout);
  const wanted = new Set(pdfSections(file, layout).map(section => section.id).filter(id => sections.includes(id)));
  const netlist = computeNets(project);
  const checks = runChecks(project, netlist);
  const rows = billOfMaterials(project);
  const groups = groupPartList(rows);
  const nets = netlist.nets.filter(net => net.pins.length > 1);
  // The circuit view's colours, for its picture's nets to be found in the nets table.
  const coloring = wanted.has("circuit") ? netColoring(project) : undefined;
  const jumpers = project.wires.filter(wire => !isSolderPath(wire)).length;
  const solderPaths = project.wires.length - jumpers;
  const board = project.board;
  const size = boardSizeMm(board);
  const boardLine = board.panels ? board.panels.map(p => `${escapeHtml(panelTitle(p))}, ${p.cols} × ${p.rows} ${p.type}`).join(" / ")
    : board.type === "breadboard"
    ? `${breadboardSummary(board).name} breadboard · ${breadboardSummary(board).tiePoints} holes`
    : `${board.type === "stripboard" ? "Stripboard" : "Perfboard"} · ${board.cols} × ${board.rows} holes · ${mm(size.width)} × ${mm(size.height)} mm${size.nominal ? "" : " (approx.)"}`;

  // Numbered as they come, the overview not counted.
  const order = PDF_SECTIONS.filter(section => wanted.has(section.id) && section.id !== "overview" && section.id !== "true-size");
  const numberOf = (id: PdfSection) => order.findIndex(section => section.id === id) + 1;
  const parts: string[] = [];

  if (wanted.has("overview")) {
    const contents = PDF_SECTIONS.filter(section => wanted.has(section.id) && section.id !== "overview")
      .map(section => `<li><span class="num">${section.id === "true-size" ? "1:1" : String(numberOf(section.id)).padStart(2, "0")}</span>${escapeHtml(section.label)}</li>`).join("");
    parts.push(`<section class="cover">
      <p class="brand">Perfboard Designer · Project sheet</p>
      <h1>${escapeHtml(name)}</h1>
      <p class="subtitle muted">${boardLine} · ${escapeHtml(today())}</p>
      ${verdict(checks, wanted.has("checks"))}
      ${facts([
        [String(rows.length), rows.length === 1 ? "part" : "parts"],
        [String(groups.length), groups.length === 1 ? "kind" : "kinds"],
        [String(nets.length), nets.length === 1 ? "net" : "nets"],
        [String(jumpers), jumpers === 1 ? "wire" : "wires"],
        ...(solderPaths ? [[String(solderPaths), solderPaths === 1 ? "solder path" : "solder paths"] as [string, string]] : []),
        ...(board.type === "breadboard" ? [] : [[String(solderJoints(project).length), "joints"] as [string, string]]),
      ])}
      <figure class="frame hero">${boardPicture(project, TOP_VIEW, icons, "c-", ink)}</figure>
      ${contents ? `<ol class="contents">${contents}</ol>` : ""}
    </section>`);
  }
  if (wanted.has("description")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("description"), "Description", "What this board is and how it works.")}
      <div class="description">${descriptionHtml(project.description ?? "")}</div>
    </section>`);
  }
  if (wanted.has("schematic") && project.schematic) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("schematic"), "Schematic", "The circuit as it's drawn: each part as its symbol, joined by wires, and by labels wherever two have one name. The board is built to it.")}
      <figure class="frame schematic">${renderSchematicSvg(project.schematic, {idPrefix: "sch-", view: {usSymbols}})}</figure>
    </section>`);
  }
  if (wanted.has("breadboard")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("breadboard"), "Breadboard", "Each column has two separate groups of five connected holes, one on each side of the channel.")}
      <figure class="frame circuit">${boardPicture(breadboardProject(file), TOP_VIEW, icons, "bb-")}</figure>
    </section>`);
  }
  if (wanted.has("board")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("board"), "Board", "As the editor draws it: the top with each part's ref, and the solder side as you'll hold it to solder, every joint marked.")}
      <figure class="frame side"><figcaption>Top · the component side</figcaption>${boardPicture(project, TOP_VIEW, icons, "b1-", ink)}</figure>
      <figure class="frame side"><figcaption>Solder side · seen from below</figcaption>${boardPicture(project, SOLDER_VIEW, icons, "b2-", ink)}</figure>
    </section>`);
  }
  if (wanted.has("circuit")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("circuit"), "Circuit view", `The board drawn to check its wiring: every net in a colour of its own, on its wires, strips and holes and on the leads of the parts it reaches, and the parts as their schematic symbols. Pins in different colours are never connected.${wanted.has("nets") ? " The nets table gives each net's colour." : ""}`)}
      <figure class="frame circuit">${boardPicture(project, {...CIRCUIT_VIEW, usSymbols}, icons, "s-")}</figure>
    </section>`);
  }
  if (wanted.has("components")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("components"), "Components", `${plural(rows.length, "part")} on the board, by ref. Hole: where pin 1 goes.`)}
      ${rows.length ? componentTable(rows, iconFor) : `<p class="muted">No parts yet.</p>`}
    </section>`);
  }
  if (wanted.has("shopping")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("shopping"), "Shopping list", `${plural(groups.length, "different part")}, ${plural(rows.length, "part")} in all. Tick them off as you get them.`)}
      ${groups.length ? shoppingTable(groups, iconFor) : `<p class="muted">No parts yet.</p>`}
    </section>`);
  }
  const guides = order.filter(({id}) => id === "cutting-guide" || id === "bare-wire");
  const wires = wanted.has("wires") || guides.length ? wireList(project) : [];
  if (wanted.has("wires")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("wires"), "Wire lengths", wires.length
        ? `${plural(wires.length, "piece")} of wire to cut, ${wireTotalLength(wireListSum(wires))} in all, so they're ready before you start. Tick each one as it's cut.`
        : "Every piece of wire to cut, with how much to strip.")}
      ${wires.length ? wireLengthsHtml(wires, project.board) : `<p class="muted">No wires to cut.</p>`}
    </section>`);
  }
  if (wanted.has("build")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("build"), "Build steps", "The order to solder it in, lowest parts first, so the board rests on what you're soldering when you turn it over. Each picture shows the board as it stands at that step, what goes in marked. Tick each line as it's soldered.")}
      ${buildSection(project, icons, iconFor, ink)}
    </section>`);
  }
  if (wanted.has("nets")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("nets"), "Nets", `Each group of pins the board joins. On the finished board, a meter should beep between any two pins of one net, and between no two nets.${coloring ? " The dot by each net is its colour in the circuit view." : ""}`)}
      ${nets.length ? netsTable(nets, iconFor, coloring) : `<p class="muted">Nothing is connected yet.</p>`}
    </section>`);
  }
  if (wanted.has("checks")) {
    parts.push(`<section class="section">
      ${sectionHead(numberOf("checks"), "Checks", "What the editor's checks find on this board.")}
      ${checksSection(checks, project, iconFor)}
    </section>`);
  }
  const trueSize = wanted.has("true-size") ? trueSizePages(project, icons, paper, scale, ink) : undefined;
  const area = printableArea(paper);
  for (const {id, label} of guides) {
    const bare = id === "bare-wire";
    const pieces = wires.filter(row => (row.length.kind === "bare") === bare);
    const instructions = bare ? "Tick each length when done." : "Strip to the dashed marks. Tick each colour and gauge when done.";
    const heading = sectionHead(numberOf(id), label,
      `${escapeHtml(name)} · ${plural(pieces.length, "piece")}. Align one end with the left mark and cut at the right mark. ${instructions}`);
    parts.push(cuttingGuide(pieces, area.width, heading, scale));
  }
  if (trueSize) parts.push(trueSize.html);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(`${name} project sheet`)}</title>
<style>
  @page { size: ${PAPERS[paper].css}; margin: ${MARGIN.top}mm ${MARGIN.side}mm ${MARGIN.bottom}mm; }
  @page wide { size: ${PAPERS[paper].css} landscape; }
  ${PRINT_STYLE}
  ${BOARD_PRINT_STYLE}
  ${CUTTING_GUIDE_STYLE}

  /* The overview has its page; the sections then run on, each well apart. True-size pages are
     pages of their own, as they must be. */
  .cover { break-after: page; }
  .section + .section { margin-top: 14mm; }
  .page { break-before: page; }
  body > section:first-child { break-before: auto; }

  .cover h1 { margin: 0; font-size: 34pt; line-height: 1.1; letter-spacing: -0.01em; }
  .cover .subtitle { margin: 2mm 0 6mm; font-size: 12.5pt; }
  .verdict { display: inline-block; margin: 0 0 5mm; padding: 2mm 4.5mm; border-radius: 10mm; font-weight: 600; font-size: 11.5pt; }
  .verdict::before { margin-right: 1.5mm; }
  .verdict.good { background: #e6f4ea; color: #1e6b37; }
  .verdict.good::before { content: "✓"; }
  .verdict.note { background: #fdf3dc; color: #8a5a00; }
  .verdict.note::before { content: "●"; }
  .verdict.bad { background: #fde7e4; color: #b42318; }
  .verdict.bad::before { content: "!"; font-weight: 800; }

  .frame { margin: 6mm 0 0; padding: 5mm; border-radius: 3mm; background: #f4f1ec; text-align: center; break-inside: avoid; }
  .frame svg { display: block; margin: 0 auto; width: 100%; height: auto; }
  .hero svg { max-height: ${mm(area.height - COVER_EXTRAS)}mm; }
  /* Both sides fit on one page, under the section's heading. */
  .side svg { max-height: ${mm((area.height - BOARD_SECTION_EXTRAS) / 2)}mm; }
  /* The circuit view and the schematic each fill a page of their own. */
  .circuit svg, .schematic svg { max-height: ${mm(area.height - CIRCUIT_SECTION_EXTRAS)}mm; }
  .frame figcaption { margin-bottom: 3mm; color: #5d6b64; font-size: 10.5pt; font-weight: 600; text-align: left; }

  .contents { display: flex; flex-wrap: wrap; gap: 2.5mm 7mm; margin: 8mm 0 0; font-size: 12pt; padding: 0; list-style: none; color: #5d6b64; }
  .contents .num { margin-right: 1.5mm; color: #b5713a; font-weight: 700; }

  .section-head { display: flex; gap: 4mm; align-items: flex-start; margin-bottom: 5mm; padding-bottom: 4mm;
    border-bottom: 2px solid #d08c4c; break-after: avoid; }
  .section-head .num { color: #d08c4c; font-size: 28pt; font-weight: 700; line-height: 1; }
  .section-head h2 { margin: 0; font-size: 20pt; line-height: 1.2; }
  .section-head p { margin: 1mm 0 0; font-size: 11pt; }

  .description { font-size: 11.5pt; line-height: 1.5; overflow-wrap: anywhere; }
  .description > :first-child { margin-top: 0; }
  .description h2, .description h3, .description h4 { margin: 5mm 0 1.5mm; line-height: 1.25; break-after: avoid; }
  .description h2 { font-size: 15pt; }
  .description h3 { font-size: 13pt; }
  .description h4 { font-size: 11.5pt; }
  .description p, .description ul, .description ol { margin: 0 0 2.5mm; }
  .description ul, .description ol { padding-left: 6mm; }
  .description code { padding: 0.2mm 1mm; border-radius: 1mm; background: #f4f1ec; font: 600 9.5pt/1.35 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .description a { color: #7a4518; }

  .nets .net-name { width: 36mm; vertical-align: top; font-size: 11pt; }
  .nets .net-name strong { display: block; }
  .swatch { display: inline-block; width: 3mm; height: 3mm; margin-right: 1.6mm; vertical-align: -0.2mm; }
  .badge { display: inline-block; margin-top: 1mm; padding: 0.2mm 1.6mm; border-radius: 1.2mm; font-size: 8.5pt; font-weight: 700; }
  .badge.supply { background: #f6e9dc; color: #7a4518; }
  .badge.ground { background: #e3e7e5; color: #16201c; }
  .pin, .chips .pin { display: inline-flex; align-items: center; gap: 1.2mm; margin: 0.6mm 2mm 0.6mm 0;
    font: 600 9pt/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: nowrap; }

  .check { margin-bottom: 4mm; padding: 4mm 5mm; border-left: 1.2mm solid; border-radius: 1.5mm; background: #fafaf8; break-inside: avoid; }
  .check h3 { margin: 0 0 1.5mm; font-size: 13pt; }
  .check p { margin: 1mm 0; }
  .check.bad { border-color: #d64933; }
  .check.note { border-color: #e0a526; }
  .check.good { border-color: #2f9e57; }
  .check .icon.small { margin-right: 1mm; }

  .build-step { margin-bottom: 7mm; break-inside: avoid; }
  .build-step h3 { display: flex; align-items: baseline; gap: 2.5mm; margin: 0 0 1.5mm; font-size: 13.5pt; }
  .build-step h3 .num { display: inline-block; min-width: 6.5mm; height: 6.5mm; border-radius: 50%; background: #d08c4c; color: #fff;
    font-size: 10.5pt; line-height: 6.5mm; text-align: center; }
  .build-step h3 .side { color: #5d6b64; font-size: 10pt; font-weight: 600; }
  .build-step .note { margin: 0 0 2.5mm 9mm; font-size: 10.5pt; }
  .build-row { display: flex; gap: 5mm; align-items: flex-start; margin-left: 9mm; }
  .build-pic { flex: 0 0 46%; margin: 0; padding: 2.5mm; border-radius: 2mm; background: #f4f1ec; }
  .build-pic svg { display: block; width: 100%; height: auto; max-height: 70mm; }
  .build-list { flex: 1; margin: 0; padding: 0; list-style: none; font-size: 10.5pt; }
  .build-list li { display: flex; align-items: flex-start; gap: 2mm; padding: 1.2mm 0; border-bottom: 1px solid #eceeec; }
  .build-list .tick { flex: none; width: 3.6mm; height: 3.6mm; margin-top: 0.4mm; border: 1.4px solid #5d6b64; border-radius: 0.8mm; }
  .build-list .icon.small { flex: none; }
  .build-list .where { display: block; color: #5d6b64; font-size: 9pt; }
  .build-list .length { display: block; color: #16201c; font-size: 9pt; font-weight: 600; }
  .build-list .tip { display: block; margin-top: 0.6mm; padding-left: 1.6mm; border-left: 0.6mm solid #d08c4c; color: #7a4518; font-size: 9pt; }

  .true-page.landscape { page: wide; }
  .true-title { margin: 0 0 6mm; font-size: 16pt; }
  .warning { color: #b42318; font-weight: 600; }

  footer { margin-top: 12mm; padding-top: 3mm; border-top: 1px solid #eceeec; color: #9aa59f; font-size: 9pt;
    display: flex; justify-content: space-between; }
</style>
</head>
<body>
  ${parts.join("")}
  ${trueSize || guides.length ? "" : `<footer><span>${escapeHtml(name)} · ${escapeHtml(today())}</span><span>Made with Perfboard Designer · perfboarddesigner.com</span></footer>`}
</body>
</html>`;
}
