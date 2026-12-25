import {
  checkBoard, computeNets, isInWorkspace, isValidRef, type LayoutKind, offBoardSpace, PROJECT_FILE_VERSION, ProjectFile, ProjectFileError,
  readProjectFile, validateRequirements,
} from "./editor";
import {layoutFor, layoutView} from "./layout-source";
import {WireIndex} from "./nets-report";
import {problemMessage} from "./problem-messages";
import {checkExpectedNets} from "./expected-nets";
import {partTitleOf} from "./schematic-spec";
import {joinList, offBoard, outsideSpace, showHole, wireName} from "./text";

// Checks a project file the way a person looking at the board would: beyond what the reader
// accepts (it quietly skips what it can't read), it names each problem and where it is, so an
// agent can fix it and try again. Errors make a board wrong; warnings are likely mistakes; notes
// are worth knowing but often fine, such as wires crossing. The board's own problems are the shared
// checker's (board-checks.ts, which the editor's Nets panel shows too), worded here for agents
// (problem-messages.ts); only what needs the file as written (entries left out, version fields,
// refs renamed) and the agent's expectNets are checked here alone.

export interface Problem {
  severity: "error" | "warning";
  message: string;
}

export interface Validation {
  // No errors (warnings allowed).
  ok: boolean;
  // The project as the editor will read it (refs filled in, unreadable entries left out).
  project?: ProjectFile;
  // How many entries the reader left out, and the errors naming those it could place.
  leftOut: number;
  unreadable: Problem[];
  // Where each of project.wires is in the file as given.
  wireIndex: WireIndex;
  problems: Problem[];
  // Those of the problems that only say something isn't wired: a connection missing, a pin connected
  // to nothing.
  unwired: Problem[];
  notes: string[];
}

class Report {
  readonly problems: Problem[] = [];
  readonly unwired: Problem[] = [];
  readonly notes: string[] = [];
  error = (message: string, unwired = false) => this.add({severity: "error", message}, unwired);
  warn = (message: string, unwired = false) => this.add({severity: "warning", message}, unwired);
  note = (message: string) => this.notes.push(message);
  private add(problem: Problem, unwired: boolean) {
    this.problems.push(problem);
    if (unwired) this.unwired.push(problem);
  }
  get ok() {
    return !this.problems.some(p => p.severity === "error");
  }
}

const PART_LISTS = ["placedIcs", "placedStandardComponents", "placedAdvancedComponents"] as const;
const LISTS = ["pads", "wires", ...PART_LISTS, "customIcs"] as const;
type ListName = typeof LISTS[number];

type Entry = Record<string, unknown>;
const asEntry = (value: unknown): Entry | undefined =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Entry : undefined;

// One of a project's two builds, checked as a project file of its own (`view`): `given`, else the one
// that's been started. What the reader left out of the file, on either, is a problem all the same.
export function validateLayout(raw: unknown, given?: LayoutKind, expectNets?: string[][]): Validation & {layout: LayoutKind; view?: ProjectFile} {
  const whole = validateProject(raw, expectNets);
  const layout = whole.project ? layoutFor(whole.project, given) : "board";
  if (!whole.project || layout === "board") return {...whole, layout, view: whole.project};
  const built = validateProject(layoutView(whole.project, layout), expectNets);
  return {
    ...whole, layout, view: built.project, ok: built.ok && !whole.unreadable.length, wireIndex: built.wireIndex,
    problems: [...whole.unreadable, ...built.problems], unwired: built.unwired, notes: built.notes,
  };
}

