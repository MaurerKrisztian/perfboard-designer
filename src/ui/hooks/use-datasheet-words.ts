import {datasheetLabel, datasheetTitle, PartDatasheet} from "../../parts/datasheets";
import {useEditor} from "./use-editor";

// A changed part number can turn an example into an exact match without changing the selection.
export function useDatasheetWords(selected: () => PartDatasheet | undefined) {
  return useEditor(() => {
    const sheet = selected();
    return sheet && {label: datasheetLabel(sheet), title: datasheetTitle(sheet)};
  }, (a, b) => a?.label === b?.label && a?.title === b?.title);
}
