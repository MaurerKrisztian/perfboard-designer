import {useMemo} from "react";
import type {ProjectFile} from "../../project-file/project-file";
import {partsToPlace, placedIds, RequiredPart} from "../../project-file/requirements";
import {partIcons} from "../../board-render";
import {plannedPartValue} from "../../project-file/part-list";
import {planForLayout} from "../../project-file/part-plans";
import {getComponentDefinition} from "../../parts/component-definitions";
import {newFootprint, plannedDefinitionFor} from "../../parts/custom-parts";
import {placeRequiredParts, placingRequiredPart} from "../../features/parts-to-place";
import {forgetRequiredPart} from "../../features/required-nets";
import {autoplaceParts, redoWholeLayout, setPlacementBoard, shownAutoplaceOutcome} from "../../features/autoplace";
import {AutoplaceState} from "../../state/AutoplaceState";
import {AutorouteState} from "../../state/AutorouteState";
import {Icon} from "../components/Icon";
import {openDialog} from "../dialogs/dialog-store";
import {AutoplaceProgress, AutoplaceResult} from "./AutoplacePanel";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {setSheet} from "../layout/layout-store";
import {cx} from "../lib/class-names";
import {SchematicState} from "../../state/SchematicState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {bringForward} from "../../features/schematic/workspace";

// To place: the required parts not on the board yet that come with what to place (an imported
// schematic's, features/parts-to-place.ts), at the top of Required connections. Auto-place puts them
// all on the board for you (features/autoplace.ts, its settings behind the cog), and what it did
// shows here after; By hand arms the first, and each one placed arms the next; a part picked here
// goes first. Its ✕ leaves it out (with a schematic, whose symbols these are, a part is left out by
// deleting it there). Shown in the schematic's panel too, whose buttons go to the board.

// What a plan is called, as the catalog names it, with its value as the parts list will write it:
// "Resistor 10kΩ", "LED Red", "Header Pins 1×4".
function planName(plan: RequiredPart): string {
  if (plan.kind === "ic") return plan.name;
  const value = plannedPartValue(plan);
  if (plan.kind === "standard-component") {
    const name = getComponentDefinition(plan.definitionId)?.name ?? plan.definitionId;
    return value ? `${name} ${value}` : name;
  }
  const def = plannedDefinitionFor(plan);
  const name = plan.custom?.name ?? def?.name ?? plan.definitionId;
  const size = plan.rows && plan.cols && def?.gridSizable ? ` ${plan.cols}×${plan.rows}` : "";
  return `${name}${size}${value ? ` ${value}` : ""}`;
}

// Its catalog artwork, as the parts list would show it placed.
function planIcon(ref: string, plan: RequiredPart): string | undefined {
  const none = {placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []};
  const board = plan.kind === "standard-component"
    ? {...none, placedStandardComponents: [{ref, definitionId: plan.definitionId, from: [0, 0], to: [1, 0]}]}
    : plan.kind === "ic"
      ? {...none, placedIcs: [{ref, name: plan.name, widthPin: plan.widthPin, heightPin: plan.heightPin, rotation: 0, pinDescription: plan.pinDescription, at: [0, 0], category: plan.category}]}
      : {...none, placedAdvancedComponents: [{ref, definitionId: plan.definitionId, at: [0, 0], rotation: 0, rows: plan.rows ?? 1, cols: plan.cols ?? 1, ...newFootprint(plan), ...(plan.custom ? {custom: plan.custom} : {})}]};
  return partIcons(board as unknown as ProjectFile).get(ref);
}

