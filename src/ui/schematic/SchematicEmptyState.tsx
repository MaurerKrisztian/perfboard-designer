import type {ReactNode} from "react";
import {SchematicState} from "../../state/SchematicState";
import {PartState} from "../../state/PartState";
import {RequirementsState} from "../../state/RequirementsState";
import {drawFromBoard, redrawFromRequirements, startSchematic} from "../../features/schematic/schematic-document";
import {open555Example} from "../../features/project/open-example";
import {reportUsage} from "../../features/analytics";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {activeLayoutName} from "../../features/layouts";
import {otherLayoutName, otherLayoutParts, otherLayoutProject} from "../../features/breadboard";
import {usePhoneLayout} from "../hooks/use-media-query";
import {importExtensions, importNetlistFromFile, importSources} from "../integrations/import-netlist";

// Over the schematic's pane while the project has none: what a schematic is for, and the ways to
// start one: from the board as it's wired, from the required connections (an imported netlist's),
// empty, from another program's netlist, or the 555 blinker example with its schematic drawn.
// Picking a part in the parts list starts an empty one too.

function openExample() {
  reportUsage({name: "schematic", schematic_action: "example"});
  open555Example();
}

export function SchematicEmptyState() {
  const has = useEditor(() => !!SchematicState.current);
  const parts = useEditor(() => PartState.parts.length);
  const build = useEditor(activeLayoutName);
  // The other build's parts, when there are some: it can be drawn from too.
  const otherParts = useEditor(otherLayoutParts);
  const otherName = useEditor(otherLayoutName);
  const required = useEditor(() => {
    const requirements = RequirementsState.current;
    return !!requirements && (requirements.nets.length > 0 || requirements.components.some(component => component.part));
  });
  const phone = usePhoneLayout();
  if (has) return null;
  return (
    <div className="empty-board schematic-empty">
      <div className="empty-board-card" role="note" aria-labelledby="schematicEmptyTitle">
        <h2 id="schematicEmptyTitle">Draw the circuit first</h2>
        <p className="schematic-empty-lead">
          A schematic shows what connects to what. Once it&apos;s drawn, the breadboard and the board follow it: their parts wait to
          be placed, dashed lines show what&apos;s left to wire, and the Nets panel checks every connection.
        </p>
        <div className="empty-board-choices">
          {parts > 0 && (
            <Choice primary icon={build === "breadboard" ? "breadboard" : "board"} title={`Draw it from the ${build}`} onClick={() => void drawFromBoard()}>
              The {build}&apos;s {parts} part{parts === 1 ? "" : "s"} as symbols, connected as it&apos;s wired, to tidy up.
            </Choice>
          )}
          {otherParts > 0 && (
            <Choice primary={!parts} icon={otherName === "breadboard" ? "breadboard" : "board"} title={`Draw it from the ${otherName}`}
              onClick={() => void drawFromBoard(otherLayoutProject(), otherName)}>
              The {otherName}&apos;s {otherParts} part{otherParts === 1 ? "" : "s"} as symbols, connected as it&apos;s wired, to tidy up.
            </Choice>
          )}
          {required && (
            <Choice primary={!parts} icon="ratsnest" title="Draw it from the required connections" onClick={() => void redrawFromRequirements(false)}>
              The parts and nets the Nets panel requires (an imported netlist&apos;s), as symbols.
            </Choice>
          )}
          <Choice primary={!parts && !otherParts && !required} icon="plus" title="Start drawing" onClick={() => void startSchematic()}>
            {phone
              ? "Tap Add to pick a part and tap to place it, then pick Wire and tap pin to pin."
              : "Pick a part on the left and click to place it, then drag from a pin's end to wire it."}
          </Choice>
          <Choice icon="schematic" title={`Import from ${importSources()}`} onClick={() => void importNetlistFromFile()}>
            A schematic&apos;s parts and connections from its netlist ({importExtensions()}), drawn here to tidy up.
          </Choice>
          {!parts && !required && (
            <Choice icon="chip" title="Open an example" onClick={openExample}>
              Explore the 555 LED blinker schematic and its finished breadboard and perfboard layouts.
            </Choice>
          )}
        </div>
      </div>
    </div>
  );
}

function Choice({icon, title, primary = false, onClick, children}: {icon: IconName; title: string; primary?: boolean; onClick: () => void; children: ReactNode}) {
  return (
    <button className={primary ? "empty-board-choice is-primary" : "empty-board-choice"} onClick={onClick}>
      <Icon name={icon} className="icon empty-board-choice-icon"/>
      <span className="empty-board-choice-text">
        <strong>{title}</strong>
        <span>{children}</span>
      </span>
    </button>
  );
}
