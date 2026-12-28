import type {SimPart} from "../netlist/netlist";
import {LM339, LM386, LM393, OP_AMP, POWER_AMPLIFIERS} from "./amplifiers";
import {BOARD_CHIPS, BOARDS} from "./boards";
import {CURRENT_LOOP} from "./current-loop";
import {DIODES} from "./diodes";
import {DRIVER_CHIPS, DRIVERS} from "./drivers";
import {LOGIC_CHIPS} from "./logic-chips";
import {MODULE_CHIPS, MODULES} from "./modules";
import {OPTOCOUPLERS} from "./optocouplers";
import {OUTPUTS} from "./outputs";
import type {PartModel} from "./part-builder";
import {PASSIVES} from "./passives";
import {REGULATORS} from "./regulators";
import {SENSORS} from "./sensors";
import {SOURCES} from "./sources";
import {SWITCHES} from "./switches";
import {NE555, NE556} from "./timers";
import {TRANSISTORS} from "./transistors";

// Which model each part has. A new part is a line in its family's file, or a file of its own listed
// here: by its id in the catalog, or, for a chip, which has none, by its type's name.

const BY_ID: Record<string, PartModel> = {
  ...PASSIVES, ...DIODES, ...TRANSISTORS, ...SWITCHES, ...SOURCES, ...REGULATORS, ...POWER_AMPLIFIERS, ...OUTPUTS, ...DRIVERS, ...SENSORS, ...CURRENT_LOOP, ...MODULES,
  ...BOARDS,
};

// The first that fits: "NE555P", "TLC555", "LM358N"; for some, only with as many pins as the chip has,
// so that a module named after the chip on it isn't taken for one.
const BY_NAME: [RegExp, PartModel, number?][] = [
  [/(^|[^\d])556(?!\d)|ICM7556/i, NE556],
  [/(^|[^\d])555(?!\d)|ICM7555/i, NE555],
  [/LM[23]?386|LM386/i, LM386],
  [/LM[123]?(393|293)|LM193|LM2903/i, LM393],
  [/LM[123]?339|LM2901/i, LM339],
  [new RegExp([
    /LM[123]?(358|324|741)|LM290[24]|CA31[34]0|TLC27\d|TL0[678][1248]|LF(35[1-7]|347|41[12])|(^|[^\d])741(?!\d)|(MC|LM|RC)1458|OP[023]7(?!\d)/,
    /(NE|SA|LM)?553[24]|(^|[^D])455[89]|LM833|LM4562|(NJM|JRC)20\d\d|OPA\d?(134|604|34\d)|MCP6\d+|LMV\d+|LMC6\d+|TLV2\d+|TS91\d|AD86\d\d/,
  ].map(({source}) => source).join("|"), "i"), OP_AMP],
  ...LOGIC_CHIPS,
  ...DRIVER_CHIPS,
  ...OPTOCOUPLERS,
  ...MODULE_CHIPS,
  ...BOARD_CHIPS,
];

/** How a part behaves; undefined for one the simulator has no model of. */
export function modelFor(part: SimPart): PartModel | undefined {
  if (part.definitionId !== undefined && part.definitionId in BY_ID) return BY_ID[part.definitionId];
  // A chip, or a module someone made and named after one.
  return BY_NAME.find(([name, , pins]) => name.test(part.name) && (pins === undefined || part.pins.length === pins))?.[1];
}