export function ToPlaceList({project}: {project: ProjectFile}) {
  const parts = useMemo(() => partsToPlace(project.requirements, placedIds(project)), [project]);
  const placing = useEditor(placingRequiredPart);
  const destinations = useEditor(() => AutoplaceState.destinations);
  const panels = project.board.panels;
  const fromSchematic = useEditor(() => !!SchematicState.current);
  const running = useEditor(() => !!AutoplaceState.running);
  const routing = useEditor(() => !!AutorouteState.running);
  const last = useEditor(shownAutoplaceOutcome);
  const phone = usePhoneLayout();
  const planned = project.requirements?.components.filter(part => part.part).length ?? 0;
  const canRedo = planned > parts.length || (planned > 0 && (project.wires.length > 0 ||
    (project.board.type === "stripboard" && project.board.cuts.length > 0)));
  if (!parts.length && !running && !last && !canRedo) return null;

  // On a phone the Nets sheet covers the board: put it away so the part can be tapped into place.
  const place = (componentId?: string) => {
    if (WorkspaceState.focus !== "board") bringForward("board");
    placeRequiredParts(componentId);
    if (phone) setSheet(undefined);
  };
  const autoPlace = (wholeLayout = false) => {
    if (WorkspaceState.focus !== "board") bringForward("board");
    void (wholeLayout ? redoWholeLayout() : autoplaceParts());
  };

  const settings = (
    <button className="reqs-route-settings" title="Auto-place settings" aria-label="Auto-place settings"
      onClick={() => openDialog({kind: "autoplace"})}>
      <Icon name="settings"/>
    </button>
  );
  const redo = canRedo && !running && (
    <div className="reqs-to-place-actions">
      <button disabled={routing} title="Clear the wiring and auto-place both existing and new parts"
        onClick={() => autoPlace(true)}>
        <Icon name="rotate"/>Redo whole layout…
      </button>
      {!parts.length && settings}
    </div>
  );

  return (
    <>
      {parts.length > 0 ? (
        <section className="reqs-to-place" aria-label="Parts to place">
          <div className="reqs-to-place-head">
            <span className="reqs-to-place-title">To place <span className="reqs-count">{parts.length}</span></span>
            {settings}
          </div>
          {running ? <AutoplaceProgress/> : (
            <div className="reqs-to-place-actions">
              <button className="btn-accent" disabled={routing}
                title="Put them all on the board for you, each near what it's wired to, laid out so the autorouter can wire it"
                onClick={() => autoPlace()}>
                <Icon name="sparkle"/>Auto-place
              </button>
              <button title="Place them one after another: click where each one goes on the board" onClick={() => place()}>
                <Icon name="plus"/>{placing ? "Placing…" : "By hand"}
              </button>
            </div>
          )}
          {redo}
          <ul className="reqs-to-place-list">
            {parts.map(part => {
              const plan = planForLayout(part.part as RequiredPart, project.board.type === "breadboard");
              const icon = planIcon(part.ref, plan);
              return (
                <li key={part.id} className={cx("reqs-to-place-item", placing === part.id && "is-placing")}>
                  <button className="reqs-to-place-main" title={`Place ${part.ref} next`} disabled={running} onClick={() => place(part.id)}>
                    {icon ? <img src={icon} alt="" className="reqs-to-place-icon"/> : <span className="reqs-to-place-icon"/>}
                    <span className="reqs-to-place-ref">{part.ref}</span>
                    <span className="reqs-to-place-name">{planName(plan)}</span>
                  </button>
                  {panels && (
                    <select className="reqs-place-board" disabled={running || routing}
                      title={`Board for ${part.ref} during Auto-place`} aria-label={`Auto-place ${part.ref} on board`}
                      value={destinations.get(part.id) ?? ""} onChange={e => setPlacementBoard(part.id, e.target.value)}>
                      <option value="">Any</option>
                      {panels.map(p => <option key={p.id} value={p.id}>{p.name ? p.id + " · " + p.name : p.id}</option>)}
                    </select>
                  )}
                  {!fromSchematic && (
                    <button className="reqs-to-place-drop" aria-label={`Leave ${part.ref} out`} disabled={running}
                      title="Leave it out: don't place it, and stop requiring its connections"
                      onClick={() => forgetRequiredPart(part.id)}>
                      <Icon name="x"/>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="reqs-muted">
            {panels && "Choose a board per part or leave Any for Auto-place. "}
            Auto-place adds the waiting parts and keeps existing parts in place. By hand lets you click where
            each part goes (Esc stops).
          </p>
        </section>
      ) : running ? <AutoplaceProgress/> : redo}
      {last && !running && <AutoplaceResult last={last}/>}
    </>
  );
}
