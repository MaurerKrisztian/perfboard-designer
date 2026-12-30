import {confirmSimulation} from "../simulation-notice";
import {boardSizeMm} from "../project-file/board-size";
import {breadboardSummary} from "../project-file/breadboard";
import {initialLayout, layoutProject, LayoutKind} from "../project-file/layouts";
import {DEFAULT_WIRE_COLOR, partIcons, SOLDER_COLOR, solderJoints} from "../board-render";
import {embeddedIcons} from "../features/project/embedded-icons";
import {downloadHostedProject, hostedProjectAddress, isPublishedBoard} from "../features/project/hosted-project";
import {exportProjectPdf, PdfSection} from "../features/project/project-document";
import {regionalPaper} from "../features/project/print-style";
import {fetchLiveProject, fetchStoredProject} from "../features/project/project-storage";
import {descriptionHtml} from "../project-file/description";
import {computeNets, Net, Netlist, pinName} from "../project-file/nets";
import {datasheetAddress, datasheetLabel, datasheetTitle, PartDatasheet} from "../parts/datasheets";
import {groupDatasheet, partDatasheets} from "../project-file/part-datasheets";
import {billOfMaterials, groupPartList, partList, PartListRow} from "../project-file/part-list";
import {partMentions} from "../project-file/part-mentions";
import {ProjectFile} from "../project-file/project-file";
import {Rail, supplyRails} from "../project-file/rails";
import {ProjectFileError, readProjectFile} from "../project-file/read-project-file";
import {decodeEmbeddedProject, linkedProjectName, makeShareFragment, readShareFragment, ShareLink} from "../project-file/share-link";
import {isSolderPath} from "../project-file/wire-path";
import {stripCell, wireColorText, wireList, WireListRow, wireListNote, wireListSum, wireTotalLength} from "../project-file/wire-list";
import {BoardPicture, connectLights, lightsFor} from "./board-picture";
import {type LayOver, openBoardZoom} from "./board-zoom";
import {sketchesIn, sketchView} from "./sketches";
import {viewSwitch} from "./view-switch";
import {icon, IconName} from "./view-icons";
import {buildGuide} from "./build-guide";
import {previewChanges} from "./preview-changes";
import type {RunOnPage} from "./run/run-circuit";
import {Preview, watchProject} from "./watch-project";

// The shared board's page (view/index.html): a share link's board for reading, with its description,
// parts, its microcontrollers' sketches, wire lengths and nets, and a way into the editor for a copy. It
// takes the same fragment as the editor, so it needs no server, and it changes nothing: unlike the editor, it stores nothing and
// leaves the link in the address bar. It's the editor's pure code and a few of its leaf modules, never its state
// (.eslintrc.cjs), and the 3D viewer loaded when it's asked for.
//
// The board can be seen as it looks, in the circuit view or from the solder side, and up close
// (board-zoom.ts), and every part, pin, wire and net the page names lights up on it (board-picture.ts). The PDF is the editor's project PDF.
// "Build it step by step" turns the page into the board's build guide (build-guide.ts), whose ticks
// are the one thing the page keeps, in the browser. "See it run" runs its circuit on the picture (run/), with
// the simulator loaded when it's asked for.
//
// A link can hold anything, so everything from it goes in as text. There are two exceptions, both
// made safe: the description comes from descriptionHtml, which escapes all of it, and the picture is
// an <img>, in which an SVG can't run scripts or fetch anything, whatever got into it.

const page = document.getElementById("viewPage") as HTMLElement;

// Under the picture while its circuit runs.
const RUN_HINT = "Running. Press a button or turn a knob on the picture, point at a wire to read it, click one to put the scope on it.";

// The PDF's sections, as the editor's Export PDF picks them unless told otherwise.
const PDF_SECTIONS: PdfSection[] = ["overview", "description", "schematic", "breadboard", "board", "circuit", "components", "shopping", "wires", "build", "nets", "checks"];

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  if (className) made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const mm = (value: number) => Math.round(value * 10) / 10;

// The address that opens this page's board in the editor, as a copy of its own there.
const editorLink = () => `../app/${location.hash}`;

