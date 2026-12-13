import {useEditor} from "../hooks/use-editor";
import {useTouchScreen} from "../hooks/use-media-query";
import {cx} from "../lib/class-names";
import {sameMessage, splitHints} from "../board/status-text";
import {schematicForTouch, schematicReadout, schematicStatus} from "./schematic-status";

// The schematic's status, as the board's (StatusBadge.tsx): what's selected or what the next click
// does in its toolbar, its hints along the foot (with the pin under the pointer), or on a phone
// all of it over the schematic.

function useSchematicStatus() {
  const message = useEditor(schematicStatus, sameMessage);
  const touch = useTouchScreen();
  const text = touch ? schematicForTouch(message.text) : message.text;
  return {message, text, ...splitHints(text)};
}

export function SchematicStatusBadge({withHints}: {withHints: boolean}) {
  const {message, main, hints, text} = useSchematicStatus();
  return (
    <div id="schematicStatus" className={cx("status-badge", message.armed && "is-armed")} title={text}>
      {message.swatch && <span className="status-swatch" style={{background: message.swatch}}/>}
      <span className="status-main">{main}</span>
      {withHints && hints.map(hint => <span key={hint}> <span className="status-hint">{hint}</span></span>)}
    </div>
  );
}

export function SchematicStatusHints() {
  const {hints} = useSchematicStatus();
  return (
    <div className="status-hints" title={hints.join(". ")}>
      {hints.map((hint, i) => <span key={hint}>{i > 0 && " "}<span className="status-hint">{hint}</span></span>)}
    </div>
  );
}

export function SchematicReadout() {
  const text = useEditor(schematicReadout);
  return <div className="schematic-readout" aria-live="polite">{text}</div>;
}
