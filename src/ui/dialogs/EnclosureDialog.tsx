import {useEffect, useState} from "react";
import {getSaveJson, downloadFileName} from "../../features/project/save-project";
import {saveEnclosures} from "../../features/project/enclosure";
import {askConfirm} from "../../features/ask-dialog";
import {ProjectState} from "../../state/ProjectState";
import {Modal} from "../components/Modal";

type DesignerModule = typeof import("../enclosure/Designer");
type Tools = {Designer: DesignerModule["Designer"]; cad: Awaited<DesignerModule["ready"]>};

// The only editor-specific bridge. Use the soldered layout even if the breadboard is in front.
// The designer works on a snapshot and returns only enclosure settings, as one undoable change.
export function EnclosureDialog({onClose}: {onClose: () => void}) {
  const [project] = useState(() => structuredClone(getSaveJson()));
  const [tools, setTools] = useState<Tools>();
  const [error, setError] = useState(false);
  const several = !!project.board.panels;
  useEffect(() => {
    let closed = false;
    import("../enclosure/Designer").then(async module => {
      const cad = await module.ready;
      if (!closed) setTools({Designer: module.Designer, cad});
    }).catch(err => {
      console.error(err);
      if (!closed) setError(true);
    });
    return () => { closed = true; };
  }, []);
  if (!tools) {
    return <Modal title="3D Enclosure Designer" onClose={onClose}>
      <div className="modal-body" role="status">{error ? "Couldn’t load the 3D tools. Reload the page and try again." : "Preparing the enclosure…"}</div>
    </Modal>;
  }
  return <tools.Designer project={project} cad={tools.cad} name={ProjectState.current?.name ?? "Perfboard"}
    onCancel={async dirty => {
      const message = several ? "Unsaved changes on all boards will be lost." : "The saved design will stay as it was.";
      if (!dirty || await askConfirm("Discard enclosure changes?", message, "Discard", true, "Keep editing")) onClose();
    }}
    onSave={settings => { saveEnclosures(settings); onClose(); }}
    onDownload={(parts, data, board) => {
      const link = document.createElement("a");
      const file = parts === "both" ? "enclosure.stl" : parts + ".stl";
      link.download = downloadFileName(file, board ? (ProjectState.current?.name ?? "Perfboard") + " - " + board : undefined);
      link.href = URL.createObjectURL(new Blob([data], {type: "model/stl"}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }}/>;
}