function linkButton(text: string, href: string, className = "button", iconName?: IconName): HTMLAnchorElement {
  const link = element("a", className);
  link.href = href;
  if (iconName) link.append(icon(iconName));
  link.append(text);
  return link;
}

function actionButton(text: string, iconName: IconName, title: string, onClick: (button: HTMLButtonElement) => void): HTMLButtonElement {
  const button = element("button", "button button-ghost");
  button.type = "button";
  button.title = title;
  button.append(icon(iconName), text);
  button.addEventListener("click", () => onClick(button));
  return button;
}

// A part's catalog artwork on its tile, or an empty tile for a part this version doesn't know.
function iconTile(src: string | undefined, small = false): HTMLElement {
  const tile = element("span", small ? "view-tile is-small" : "view-tile");
  if (src) {
    const image = element("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    tile.append(image);
  }
  return tile;
}

// A note in place of the board: why there isn't one yet, with what can be done about it.
function showNote(title: string, text: string, ...actions: HTMLElement[]) {
  const note = element("section", "view-note");
  const buttons = element("div", "view-actions");
  buttons.append(...actions);
  note.append(element("h1", "", title), element("p", "", text), buttons);
  page.replaceChildren(note);
  document.title = `${title} | Perfboard Designer`;
}

// A figure about the board, with what it counts.
function stat(iconName: IconName, figure: string, label: string): HTMLElement {
  const item = element("li", "view-stat");
  const text = element("span", "view-stat-text");
  text.append(element("strong", "", figure), element("span", "", label));
  item.append(icon(iconName), text);
  return item;
}

function statsList(project: ProjectFile, rows: PartListRow[], nets: Net[]): HTMLElement {
  const {board} = project;
  const size = boardSizeMm(board);
  const jumpers = project.wires.filter(wire => !isSolderPath(wire)).length;
  const solderPaths = project.wires.length - jumpers;
  const list = element("ul", "view-stats");
  list.append(
    ...(board.panels ? [stat("board", String(board.panels.length), "boards"),
      stat("ruler", String(board.panels.reduce((total, p) => total + p.cols * p.rows, 0)), "holes")]
      : board.type === "breadboard"
      ? [stat("board", breadboardSummary(board).name, "breadboard"), stat("ruler", String(breadboardSummary(board).tiePoints), "holes")]
      : [stat("board", `${board.cols} × ${board.rows}`, `holes · ${board.type}`), stat("ruler", `${mm(size.width)} × ${mm(size.height)}`, size.nominal ? "mm" : "mm (approx.)")]),
    stat("chip", String(rows.length), rows.length === 1 ? "part" : "parts"),
    stat("nets", String(nets.length), nets.length === 1 ? "net" : "nets"),
    stat("wire", String(jumpers), jumpers === 1 ? "wire" : "wires"),
  );
  if (solderPaths) list.append(stat("wire", String(solderPaths), solderPaths === 1 ? "solder path" : "solder paths"));
  if (board.type === "breadboard") return list;
  const joints = solderJoints(project).length;
  list.append(stat("solder", String(joints), joints === 1 ? "solder joint" : "solder joints"));
  return list;
}

// A part's ref, lighting it up on the board.
function refButton(ref: string, title: string): HTMLButtonElement {
  const button = element("button", "part-ref view-ref", ref);
  button.type = "button";
  button.dataset.ref = ref;
  button.title = title;
  return button;
}

// A part's datasheet, in a tab of its own. The link on a part of the board's maker's own is theirs, as one
// in the description is.
function datasheetLink(part: string, sheet: PartDatasheet): HTMLAnchorElement {
  const link = element("a", "view-datasheet");
  link.href = datasheetAddress(sheet);
  link.target = "_blank";
  link.rel = sheet.own ? "noopener noreferrer nofollow ugc" : "noopener noreferrer";
  link.title = datasheetTitle(sheet);
  link.setAttribute("aria-label", `${part}: ${link.title}`);
  link.append(icon("datasheet"));
  if (sheet.example || sheet.drawing) link.append(datasheetLabel(sheet));
  return link;
}

function partsTable(project: ProjectFile, icons: Map<string, string>): HTMLElement {
  const sheets = partDatasheets(project);
  const table = element("table", "view-table");
  const head = table.createTHead().insertRow();
  for (const [title, className] of [["Part", "view-col-part"], ["Value", ""], ["Qty", "view-col-qty"], ["Refs", ""]]) head.append(element("th", className, title));
  const body = table.createTBody();
  for (const group of groupPartList(billOfMaterials(project))) {
    const row = body.insertRow();
    const part = row.insertCell();
    part.className = "view-col-part";
    // One line a part: what kind it is goes in its tooltip.
    const name = element("span", "view-part-name", group.part);
    if (group.type.length) name.title = group.type.join(" › ");
    const sheet = groupDatasheet(group, sheets);
    part.append(iconTile(group.hardwareIcon ?? icons.get(group.refs[0]), true), name, ...(sheet ? [datasheetLink(group.part, sheet)] : []));
    row.insertCell().textContent = group.value ?? "";
    const quantity = row.insertCell();
    quantity.className = "view-col-qty";
    quantity.textContent = `×${group.refs.length}`;
    const refs = row.insertCell();
    const list = element("span", "view-refs");
    list.append(...group.refs.map(ref => refButton(ref, group.value ? `${group.part} ${group.value}` : group.part)));
    refs.append(list);
  }
  const scroller = element("div", "view-table-scroller");
  scroller.append(table);
  return scroller;
}

// The pieces of wire to cut, each kind and colour together: a wire's name lights it up on the board.
function wiresTable(wires: WireListRow[]): HTMLElement {
  const table = element("table", "view-table view-wires");
  const head = table.createTHead().insertRow();
  for (const [title, className] of [["Wire", ""], ["Colour", ""], ["AWG", "view-col-qty"], ["Cut", "view-col-qty"], ["Strip", "view-col-qty"], ["Hole to hole", "view-col-qty"]]) {
    head.append(element("th", className, title));
  }
  const body = table.createTBody();
  for (const wire of wires) {
    const {length} = wire;
    const row = body.insertRow();
    const name = element("button", "part-ref view-ref", wire.name);
    name.type = "button";
    name.dataset.wire = String(wire.index);
    name.title = `${wire.what}, ${wire.cutText}`;
    row.insertCell().append(name);
    const color = row.insertCell();
    color.className = "view-wire-color";
    const swatch = element("span", "view-wire-swatch");
    // A plain colour, or none (wire-list.ts): never a url() a link could put there.
    swatch.style.background = length.kind === "bare" ? SOLDER_COLOR : wire.color ?? DEFAULT_WIRE_COLOR;
    color.append(swatch, wireColorText(wire));
    const cells: [string, string][] = [
      [String(length.awg ?? "—"), ""],
      [`${length.asDrawn ? "≥ " : ""}${length.cut} mm`, "view-wire-cut"],
      [length.strip ? `${stripCell(length)} mm` : "—", ""],
      [`${length.span} mm${length.asDrawn ? " as drawn" : ""}`, ""],
    ];
    for (const [text, className] of cells) {
      const cell = row.insertCell();
      cell.className = `view-col-qty${className ? ` ${className}` : ""}`;
      cell.textContent = text;
    }
  }
  const scroller = element("div", "view-table-scroller");
  scroller.append(table);
  return scroller;
}

function railBadge(rail: Rail | undefined): HTMLElement | undefined {
  if (!rail) return undefined;
  const ground = rail.level === "ground";
  const text = ground ? "Ground" : rail.level === "negative" ? "Negative supply" : "Supply";
  const badge = element("span", `view-badge ${ground ? "is-ground" : "is-supply"}`);
  badge.append(icon(ground ? "ground" : "bolt"), rail.volts !== undefined && !ground ? `${text} ${rail.volts} V` : text);
  return badge;
}

function netsList(nets: Net[], netlist: Netlist, project: ProjectFile, icons: Map<string, string>): HTMLElement {
  const rails = supplyRails(project, netlist);
  const titles = new Map(partList(project).map(row => [row.ref, row.value ? `${row.part} ${row.value}` : row.part]));
  const list = element("ul", "view-nets");
  nets.forEach((net, index) => {
    const item = element("li");
    const head = element("div", "view-net-head");
    const name = element("button", "net-ref view-net-name", net.name ?? `Net ${index + 1}`);
    name.type = "button";
    name.dataset.net = String(index);
    name.title = `${plural(net.pins.length, "pin")}${net.wires.length ? `, ${plural(net.wires.length, "wire")}` : ""}`;
    head.append(name);
    const badge = railBadge(rails.get(net));
    if (badge) head.append(badge);
    const pins = element("span", "view-pins");
    pins.append(...net.pins.map(pin => {
      const chip = element("button", "part-ref view-pin");
      chip.type = "button";
      chip.dataset.ref = pin.ref;
      chip.dataset.hole = `${pin.at[0]},${pin.at[1]}`;
      chip.title = `${titles.get(pin.ref) ?? pin.ref}, pin ${pin.pin}${pin.label ? ` (${pin.label})` : ""}`;
      chip.append(iconTile(icons.get(pin.ref), true), pinName(pin));
      return chip;
    }));
    item.append(head, pins);
    list.append(item);
  });
  return list;
}

function section(title: string, iconName: IconName, ...content: HTMLElement[]): HTMLElement {
  const part = element("section", "view-section");
  const heading = element("h2", "view-section-title");
  heading.append(icon(iconName), title);
  part.append(heading, ...content);
  return part;
}

// Opens the board in the 3D viewer, with three.js loaded only now. It needs WebGL, which a browser
// may not have: the button then says why instead.
type ViewerModule = typeof import("../viewer-3d/viewer-3d");

function threeDButton(open: (viewer: ViewerModule) => void): HTMLElement {
  return actionButton("3D view", "cube", "See the board in 3D", async button => {
    button.disabled = true;
    try {
      const viewer = await import("../viewer-3d/viewer-3d");
      if (button.isConnected) open(viewer);
      button.disabled = false;
    } catch (err) {
      console.error(err);
      button.lastChild?.replaceWith("3D view isn't available in this browser");
    }
  });
}

// The editor's project PDF, printed through the browser's own dialog, where "Save as PDF" makes it.
function pdfButton(project: ProjectFile, name: string, icons: Map<string, string>, layout: LayoutKind): HTMLElement {
  return actionButton("Download PDF", "pdf", "Print the selected layout, its parts, nets and checks. Choose Save as PDF in the print dialog.", async button => {
    button.disabled = true;
    try {
      await exportProjectPdf({project, layout, name, sections: PDF_SECTIONS, paper: regionalPaper(), iconFor: ref => icons.get(ref)});
    } catch (err) {
      console.error(err);
    } finally {
      button.disabled = false;
    }
  });
}

// The board's picture, with its view switch and a way to see it up close, with whatever `over` says lies
// over it then. `box` holds the picture and nothing else.
interface BoardFigure {
  figure: HTMLElement;
  caption: HTMLElement;
  box: HTMLElement;
  image: HTMLImageElement;
}

function boardFigure(picture: BoardPicture, name: string, over: () => LayOver | undefined = () => undefined): BoardFigure {
  const figure = element("figure", "view-board");
  const bar = element("div", "view-board-bar");
  const closeUp = element("button", "view-board-expand");
  closeUp.type = "button";
  closeUp.title = "See the board up close, full screen";
  closeUp.append(icon("expand"), element("span", "", "Full screen"));
  closeUp.addEventListener("click", () => openBoardZoom(picture, name, over()));
  bar.append(viewSwitch(picture).element, closeUp);

  const frame = element("button", "view-board-frame");
  frame.type = "button";
  frame.setAttribute("aria-label", "See the board up close, full screen");
  const image = picture.image(`The board "${name}", with its parts and wires`);
  frame.append(image);
  frame.addEventListener("click", () => openBoardZoom(picture, name, over()));
  const box = element("div", "view-board-box");
  box.append(frame);

  const caption = element("figcaption");
  caption.setAttribute("aria-live", "polite");
  figure.append(bar, box, caption);
  return {figure, caption, box, image};
}

// The picture on show, kept to let go of it when the page shows another board.
let shownPicture: BoardPicture | undefined;
// Its circuit, while it runs.
let running: RunOnPage | undefined;

function stopRunning() {
  running?.stop();
  running = undefined;
}

async function showBoard(project: ProjectFile, name: string, skipped: number, isCurrent: () => boolean) {
  const svgIcons = await embeddedIcons(project);
  if (!isCurrent()) return;

  stopRunning();
  shownPicture?.dispose();
  const picture = shownPicture = new BoardPicture(project, svgIcons);
  const {figure, caption, box, image} = boardFigure(picture, name, () => running?.over);

  const main = element("div", "view-main");
  // Building it: the guide in place of the page's other sections, and back.
  const guide = buildGuide({
    project, picture, icons: partIcons(project), tile: src => iconTile(src, true),
    onToggle: open => {
      if (open) endRun();
      for (const child of main.children) if (child !== guide.element) (child as HTMLElement).hidden = open;
    },
  });
  main.append(guide.element);

  // Its circuit running, in place of the page's other sections too.
  const showOnlyRun = () => {
    if (!running) return;
    for (const child of main.children) if (child !== guide.element) (child as HTMLElement).hidden = child !== running.element;
    caption.textContent = RUN_HINT;
  };
  let captionBefore = "";
  const endRun = () => {
    if (!running) return;
    stopRunning();
    for (const child of main.children) if (child !== guide.element) (child as HTMLElement).hidden = false;
    caption.textContent = captionBefore;
  };
  function playbackFailed(error: unknown) {
    if (!isCurrent()) return;
    console.error("Simulator stopped", error);
    endRun();
    caption.textContent = "Simulator stopped. You can still view the board.";
  }
  async function run(scroll: boolean) {
    if (running || !await confirmSimulation() || !isCurrent()) return;
    const {runCircuit} = await import("./run/run-circuit");
    // Asked for twice, or another board shown meanwhile.
    if (running || !isCurrent()) return;
    guide.close();
    picture.light(undefined);
    captionBefore = caption.textContent ?? "";
    running = runCircuit({project, name, picture, box, image, close: endRun, failed: playbackFailed});
    main.append(running.element);
    showOnlyRun();
    if (scroll) figure.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }

  const head = element("header", "view-head");
  const file = project;
  let shown: LayoutKind | undefined;
  let stopLights: (() => void) | undefined;
  // The schematic keeps the details of the last physical layout viewed.
  function showDetails() {
    const kind = picture.view === "schematic" ? shown : picture.view === "breadboard" ? "breadboard" : "board";
    if (!kind || kind === shown) return;
    shown = kind;
    stopLights?.();
    picture.light(undefined);
    main.replaceChildren(guide.element, ...(running ? [running.element] : []));
    const project = layoutProject(file, kind);
    const icons = partIcons(project);
    const rows = partList(project);
    const netlist = computeNets(project);
    const nets = netlist.nets.filter(net => net.pins.length > 1);
    const actions = element("div", "view-actions");
    actions.append(
      linkButton("Open a copy in the editor", editorLink(), "button", "pencil"),
      ...(rows.length || file.schematic?.symbols.length ? [actionButton("See it run", "play", "Run the circuit: its lights, its voltages and currents, its buttons and knobs", async button => {
        button.disabled = true;
        try {
          await run(true);
        } catch (err) {
          console.error(err);
          button.lastChild?.replaceWith("The simulator couldn't be loaded");
          return;
        }
        button.disabled = false;
      })] : []),
      ...(kind === "board" ? [actionButton("Build it step by step", "iron", "Its build guide: the parts a step at a time, lowest first, marked on the board, to tick off as you solder them", () => guide.open())] : []),
      pdfButton(file, name, icons, kind), threeDButton(viewer => viewer.openViewer3d(project)),
    );
    head.replaceChildren(element("p", "eyebrow", "Shared board"), element("h1", "", name), statsList(project, rows, nets), actions);

    const lit: HTMLElement[] = [];
    if (project.description) {
      const description = element("div", "view-description");
      // descriptionHtml escapes everything in the text.
      description.innerHTML = descriptionHtml(project.description, partMentions(project));
      main.append(section("About this board", "note", description));
      lit.push(description);
    }
    if (rows.length) {
      const parts = section("Components", "chip", partsTable(project, icons));
      main.append(parts);
      lit.push(parts);
    }
    const sketches = sketchesIn(file);
    if (sketches.length) {
      const list = element("ul", "view-sketches");
      list.append(...sketches.map(({ref, program}) => {
        const item = element("li"), row = rows.find(row => row.ref === ref);
        const whose = element("div", "view-sketch-head");
        whose.append(refButton(ref, row?.part ?? ref), element("span", "", row?.part ?? ""));
        item.append(whose, sketchView(program, ref, name));
        return item;
      }));
      const programs = section(sketches.length > 1 ? "Programs" : "Program", "code",
        element("p", "view-note-line", "What it does, as an Arduino sketch. See it run starts it right here, and downloaded it goes on the real board."), list);
      main.append(programs);
      lit.push(programs);
    }
    const wires = wireList(project);
    if (wires.length) {
      const cutList = section("Wire lengths", "ruler",
        element("p", "view-note-line", `${plural(wires.length, "piece")} of wire to cut, ${wireTotalLength(wireListSum(wires))} in all. ${wireListNote(wires, project.board)}`),
        wiresTable(wires));
      main.append(cutList);
      lit.push(cutList);
    }
    if (nets.length) {
      const connections = section("Nets", "nets",
        element("p", "view-note-line", "Each group of pins the board joins. Point at one, or a pin, to find it on the board."),
        netsList(nets, netlist, project, icons));
      main.append(connections);
      lit.push(connections);
    }
    stopLights = connectLights({
      containers: lit, picture, figure, caption,
      hint: "Point at or tap a part, pin, wire or net on this page to find it on the board.",
      lightOf: lightsFor(project, nets),
    });
    captionBefore = caption.textContent ?? "";
    showOnlyRun();
  }
  showDetails();
  picture.onViewChange(showDetails);

  const layout = element("div", "view-layout");
  layout.append(figure, main);
  const content: HTMLElement[] = [head];
  if (skipped) {
    content.push(element("p", "view-warning", `${plural(skipped, "item")} in this link couldn't be read and ${skipped === 1 ? "was" : "were"} left out.`));
  }
  content.push(layout);
  page.replaceChildren(...content);
  document.title = `${name} | Perfboard Designer`;
  // Being built here last time: carry on. A link may ask for the guide itself (a published build's Build it
  // step by step), or for its circuit running.
  const asked = new URLSearchParams(location.hash.slice(1));
  if (asked.get("run") === "1") void run(false).catch(playbackFailed);
  else if ((guide.resume || asked.get("guide") === "1") && picture.view !== "breadboard") guide.open(false);
}

// A hosted project is downloaded only once the visitor agrees, as that shows the other site the visit: but for a
// published build's board, which comes from Perfboard Designer's own builds site.
function showHosted(link: Extract<ShareLink, {kind: "hosted"}>, isCurrent: () => boolean) {
  const url = hostedProjectAddress(link);
  if (isPublishedBoard(url)) {
    void show(link, () => downloadHostedProject(url), isCurrent);
    return;
  }
  const download = element("button", "button", "Download and show it");
  download.type = "button";
  download.addEventListener("click", () => void show(link, () => downloadHostedProject(url), isCurrent));
  showNote("Show a board from another site?", `This link's board is a project file on ${url.host}: ${url.href}. Downloading it shows that site your visit.`, download);
}

async function show(link: ShareLink, fetchProject: () => Promise<unknown>, isCurrent: () => boolean) {
  let read;
  try {
    read = readProjectFile(await fetchProject());
  } catch (err) {
    console.error(err);
    if (isCurrent()) showCouldNotOpen(err);
    return;
  }
  try {
    if (isCurrent()) await showBoard(read.project, linkedProjectName(link) ?? "Shared board", read.skipped, isCurrent);
  } catch (err) {
    console.error(err);
    if (isCurrent()) showCouldNotOpen(err);
  }
}

function showCouldNotOpen(err: unknown) {
  showNote("Couldn't open this board", err instanceof ProjectFileError ? err.message : "The link is damaged.", linkButton("Open the designer", "../app/"));
}

// The editor gets a self-contained snapshot, never the watch key or a subscription.
function showPreview(key: string) {
  const head = element("header", "view-head preview-head");
  const title = element("h1", "", "Live preview");
  const status = element("span", "preview-status");
  status.setAttribute("role", "status");
  const revision = element("span");
  const line = element("div", "preview-line");
  line.append(status, element("span", "", "AI preview"), revision);
  const copy = linkButton("Open a copy in the editor", "", "button", "pencil");
  copy.target = "_blank";
  copy.rel = "noopener";
  const actions = element("div", "view-actions");
  const follow = element("input");
  follow.type = "checkbox";
  follow.checked = true;
  const label = element("label", "preview-follow");
  label.append(follow, "Follow AI view");
  const threeD = threeDButton(viewer => {
    live3d = viewer.openLiveViewer3d(() => {
      live3d = undefined;
      if (threeD.isConnected) threeD.focus();
    });
    live3d.setConnection(status.textContent ?? "");
    update3d();
  });
  actions.append(label, threeD, copy);
  actions.hidden = true;
  const heading = element("div");
  heading.append(line, title);
  head.append(heading, actions);

  const error = element("p", "view-warning");
  error.hidden = true;
  const layout = element("div", "view-layout preview-layout");
  const main = element("div", "view-main");
  const history = element("ol", "preview-history");
  history.setAttribute("aria-live", "polite");
  const activity = section("Recent edits", "sparkle", history);
  layout.append(main);
  page.replaceChildren(head, error, layout);
  document.title = "Live preview | Perfboard Designer";

  let latest: Preview | undefined;
  let picture: BoardPicture | undefined;
  let figure: HTMLElement;
  let caption: HTMLElement;
  let stopLights: (() => void) | undefined;
  let stopHighlight: (() => void) | undefined;
  let rendering = 0;
  let replacing = false;
  let changes: ReturnType<typeof previewChanges>;
  let live3d: ReturnType<ViewerModule["openLiveViewer3d"]> | undefined;
  let physical: LayoutKind | undefined;

  function update3d() {
    if (!live3d || !latest || !picture) return;
    const kind = physical ?? initialLayout(latest.project);
    const project = layoutProject(latest.project, kind);
    const here = changes.view === (kind === "board" ? "top" : "breadboard");
    const wires = new Set(changes.wires);
    const where = changes.view === "top" ? "Board" : changes.view === "breadboard" ? "Breadboard" : "Schematic";
    live3d.update(project, {
      name: latest.name,
      revision: latest.revision,
      summary: here ? changes.summary : `${where} · ${changes.summary}`,
      bottom: picture.view === "bottom",
      refs: here ? changes.refs : [],
      wireIndexes: here ? project.wires.flatMap((wire, i) => wires.has(wire) ? [i] : []) : [],
    });
  }

  function details() {
    if (!picture || !latest) return;
    if (!replacing) follow.checked = false;
    stopHighlight?.();
    stopLights?.();
    const view = picture.view;
    // A schematic has no 3D geometry. Keep the last physical build on screen as it changes.
    if (view !== "schematic") physical = view === "breadboard" ? "breadboard" : "board";
    if (!physical || (physical === "breadboard" && !latest.project.breadboard)) physical = initialLayout(latest.project);
    update3d();
    const project = layoutProject(latest.project, physical);
    const rows = partList(project);
    main.replaceChildren(activity);
    caption.textContent = view === "schematic" ? plural(project.schematic?.symbols.length ?? 0, "symbol")
      : `${project.board.cols} × ${project.board.rows} ${project.board.type} · ${plural(rows.length, "part")} · ${plural(project.wires.length, "wire")}`;
    if (rows.length) {
      const parts = section("Components", "chip", partsTable(project, partIcons(project)));
      main.append(parts);
      const nets = computeNets(project).nets.filter(net => net.pins.length > 1);
      stopLights = connectLights({containers: [parts], picture, figure, caption, hint: caption.textContent, lightOf: lightsFor(project, nets)});
    }
    const here = view === changes.view || (changes.view === "top" && (view === "bottom" || view === "circuit"));
    if (here && (changes.refs.length || changes.wires.length)) {
      stopHighlight = picture.flash({key: "changes", refs: changes.refs, holes: [], wires: changes.wires});
    } else picture.light(undefined);
  }
  follow.addEventListener("change", () => {
    if (follow.checked && picture) {
      replacing = true;
      if (picture.views.includes(changes.view)) picture.setView(changes.view);
      replacing = false;
    }
  });

  async function display(next: Preview) {
    if (latest && next.revision === latest.revision && next.name === latest.name) return;
    const ticket = ++rendering;
    const {project, name} = next;
    // Older browsers may lack raw deflate compression. The editor also accepts plain JSON.
    const link = makeShareFragment(project, name).catch(() => `name=${encodeURIComponent(name)}&json=${encodeURIComponent(JSON.stringify(project))}`);
    const [icons, fragment] = await Promise.all([embeddedIcons(project), link]);
    if (ticket !== rendering) return;
    changes = previewChanges(latest?.project, project);
    latest = next;
    title.textContent = name;
    document.title = `${name} · Live preview | Perfboard Designer`;
    revision.textContent = `Revision ${next.revision}`;
    copy.href = `../app/#${fragment}`;
    actions.hidden = false;
    const row = element("li");
    const where = changes.view === "top" ? "Board" : changes.view === "breadboard" ? "Breadboard" : "Schematic";
    row.append(element("span", "", `${where} · Rev ${next.revision}`), element("strong", "", changes.summary));
    history.prepend(row);
    if (history.children.length > 6) history.lastChild?.remove();

    replacing = true;
    if (!picture) {
      picture = new BoardPicture(project, icons);
      picture.setView(changes.view);
      ({figure, caption} = boardFigure(picture, name));
      layout.prepend(figure);
      picture.onViewChange(details);
      details();
    } else {
      picture.replace(project, icons, follow.checked ? changes.view : picture.view);
    }
    replacing = false;
  }

  const stop = watchProject(key, display, (state, message) => {
    status.textContent = state;
    live3d?.setConnection(state);
    status.classList.toggle("is-live", state === "Live");
    error.hidden = !message;
    error.textContent = message ?? "";
  });
  return () => {
    rendering++;
    stop();
    live3d?.close();
    stopLights?.();
    stopHighlight?.();
    picture?.dispose();
  };
}

let stopPreview: (() => void) | undefined;

// Which fragment is being shown, so a slow download can't replace the board of a later link.
let showing = 0;

function showLinkedBoard() {
  const shown = ++showing;
  stopPreview?.();
  stopPreview = undefined;
  stopRunning();
  document.querySelector<HTMLDialogElement>("dialog.view-zoom")?.close();
  if (location.hash.startsWith("#watch=")) {
    shownPicture?.dispose();
    shownPicture = undefined;
    stopPreview = showPreview(location.hash.slice("#watch=".length));
    return;
  }
  const isCurrent = () => shown === showing;
  const link = readShareFragment(location.hash);
  if (!link) {
    showNote("There's no board in this link", "This page shows boards shared from Perfboard Designer. Open a share link to see one, or start your own.", linkButton("Open the designer", "../app/"));
    return;
  }
  try {
    if (link.kind === "hosted") showHosted(link, isCurrent);
    else void show(link, () => link.kind === "stored" ? fetchStoredProject(link.id) : link.kind === "live" ? fetchLiveProject(link.key) : decodeEmbeddedProject(link), isCurrent);
  } catch (err) {
    console.error(err);
    showCouldNotOpen(err);
  }
}

showLinkedBoard();
// A link pasted into the address bar of this page only changes the fragment. The footer's Cookie
// settings link does too, and must leave the board alone.
window.addEventListener("hashchange", () => {
  if (location.hash === "#cookie-settings") return;
  if (stopPreview || location.hash.startsWith("#watch=") || readShareFragment(location.hash)) showLinkedBoard();
});
