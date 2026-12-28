import {BoardProblem, breadboardHoleName, footprintCorrection, GridPos, pinName, PROJECT_FILE_VERSION, ProjectFile, stripsAt} from "./editor";
import {partsLike} from "./parts";
import {WireIndex} from "./nets-report";
import {joinList, offBoard, outsideSpace, plural, showHole, showPlace, wireName} from "./text";

// The board's problems in agents' words: holes as [column, row] from 0 or, on a breadboard, by the names
// printed on them, wires by their place in the file as given ("wires[3]"), and what to change to fix
// each. What's a problem, and at
// which level, is the shared checker's (board-checks.ts), the same the editor shows people.

export function problemMessage(problem: BoardProblem, project: ProjectFile, wireIndex: WireIndex): string {
  const wire = (i: number) => wireName(wireIndex(i));
  const hole = (at: readonly number[]) => showPlace(project.board, at);
  const noHole = (at: GridPos) => `${showHole(at)}${project.board.type === "breadboard" ? ` (${breadboardHoleName(project.board, at)})` : ""}`;
  const {cols, rows} = project.board;
  // Several boards each keep cuts of their own, in their own holes: the op takes the names printed on them.
  const cutsWith = project.board.panels ? "add_cuts" : "board.cuts";
  switch (problem.kind) {
  case "esp32-header-width":
    return `${problem.ref} uses the old 10-column ESP32 DevKit V1 footprint. Verify the header spacing before changing wiring. In the editor’s Nets panel, choose Fix to 11 columns for 25.40 mm or Keep 10 columns for 22.86 mm.`;
  case "footprint-outdated": {
    const part = project.placedAdvancedComponents.find(entry => entry.ref === problem.ref);
    const correction = part && footprintCorrection(part);
    return `${problem.ref} has an older footprint this catalog had wrong. ${correction?.problem ?? ""} Correct it with edit_project's {"op": "update_footprint", "ref": "${problem.ref}"}${problem.pins ? ", which moves its pins and the wires on them" : ", which moves no pins"}. Never change \`footprint\` in the file by hand${problem.pins ? ": its wires would stay behind" : ""}.`;
  }
  case "custom-without-spec":
    return `${problem.ref}: definitionId "custom" is a custom part, which needs its "custom" spec in a version ${PROJECT_FILE_VERSION} file.`;
  case "unknown-part": {
    const like = partsLike(problem.id);
    return `${problem.ref}: unknown definitionId "${problem.id}"${like ? ` (did you mean ${like}?)` : ""}. Use list_parts for valid ids.`;
  }
  case "across-edge": {
    const off = problem.off.map(pin => `${pin.pin} ${hole(pin.at)}`);
    return `${problem.ref} sits across the board's edge, pin${off.length === 1 ? "" : "s"} ${off.join(", ")} off it: a part goes all on the board or all off it.`;
  }
  case "pin-off-board":
    return `${problem.ref} pin ${problem.pin.pin} lands at ${hole(problem.pin.at)}, ${problem.space ? outsideSpace(cols, rows, problem.space) : offBoard(cols, rows)}.`;
  case "leads-in-one-hole":
    return `${problem.ref}: both leads are in hole ${hole(problem.at)}; \`from\` and \`to\` must differ.`;
  case "smd-span": {
    const apart = problem.span === 1 ? "neighbouring holes" : `holes ${problem.span} apart`;
    return `${problem.ref} is a ${problem.package} surface-mount part with its pads at ${hole(problem.from)} and ${hole(problem.to)}: its \`from\` and \`to\` must be ${apart} in a row or a column.`;
  }
  case "smd-no-pads":
    return problem.breadboard
      ? `${problem.ref} is a surface-mount part, which can't go on a breadboard: place its through-hole part (get_part's throughHole) instead.`
      : `${problem.ref} is a surface-mount part off the board: it's soldered to the board's copper pads, so place it on the board.`;
  case "hole-shared": {
    const users = problem.users.map(u => u.body ? `the body of ${u.ref}` : `${u.ref} pin ${u.pin}${u.label ? ` (${u.label})` : ""}`).join(" and ");
    if (problem.level !== "error") {
      return `Hole ${hole(problem.at)} holds two leads: ${users}. They're joined, but two leads in one hole are hard to solder well: unless that's meant, put one in a hole of its own and run a wire between them.`;
    }
    const not = problem.notPlugged;
    const one = not?.pins.length === 1;
    const why = not
      ? ` ${not.ref} isn't plugged into ${not.header}: a part plugs into female headers with every pin in a socket, and its pin${one ? "" : "s"} ${joinList(not.pins.map(String))} ${one ? "isn't" : "aren't"}.`
      : "";
    const join = project.board.type === "breadboard" ? "another hole of the same strip joins them" : "to connect them, run a wire between their pins";
    return `Hole ${hole(problem.at)} is used twice: ${users}. A hole takes one part's pin or lead: move one, and ${join}.${why}`;
  }
  case "parts-overlap":
    return `${problem.refs[0]} and ${problem.refs[1]} overlap: their bodies would sit on top of each other.`;
  case "smd-pad-shared":
    return `${joinList(problem.refs)} are surface-mount parts with pads on the same pad, ${hole(problem.at)}, on the copper side: joined, but their ends touch. Fine if meant; else move one and join them with a solder path.`;
  case "zero-length-wire":
    return `${wire(problem.wire)} starts and ends in hole ${hole(problem.at)}.`;
  case "duplicate-wire":
    return `${wire(problem.wire)} runs between the same holes as ${wire(problem.first)}, ${hole(problem.from)} and ${hole(problem.to)}: remove one.`;
  case "wire-end-on-pin": {
    const at = `${wire(problem.wire)} shares ${hole(problem.at)} with ${problem.ref} pin ${problem.pin}.`;
    if (problem.bottomHeader) return `${at} The header covers the solder side. Use a free hole ${stripsAt(project.board, problem.at) ? "on the same strip" : "with a solder bridge to the pin"}.`;
    if (problem.level === "note") return `${at} Check that the bare wire fits beside this lead.`;
    return stripsAt(project.board, problem.at)
      ? `${at} The pin blocks top access. Use a free hole on the same uncut strip.`
      : `${at} The pin blocks top access. End the wire in a free adjacent hole with a solder bridge to the pin, or use side "bottom".`;
  }
  case "wire-under-ic":
    return `${wire(problem.wire)} runs under ${problem.ref} and may obstruct the chip or socket. Route it around the chip or on the solder side.`;
  case "wire-end-loose": {
    const off = problem.offBoard;
    return `${wire(problem.wire)} ends at ${hole(problem.at)}, ${off ? "off the board, " : ""}which has no pin and no other wire: that end connects to nothing.${off ? " Off the board a wire is soldered to a part's pin: end it on one." : ""}`;
  }
  case "socket-taken":
    return `${wire(problem.wire)} is plugged into ${problem.header}'s socket ${problem.pin}, which ${problem.part} is plugged into: a socket takes one plug. End the wire in another hole of that net.`;
  case "pin-plugged-twice": {
    const two = problem.wires.length === 2;
    return `${joinList(problem.wires.map(wire))} are ${two ? "both" : "all"} plugged onto ${problem.ref}'s pin ${problem.pin}, which takes one plug: end ${two ? "one" : "all but one"} in another hole of that net, or join them off the board.`;
  }
  case "pin-in-cut":
    return `${problem.ref} pin ${problem.pin} is in cut hole ${hole(problem.at)}, so it connects to nothing.`;
  case "wire-end-in-cut":
    return `${wire(problem.wire)} ends in cut hole ${hole(problem.at)}, so that end connects to nothing.`;
  case "strip-joins-pins": {
    const board = project.board;
    if (board.type === "breadboard") {
      const groups = problem.groups.map(pins => `pins ${pins.map(pin => pin.pin).join(" & ")} (${pins.map(pin => hole(pin.at)).join(", ")})`);
      return `${problem.ref}: ${groups.join(", ")} are in one strip of five, so the breadboard joins them. Turn or move the part so each pin has a column of its own: a chip straddles the channel, its pins in the rows either side of it.`;
    }
    // With several boards a row or column isn't one strip: the pins' own holes say which it is.
    const strip = (pins: {at: GridPos}[]) => {
      if (board.panels) return pins.map(pin => hole(pin.at)).join(", ");
      const [c, r] = pins[0].at;
      return stripsAt(board, pins[0].at) === "vertical" ? `column ${c}` : `row ${r}`;
    };
    const groups = problem.groups.map(pins => `pins ${pins.map(pin => pin.pin).join(" & ")} (${strip(pins)})`);
    return `${problem.ref}: ${groups.join(", ")} share a strip with no cut between, so they're joined. Unless that's meant, add cuts between them (${cutsWith}) or turn the part across the strips.`;
  }
  case "wires-cross": {
    const at = problem.at.map(n => Math.round(n * 100) / 100);
    return `${wire(problem.wire)} crosses over ${wire(problem.under)} at ${hole(at)}. That's fine: wires are insulated and join only at their ends.`;
  }
  case "wire-over-pin": {
    const one = problem.pins.length === 1;
    return `${wire(problem.wire)} ${problem.bend ? "bends over" : "passes over"} hole ${hole(problem.at)}, which holds ${problem.pins.map(pinName).join(" and ")}, without ending there, so it isn't connected to ${one ? "it" : "them"}. If it should be, end a wire in that hole.`;
  }
  case "wire-over-wire-end":
    return `${wire(problem.wire)} ${problem.bend ? "bends over" : "passes over"} the end of ${problem.wires.map(wire).join(" and ")} at ${hole(problem.at)} without joining ${problem.wires.length === 1 ? "it" : "them"}.`;
  case "part-shorted": {
    const leads = joinList(problem.pins.map(pinName));
    if (problem.byStrip && project.board.type === "breadboard") {
      return `${problem.ref}: both leads (${leads}) are in one strip of five, so ${problem.ref} is shorted out and does nothing in the circuit. Put its leads in different columns (or either side of the channel).`;
    }
    return problem.byStrip
      ? `${problem.ref}: both leads (${leads}) are on one strip with no cut between, so ${problem.ref} is shorted out and does nothing in the circuit. Add a cut between them (${cutsWith}) or turn it across the strips.`
      : `${problem.ref}: both leads (${leads}) are on one net, so ${problem.ref} is shorted out and does nothing in the circuit. A wire likely ends in the wrong hole: check the wires on that net.`;
  }
  case "loose-pins": {
    const {ref, pins} = problem;
    const one = pins.length === 1;
    const stubs = problem.stubs.map(wire);
    const stubNote = stubs.length ? ` ${joinList(stubs)} on ${one ? "it" : "them"} lead${stubs.length === 1 ? "s" : ""} to no other pin.` : "";
    return problem.chip
      ? `${ref}: ${pins.map(pinName).join(", ")} ${one ? "is" : "are"} connected to nothing.${stubNote} Wire ${one ? "it" : "them"} up, unless ${one ? "it's" : "they're"} meant to be unused.`
      : `${ref}: ${joinList(pins.map(pinName))} ${one ? "is" : "are"} connected to nothing, so ${ref} does nothing in the circuit.${stubNote} Wire ${one ? "it to the net it belongs" : "them to the nets they belong"} to.`;
  }
  case "stray-wires": {
    const one = problem.wires.length === 1;
    const list = joinList(problem.wires.map(wire));
    const {pin} = problem;
    return pin
      ? `${list} lead${one ? "s" : ""} from ${pinName(pin)} to no other pin. End ${one ? "it" : "them"} on the pin ${pinName(pin)} should connect to, or remove ${one ? "it" : "them"}.`
      : `${list} connect${one ? "s" : ""} no pins, so ${one ? "it does" : "they do"} nothing. End ${one ? "it" : "them"} on the pins ${one ? "it" : "they"} should join, or remove ${one ? "it" : "them"}.`;
  }
  case "rails-shorted": {
    const by = problem.pins.length ? ` (${problem.pins.map(pinName).join(", ")})` : "";
    return `Short circuit: one net joins the supply rails ${joinList(problem.rails)}${by}. Separate them, unless they're meant to be one rail; get_nets lists all ${plural(problem.net.pins.length, "pin")} on it.`;
  }
  case "backwards":
    return problem.warning.message;
  case "pin-no-hole":
    return `${problem.ref} pin ${problem.pin} is at ${noHole(problem.at)}, where the breadboard has no hole, so it connects to nothing. render_board shows where the holes are.`;
  case "wire-end-no-hole":
    return `${wire(problem.wire)} ends at ${noHole(problem.at)}, where the breadboard has no hole, so that end connects to nothing.`;
  case "hole-crowded": {
    const what = [...problem.refs, ...problem.wires.map(wire)];
    return `Hole ${hole(problem.at)} holds ${joinList(what)}, but a breadboard's hole takes one lead or wire end: move the wire${problem.wires.length === 1 ? "" : "s"} to empty holes of the same strip, which joins them.`;
  }
  case "rail-marked-other":
    return `${problem.supply} is on ${problem.rail}, whose line marks it for ${problem.rail.includes("+") ? "the positive supply" : "ground"}. It works, but swap the supply's wires so the rails match their lines.`;
  }
}
