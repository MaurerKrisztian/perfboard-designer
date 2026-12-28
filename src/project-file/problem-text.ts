import {footprintCorrection} from "../parts/custom-parts";
import {BoardProblem} from "./board-checks";
import {GridPos} from "./grid";
import {pinId} from "./nets";
import {placeName} from "./off-board";
import {stripsAt} from "./panels";
import {ProjectFile} from "./project-file";
import {isSolderPath} from "./wire-path";

// The board's problems in people's words (board-checks.ts finds them): holes by the names printed
// round a board's edge ("C12"), wires by where they run. The editor's Nets panel and the project
// PDF show them so; the MCP server words the same problems for agents.

export interface ProblemText {
  // What's wrong, in a few words: "GND and VCC are joined", "Two parts in hole C5".
  title: string;
  // Why it matters and what to do, a sentence or two.
  detail: string;
  // The parts it's about, to show their icons.
  refs: string[];
}

const andList = (items: string[]) =>
  items.length < 3 ? items.join(" and ") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const sentence = (clause: string) => `${clause.charAt(0).toUpperCase()}${clause.slice(1)}.`;

export function problemText(problem: BoardProblem, project: ProjectFile): ProblemText {
  const hole = (at: readonly number[]) => placeName(project.board, [at[0], at[1]] as GridPos);
  const wire = (i: number) => {
    const {from, to} = project.wires[i];
    return `the ${isSolderPath(project.wires[i]) ? "solder path" : "wire"} from ${hole(from)} to ${hole(to)}`;
  };
  const Wire = (i: number) => sentence(wire(i)).slice(0, -1);
  switch (problem.kind) {
  case "esp32-header-width":
    return {
      title: `Check ${problem.ref}'s ESP32 DevKit V1 width`,
      detail: "This older footprint spans 10 columns. Measure between opposite pin centres. The standard DOIT board needs 11 columns (25.40 mm). Keep 10 only for 22.86 mm.",
      refs: [problem.ref],
    };
  case "footprint-outdated": {
    const part = project.placedAdvancedComponents.find(entry => entry.ref === problem.ref);
    const correction = part && footprintCorrection(part);
    return {
      title: problem.pins ? `${problem.ref}'s pins are in the wrong holes` : `${problem.ref}'s body is drawn wrong`,
      detail: `${correction?.problem ?? ""} ${problem.pins ? "Updating it moves its pins and their wires" : "Updating it moves no pins"}.`.trim(),
      refs: [problem.ref],
    };
  }
  case "custom-without-spec":
    return {title: `${problem.ref} is a custom part without its spec`, detail: "It can't be drawn or checked: place it again from the catalog.", refs: [problem.ref]};
  case "unknown-part":
    return {title: `${problem.ref} is a part this editor doesn't know`, detail: `Its part "${problem.id}" may come from a newer version.`, refs: [problem.ref]};
  case "across-edge":
    return {title: `${problem.ref} sits across the board's edge`, detail: "A part goes all on the board or all off it.", refs: [problem.ref]};
  case "pin-off-board":
    return {title: `${problem.ref} pin ${problem.pin.pin} is off the board`, detail: "Move the part onto the board.", refs: [problem.ref]};
  case "leads-in-one-hole":
    return {title: `${problem.ref} has both leads in ${hole(problem.at)}`, detail: "Move one of its leads to another hole.", refs: [problem.ref]};
  case "smd-span": {
    const apart = problem.span === 1 ? "neighbouring holes" : `holes ${problem.span} apart`;
    return {
      title: `${problem.ref}'s pads don't fit it`,
      detail: `A ${problem.package} part goes across the pads of ${apart}, in a row or a column: move one of its ends.`,
      refs: [problem.ref],
    };
  }
  case "smd-no-pads":
    return problem.breadboard
      ? {title: `${problem.ref} can't go on a breadboard`, detail: "It's a surface-mount part, soldered to a board's copper pads: use the through-hole part here.", refs: [problem.ref]}
      : {title: `${problem.ref} is off the board`, detail: "It's a surface-mount part, soldered to the board's copper pads: move it onto the board.", refs: [problem.ref]};
  case "hole-shared": {
    const refs = [...new Set(problem.users.map(user => user.ref))];
    if (problem.level !== "error") {
      return {
        title: `Two leads in hole ${hole(problem.at)}`,
        detail: `${andList(refs)} are joined there, but two leads in one hole are hard to solder well. Fine if you meant it; else give one a hole of its own and join them with a wire.`,
        refs,
      };
    }
    const users = problem.users.map(user => user.body ? `${user.ref}'s body` : `${user.ref} pin ${user.pin}`);
    const not = problem.notPlugged;
    const plug = not
      ? ` ${not.ref} isn't plugged into ${not.header}: its pin${not.pins.length === 1 ? "" : "s"} ${andList(not.pins.map(String))} ${not.pins.length === 1 ? "isn't" : "aren't"} in a socket.`
      : "";
    if (project.board.type === "breadboard") {
      return {
        title: `Two parts in hole ${hole(problem.at)}`,
        detail: `${sentence(andList(users))} A breadboard's hole holds one lead: move one to another hole of the same strip, which joins them.${plug}`,
        refs,
      };
    }
    return {
      title: `Two parts in hole ${hole(problem.at)}`,
      detail: `${sentence(andList(users))} A hole takes one part's pin: move one, and join them with a wire.${plug}`,
      refs,
    };
  }
  case "parts-overlap":
    return {title: `${problem.refs[0]} and ${problem.refs[1]} overlap`, detail: "Their bodies would sit on top of each other.", refs: [...problem.refs]};
  case "smd-pad-shared":
    return {
      title: `Two SMD parts on pad ${hole(problem.at)}`,
      detail: `${andList(problem.refs)} are joined there, but their ends touch on the copper side. Fine if they fit; else give one a pad of its own and join them with a solder bridge.`,
      refs: problem.refs,
    };
  case "zero-length-wire":
    return {title: `A wire starts and ends in ${hole(problem.at)}`, detail: "It joins nothing: delete it.", refs: []};
  case "duplicate-wire":
    return {title: `Two wires run from ${hole(problem.from)} to ${hole(problem.to)}`, detail: "One of them is enough: delete the other.", refs: []};
  case "wire-end-on-pin": {
    const pin = `${problem.ref} pin ${problem.pin}`;
    if (problem.bottomHeader) return {
      title: `${pin} blocks a wire at ${hole(problem.at)}`,
      detail: stripsAt(project.board, problem.at) ? "Use a free hole on the same uncut strip."
        : "The header covers the solder side. Use an adjacent hole and bridge the pads.",
      refs: [problem.ref],
    };
    return {
      title: problem.level === "note" ? `A wire shares ${hole(problem.at)} with ${pin}` : `${pin} blocks a top wire at ${hole(problem.at)}`,
      detail: problem.level === "note"
        ? "Check that the bare wire and the lead fit through the same hole."
        : stripsAt(project.board, problem.at)
          ? "Move the wire end to a free hole on the same uncut strip."
          : "Use a free hole next to the pin and bridge the pads, or solder the wire to the pin from underneath.",
      refs: [problem.ref],
    };
  }
  case "wire-under-ic":
    return {
      title: `${Wire(problem.wire)} runs under ${problem.ref}`,
      detail: "The jumper can prevent the chip or socket from sitting flat. Route it around the chip or on the solder side.",
      refs: [problem.ref],
    };
  case "wire-end-loose":
    if (project.board.type === "breadboard" && !problem.offBoard) {
      return {title: "A wire ends in an empty strip", detail: `${Wire(problem.wire)} ends at ${hole(problem.at)}, and nothing else is in that strip, so that end connects to nothing.`, refs: []};
    }
    return {title: `A wire ends in an empty hole`, detail: `${Wire(problem.wire)} ends at ${hole(problem.at)}, where there's no pin or other wire, so that end connects to nothing.`, refs: []};
  case "socket-taken":
    return {
      title: `A wire is plugged into ${problem.header}'s socket ${problem.pin}`,
      detail: `${problem.part} is plugged into that socket, and a socket takes one plug. End the wire in another hole of that net.`,
      refs: [problem.header, problem.part],
    };
  case "pin-plugged-twice":
    return {
      title: `${problem.wires.length} wires are plugged onto ${problem.ref}'s pin ${problem.pin}`,
      detail: "A pin takes one plug: end the others in another hole of that net, or join them off the board.",
      refs: [problem.ref],
    };
  case "pin-in-cut":
    return {title: `${problem.ref} pin ${problem.pin} is in a cut hole`, detail: `A cut hole has no copper, so the pin at ${hole(problem.at)} connects to nothing.`, refs: [problem.ref]};
  case "wire-end-in-cut":
    return {title: `A wire ends in a cut hole`, detail: `${Wire(problem.wire)} ends at ${hole(problem.at)}, which has no copper, so that end connects to nothing.`, refs: []};
  case "strip-joins-pins": {
    const groups = problem.groups.map(pins => `pins ${andList(pins.map(pin => String(pin.pin)))}`);
    if (project.board.type === "breadboard") {
      return {
        title: `${problem.ref}'s ${andList(groups)} share a strip`,
        detail: "The breadboard's strip of five joins them. Turn the part so each pin has a column of its own: a chip goes across the middle channel, its pins in rows e and f.",
        refs: [problem.ref],
      };
    }
    return {
      title: `${problem.ref}'s ${andList(groups)} share a strip`,
      detail: "The strip joins them. Fine if you meant it; else cut the strip between them.",
      refs: [problem.ref],
    };
  }
  case "pin-no-hole":
    return {
      title: `${problem.ref} pin ${problem.pin} isn't in a hole`,
      detail: `It's at ${hole(problem.at)}, where the breadboard has no hole, so it connects to nothing. Move the part so each pin goes into a hole.`,
      refs: [problem.ref],
    };
  case "wire-end-no-hole":
    return {title: "A wire ends where there's no hole", detail: `${Wire(problem.wire)} ends at ${hole(problem.at)}, where the breadboard has no hole, so that end connects to nothing. End it in a hole.`, refs: []};
  case "hole-crowded": {
    const what = [...problem.refs, ...problem.wires.map(() => "a wire")];
    const counted = problem.refs.length + problem.wires.length;
    return {
      title: `${counted} things in hole ${hole(problem.at)}`,
      detail: `${sentence(andList(what.length > 3 ? [...problem.refs, `${problem.wires.length} wires`] : what)).slice(0, -1)} share it, but a breadboard's hole holds one lead or wire. Move the wire to another hole of the same strip: the strip joins them.`,
      refs: problem.refs,
    };
  }
  case "rail-marked-other":
    return {
      title: `${problem.supply} is on ${problem.rail}`,
      detail: `The ${problem.rail.includes("+") ? "red line marks that rail +" : "blue line marks that rail −"}, but it carries ${problem.side === "positive" ? "the positive supply" : problem.side === "ground" ? "ground" : "the negative supply"}. It works, but it's easy to misread: swap the supply wires to match the lines.`,
      refs: [],
    };
  case "wires-cross":
    return {title: "Two wires cross", detail: `${Wire(problem.wire)} crosses ${wire(problem.under)}. That's fine: wires are insulated and join only at their ends.`, refs: []};
  case "wire-over-pin":
    return {
      title: `A wire ${problem.bend ? "bends" : "passes"} over ${andList(problem.pins.map(pinId))}`,
      detail: `${Wire(problem.wire)} isn't joined to ${problem.pins.length === 1 ? "it" : "them"} at ${hole(problem.at)}. Fine if you meant it; else end a wire there.`,
      refs: [...new Set(problem.pins.map(pin => pin.ref))],
    };
  case "wire-over-wire-end":
    return {
      title: `A wire ${problem.bend ? "bends" : "passes"} over another wire's end`,
      detail: `${Wire(problem.wire)} isn't joined to what ends at ${hole(problem.at)}. Fine if you meant it; else end it there too.`,
      refs: [],
    };
  case "part-shorted":
    return {
      title: `${problem.ref} is shorted out`,
      detail: problem.byStrip
        ? project.board.type === "breadboard"
          ? "Both leads are in one strip of five, so it does nothing. Move a lead to another column (or across the channel)."
          : "Both leads are on one strip, so it does nothing. Cut the strip between them, or turn it across the strips."
        : "Both leads are on one net, so it does nothing. A wire likely ends in the wrong hole.",
      refs: [problem.ref],
    };
  case "loose-pins": {
    const one = problem.pins.length === 1;
    return {
      title: `${andList(problem.pins.map(pinId))} ${one ? "is" : "are"} connected to nothing`,
      detail: problem.chip ? `Wire ${one ? "it" : "them"} up, unless ${one ? "it's" : "they're"} meant to be unused.` : `So ${problem.ref} does nothing in the circuit.`,
      refs: [problem.ref],
    };
  }
  case "stray-wires": {
    const one = problem.wires.length === 1;
    return {
      title: `${one ? "A wire connects" : `${problem.wires.length} wires connect`} ${problem.pin ? `${pinId(problem.pin)} to no other pin` : "no pins"}`,
      detail: `${Wire(problem.wires[0])}${one ? "" : " and more"}: end ${one ? "it" : "them"} on the pins ${one ? "it" : "they"} should join, or delete ${one ? "it" : "them"}.`,
      refs: problem.pin ? [problem.pin.ref] : [],
    };
  }
  case "rails-shorted":
    return {
      title: `${andList(problem.rails)} are joined`,
      detail: "The supply is shorted. Find the wire, strip or joint that joins them.",
      refs: [],
    };
  case "backwards": {
    const {warning} = problem;
    return {
      title: `${warning.ref} looks backwards`,
      detail: `${sentence(warning.detail)}${warning.consequence ? ` ${warning.consequence}` : ""} ${warning.fix}`,
      refs: [warning.ref],
    };
  }
  }
}