// expectNets: the nets the board should make, as lists of "REF.pin" names (see expected-nets.ts).
export function validateProject(raw: unknown, expectNets?: string[][]): Validation {
  const report = new Report();

  let project: ProjectFile;
  let skipped: number;
  try {
    ({project, skipped} = readProjectFile(raw));
  } catch (err) {
    report.error(err instanceof ProjectFileError
      ? `${err.message} A project needs at least {"version": 3, "board": {"type": "perfboard", "cols": <n>, "rows": <n>}}.`
      : `It couldn't be read: ${String(err)}`);
    return {ok: false, leftOut: 0, unreadable: [], wireIndex: i => i, problems: report.problems, unwired: [], notes: report.notes};
  }

  const data = asEntry(raw) ?? {};
  if (data.version === undefined && asEntry(data.board)) {
    report.warn(`There's no "version": it was read as version ${PROJECT_FILE_VERSION}. Add "version": ${PROJECT_FILE_VERSION}.`);
  }
  // Bends came in version 4: an older file's are left out, so its wires run straight.
  if (data.version === 2 || data.version === 3) {
    const bent = (Array.isArray(data.wires) ? data.wires : []).flatMap((wire, i) => asEntry(wire)?.via !== undefined ? [wireName(i)] : []);
    if (bent.length) report.warn(`${joinList(bent)} ${bent.length === 1 ? "has" : "have"} "via" corners, which version ${data.version} files don't have, so ${bent.length === 1 ? "it was" : "they were"} read as straight. Set "version": ${PROJECT_FILE_VERSION} to keep the bends.`);
  }
  // Solder paths came in version 5: an older file's wires are all jumpers.
  if (typeof data.version === "number" && data.version < 5) {
    const solder = (Array.isArray(data.wires) ? data.wires : []).flatMap((wire, i) => asEntry(wire)?.kind === "solder" ? [wireName(i)] : []);
    if (solder.length) report.warn(`${joinList(solder)} ${solder.length === 1 ? "is" : "are"} "kind": "solder", which version ${data.version} files don't have, so ${solder.length === 1 ? "it was" : "they were"} read as jumper wires. Set "version": ${PROJECT_FILE_VERSION} to keep solder paths.`);
  }
  // Wires on the solder side came in version 9: an older file's wires are all on the top.
  if (typeof data.version === "number" && data.version < 9) {
    const bottom = (Array.isArray(data.wires) ? data.wires : []).flatMap((wire, i) => asEntry(wire)?.side === "bottom" ? [wireName(i)] : []);
    if (bottom.length) report.warn(`${joinList(bottom)} ${bottom.length === 1 ? "is" : "are"} "side": "bottom", which version ${data.version} files don't have, so ${bottom.length === 1 ? "it was" : "they were"} read as top wires. Set "version": ${PROJECT_FILE_VERSION} to keep the solder side.`);
  }
  const entries = readEntriesAlone(data, project);
  const breadboard = project.breadboard && asEntry(data.breadboard);
  const unreadable = [
    ...entries.unreadable,
    ...(breadboard ? readEntriesAlone({...data, ...breadboard, customIcs: []}, layoutView(project, "breadboard"), "breadboard.").unreadable : []),
  ];
  report.problems.push(...unreadable);
  const unnamed = skipped - unreadable.length;
  if (unnamed > 0) report.warn(`${unnamed} more entr${unnamed === 1 ? "y" : "ies"} couldn't be read and ${unnamed === 1 ? "was" : "were"} left out.`);
  reportRenamedRefs(data, project, entries.kept, report);

  // Messages point at entries by their place in the file as given, before any were left out.
  const wireIndex = (i: number) => entries.kept.wires?.[i] ?? i;
  // The board's own problems, as the editor shows them too (board-checks.ts), in agents' words.
  const nets = computeNets(project);
  for (const problem of checkBoard(project, nets)) {
    const message = problemMessage(problem, project, wireIndex);
    if (problem.level === "error") report.error(message);
    else if (problem.level === "warning") report.warn(message, problem.kind === "loose-pins");
    else report.note(message);
  }
  if (expectNets) checkExpectedNets(project, nets, expectNets, report.error);
  // Saved required connections, unless expectNets are given: a kept project's are made from them
  // (project-source.ts's withExpectedNets), so they'd only say the same again.
  else if (project.requirements?.validate) {
    const required = validateRequirements(project, nets.nets);
    // Parts still to place are said once, together: a schematic's are all of them at first.
    const unplaced = required.issues.filter(issue => issue.kind === "unplaced-component");
    for (const issue of required.issues) {
      if (issue.kind !== "unplaced-component") report.error(`Requirements: ${issue.message}`, issue.kind === "missing-connection");
    }
    if (unplaced.length) {
      const components = new Map(project.requirements.components.map(part => [part.id, part]));
      const names = unplaced.map(issue => {
        const part = components.get(issue.pins[0]?.componentId ?? "");
        return part ? `${part.ref} (${part.part ? partTitleOf(part.part) : part.name})` : issue.message;
      });
      report.error(`Requirements: not placed yet: ${names.join(", ")}. add_part with ${unplaced.length === 1 ? "its ref places it" : "a part's ref places it"} as planned, autoplace ${unplaced.length === 1 ? "finds it a place" : "finds them all places"}.`);
    }
    if (required.unspecified.length || (!required.total && !unplaced.length)) report.warn(`Requirements incomplete: ${required.checked}/${required.total} pins specified; unspecified pins are unchecked.`);
    else if (required.status === "match") report.note(`Requirements match: all ${required.total} board pins checked.`);
  }

  return {
    ok: report.ok, project, leftOut: skipped, unreadable, wireIndex,
    problems: report.problems, unwired: report.unwired, notes: report.notes,
  };
}

