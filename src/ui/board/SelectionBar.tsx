import {useDatasheetWords} from "../hooks/use-datasheet-words";
import {SelectionState} from "../../state/SelectionState";
import {ActionRow} from "../components/ActionRow";
import {Icon} from "../components/Icon";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {ACTIONS, selectedDatasheet, availableActions, deselect, MENU_ONLY, runSelectionAction, SelectionAction, selectionLabel} from "./selection-actions";
import {selectionStatus} from "./status-text";

// What can be done to the selected part, wire or pad (or to several parts and wires), as a bar
// floating over the board's bottom edge: the same actions as the context menu. It stays up while
// Select more is on, so it can be turned off again. On a phone it says what the status would (a
// wire's gauge and length), and its actions are one row that scrolls sideways (ActionRow.tsx), Delete and
// the close button staying put, so it covers as little of the board as it can whatever is selected.
export function SelectionBar() {
  const shown = useEditor(() => SelectionState.current !== undefined || SelectionState.adding);
  const adding = useEditor(() => SelectionState.adding);
  const phone = usePhoneLayout();
  const label = useEditor(() => phone ? selectionStatus().main : selectionLabel());
  const swatch = useEditor(() => phone ? selectionStatus().swatch : undefined);
  const actions = useEditor(() => availableActions().filter(action => !MENU_ONLY.includes(action)), shallowEqual);
  const sheet = useDatasheetWords(selectedDatasheet);
  const button = (action: SelectionAction) => {
    const {icon} = ACTIONS[action];
    const {label, title} = action === "datasheet" && sheet ? sheet : ACTIONS[action];
    const toggle = action === "select-more";
    const className = action === "delete" ? "is-danger" : toggle && adding ? "is-on" : undefined;
    return (
      <button key={action} data-action={action} className={className} title={title}
        aria-pressed={toggle ? adding : undefined}
        onClick={e => runSelectionAction(action, e.currentTarget)}>
        <Icon name={icon}/><span>{label}</span>
      </button>
    );
  };
  return (
    <div id="selectionBar" className="selection-bar item-bar" role="toolbar" aria-label="Selected item" hidden={!shown}>
      <span className="selection-bar-label">
        {swatch && <span className="status-swatch" style={{background: swatch}}/>}{label}
      </span>
      {/* Another selection starts from its first action again. */}
      <ActionRow key={label}>{actions.filter(action => action !== "delete").map(button)}</ActionRow>
      {actions.includes("delete") && button("delete")}
      <button data-action="deselect" className="selection-bar-close" title="Deselect (Esc)" aria-label="Deselect" onClick={deselect}>
        <Icon name="x"/>
      </button>
    </div>
  );
}
