import {createStore} from "../lib/store";
import {setSheet} from "../layout/layout-store";
import type {SchematicItem} from "../../project-file/schematic/schematic-edit";
import type {SchematicPoint} from "../../project-file/schematic/schematic-file";

interface Position {
  clientX: number;
  clientY: number;
}

export type ContextPick = Position & {at: SchematicPoint; item?: SchematicItem};
export type ValuePick = Position & {id: string};
export type SchematicDialog =
  | {kind: "add"; anchor?: Position}
  | {kind: "find" | "layout"}
  | {kind: "replace"; id: string}
  | ({kind: "context"} & ContextPick)
  | ({kind: "value"} & ValuePick);

export const schematicUi = createStore<{dialog?: SchematicDialog}>({});
export const closeSchematicDialog = () => schematicUi.set({dialog: undefined});
export function openSchematicDialog(dialog: SchematicDialog) {
  setSheet(undefined);
  schematicUi.set({dialog});
}