// Each entry of the file read on its own, to tell which ones the reader left out (each with why)
// and where in the file the kept ones are, list by list. `within`: where in the file its lists are.
function readEntriesAlone(data: Entry, project: ProjectFile, within = ""): {unreadable: Problem[]; kept: Partial<Record<ListName, number[]>>} {
  const unreadable: Problem[] = [];
  const kept: Partial<Record<ListName, number[]>> = {};
  const board = asEntry(data.board);
  // A version 1 file has no board: its entries can't be read one at a time.
  if (!board) return {unreadable, kept};
  const version = data.version === 2 || data.version === 3 ? data.version : PROJECT_FILE_VERSION;
  const {cols, rows} = project.board;
  const space = offBoardSpace(project.board);
  const leftOut = (where: string, why: string) => unreadable.push({severity: "error", message: `${within}${where} was left out: ${why}.`});

  // A hole of the board; or, for a part or a jumper (`offBoardToo`), a place in the space the
  // board keeps round it for parts off it.
  const position = (name: string, value: unknown, offBoardToo = false): string | undefined => {
    if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isInteger)) return `\`${name}\` must be a [column, row] pair of whole numbers`;
    const [c, r] = value as number[];
    if (offBoardToo && space) return isInWorkspace(project.board, [c, r]) ? undefined : `\`${name}\` ${showHole([c, r])} is ${outsideSpace(cols, rows, space)}`;
    if (c < 0 || c >= cols || r < 0 || r >= rows) return `\`${name}\` ${showHole([c, r])} is ${offBoard(cols, rows)}`;
    return undefined;
  };
  // A wire's bends: each a hole on the board, or for a jumper a place off it too.
  const corners = (value: unknown, offBoardToo: boolean): (string | undefined)[] => {
    if (value === undefined || version < 4) return [];
    if (!Array.isArray(value)) return ["`via` must be a list of [column, row] holes"];
    return value.map((at, k) => position(`via[${k}]`, at, offBoardToo));
  };
  const why = (list: ListName, entry: Entry | undefined): string => {
    if (!entry) return "it isn't an object";
    const missing = (field: string) => typeof entry[field] !== "string" || !(entry[field] as string).trim() ? `\`${field}\` is missing` : undefined;
    const count = (field: string) => Number.isInteger(entry[field]) && (entry[field] as number) >= 1 ? undefined : `\`${field}\` must be a whole number, 1 or more`;
    const reasons = {
      pads: () => [position("at", entry.at)],
      wires: () => {
        const jumper = entry.kind !== "solder";
        return [position("from", entry.from, jumper), position("to", entry.to, jumper), ...corners(entry.via, jumper)];
      },
      placedIcs: () => [position("at", entry.at, true), count("widthPin"), count("heightPin")],
      placedStandardComponents: () => [missing("definitionId"), position("from", entry.from, true), position("to", entry.to, true)],
      placedAdvancedComponents: () => [missing("definitionId"), position("at", entry.at, true)],
      customIcs: () => [count("widthPin"), count("heightPin")],
    }[list]().filter(Boolean);
    return reasons.length ? reasons.join("; ") : "it couldn't be read";
  };
  const readsAlone = (list: ListName, item: unknown) => {
    try {
      return readProjectFile({version, board: {...board, cuts: []}, [list]: [item]}).skipped === 0;
    } catch {
      return false;
    }
  };

  for (const list of LISTS) {
    const items = Array.isArray(data[list]) ? data[list] as unknown[] : [];
    items.forEach((item, i) => {
      if (readsAlone(list, item)) (kept[list] ??= []).push(i);
      else leftOut(`${list}[${i}]`, why(list, asEntry(item)));
    });
  }
  if (Array.isArray(board.cuts)) {
    (board.cuts as unknown[]).forEach((cut, i) => {
      const reason = position("cut", cut);
      if (reason) leftOut(`board.cuts[${i}]`, reason);
    });
  }
  return {unreadable, kept};
}

// Refs the reader had to change: malformed, or already taken by an earlier part.
function reportRenamedRefs(data: Entry, project: ProjectFile, kept: Partial<Record<ListName, number[]>>, report: Report) {
  for (const list of PART_LISTS) {
    const given = (kept[list] ?? []).map(i => asEntry((data[list] as unknown[])[i])?.ref);
    (project[list] as {ref: string}[]).forEach((part, i) => {
      const ref = given[i];
      if (typeof ref !== "string" || !ref.trim() || ref === part.ref) return;
      report.warn(`${list}[${i}]: ref "${ref}" ${isValidRef(ref) ? "is already used by another part" : "isn't a valid ref (a letter, then letters, digits, _ or -)"}, so it became ${part.ref}.`);
    });
  }
}
