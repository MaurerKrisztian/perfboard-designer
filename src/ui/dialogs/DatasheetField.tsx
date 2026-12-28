import {RefObject} from "react";
import {CUSTOM_PART_ID} from "../../parts/custom-parts";
import {datasheetFor} from "../../parts/datasheets";

export const DATASHEET_LINK_ERROR = "The part can't keep that link. Paste the datasheet's web address, such as https://example.com/part.pdf, or leave it empty.";

interface DatasheetFieldProps {
  id: string;
  label?: string;
  value: string;
  // The part being made: one named after a part number has a datasheet without a link.
  kind: "ic" | "advanced-component";
  name: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (link: string) => void;
}

// Where a part of the user's own has its datasheet, in the dialogs that make one. A text field, as a
// link's https:// may be left out (typedDatasheetLink), which a url field wouldn't take.
export function DatasheetField({id, label = "Datasheet link (optional)", value, kind, name, inputRef, onChange}: DatasheetFieldProps) {
  const known = datasheetFor(kind === "ic" ? {kind, name: name.trim()} : {kind, definitionId: CUSTOM_PART_ID, custom: {name: name.trim()}});
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input ref={inputRef} type="text" inputMode="url" id={id} autoComplete="off" autoCapitalize="none" spellCheck={false}
        placeholder="https://…" value={value} onChange={e => onChange(e.target.value)}/>
      {known && !value.trim() && (
        <p className="share-note">Without a link, its Datasheet button opens the {known.number ?? name.trim()}&apos;s, by {known.from}.</p>
      )}
    </div>
  );
}
