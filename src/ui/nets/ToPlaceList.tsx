import {useMemo} from "react";
import type {ProjectFile} from "../../project-file/project-file";
import {partsToPlace, placedIds, RequiredPart} from "../../project-file/requirements";
import {partIcons} from "../../board-render";
import {plannedPartValue} from "../../project-file/part-list";
import {planForLayout} from "../../project-file/part-plans";
import {getComponentDefinition} from "../../parts/component-definitions";
import {advancedDefinitionFor} from "../../parts/custom-parts";
import {placeRequiredParts, placingRequiredPart} from "../../features/parts-to-place";
import {forgetRequiredPart} from "../../features/required-nets";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {setSheet} from "../layout/layout-store";
import {cx} from "../lib/class-names";
import {SchematicState} from "../../state/SchematicState";
import {WorkspaceState} from "../../state/WorkspaceState";
import {bringForward} from "../../features/schematic/workspace";

// To place: the required parts not on the board yet that come with what to place (an imported
// schematic's, features/parts-to-place.ts), at the top of Required connections. Place them arms the
// first, and each one placed arms the next; a part picked here goes first. Its ✕ leaves it out
// (with a schematic, whose symbols these are, a part is left out by deleting it there). Shown in
// the schematic's panel too, whose Place goes to the board.

// What a plan is called, as the catalog names it, with its value as the parts list will write it:
// "Resistor 10kΩ", "LED Red", "Header Pins 1×4".
function planName(plan: RequiredPart): string {
  if (plan.kind === "ic") return plan.name;
  const value = plannedPartValue(plan);
  if (plan.kind === "standard-component") {
    const name = getComponentDefinition(plan.definitionId)?.name ?? plan.definitionId;
    return value ? `${name} ${value}` : name;
  }
  const def = advancedDefinitionFor(plan);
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
      : {...none, placedAdvancedComponents: [{ref, definitionId: plan.definitionId, at: [0, 0], rotation: 0, rows: plan.rows ?? 1, cols: plan.cols ?? 1, ...(plan.custom ? {custom: plan.custom} : {})}]};
  return partIcons(board as unknown as ProjectFile).get(ref);
}

export function ToPlaceList({project}: {project: ProjectFile}) {
  const parts = useMemo(() => partsToPlace(project.requirements, placedIds(project)), [project]);
  const placing = useEditor(placingRequiredPart);
  const fromSchematic = useEditor(() => !!SchematicState.current);
  const phone = usePhoneLayout();
  if (!parts.length) return null;

  // On a phone the Nets sheet covers the board: put it away so the part can be tapped into place.
  const place = (componentId?: string) => {
    if (WorkspaceState.focus !== "board") bringForward("board");
    placeRequiredParts(componentId);
    if (phone) setSheet(undefined);
  };

  return (
    <section className="reqs-to-place" aria-label="Parts to place">
      <div className="reqs-to-place-head">
        <span className="reqs-to-place-title">To place <span className="reqs-count">{parts.length}</span></span>
        <button className="btn-accent" title="Place them one after another: click where each one goes on the board"
          onClick={() => place()}>
          <Icon name="plus"/>{placing ? "Placing…" : "Place them"}
        </button>
      </div>
      <ul className="reqs-to-place-list">
        {parts.map(part => {
          const plan = planForLayout(part.part as RequiredPart, project.board.type === "breadboard");
          const icon = planIcon(part.ref, plan);
          return (
            <li key={part.id} className={cx("reqs-to-place-item", placing === part.id && "is-placing")}>
              <button className="reqs-to-place-main" title={`Place ${part.ref} next`} onClick={() => place(part.id)}>
                {icon ? <img src={icon} alt="" className="reqs-to-place-icon"/> : <span className="reqs-to-place-icon"/>}
                <span className="reqs-to-place-ref">{part.ref}</span>
                <span className="reqs-to-place-name">{planName(plan)}</span>
              </button>
              {!fromSchematic && (
                <button className="reqs-to-place-drop" aria-label={`Leave ${part.ref} out`}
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
        Click where each part goes on the board, and the next one follows; Esc stops. The dashed lines show what
        each placed pin is to be wired to.
      </p>
    </section>
  );
}
