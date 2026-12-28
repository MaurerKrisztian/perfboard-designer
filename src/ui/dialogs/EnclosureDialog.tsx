import {useEffect, useState} from "react";
import {getSaveJson, downloadFileName} from "../../features/project/save-project";
import {saveEnclosure} from "../../features/project/enclosure";
import {askConfirm} from "../../features/ask-dialog";
import {ProjectState} from "../../state/ProjectState";
import {Modal} from "../components/Modal";

type Designer = typeof import("../enclosure/Designer").Designer;

// The only editor-specific bridge. Use the soldered layout even if the breadboard is in front.
// The designer works on a snapshot and returns only the enclosure, as one undoable change.
export function EnclosureDialog({onClose}: {onClose: () => void}) {
  const [project] = useState(() => structuredClone(getSaveJson()));
  const [Designer, setDesigner] = useState<Designer>();
  const [error, setError] = useState(false);
  const several = !!project.board.panels;
  useEffect(() => {
    if (several) return;
    let closed = false;
    import("../enclosure/Designer").then(async module => {
      await module.ready;
      if (!closed) setDesigner(() => module.Designer);
    }).catch(err => {
      console.error(err);
      if (!closed) setError(true);
    });
    return () => { closed = true; };
  }, [several]);
  if (several) {
    return <Modal title="3D Enclosure Designer" onClose={onClose}>
      <div className="modal-body">The enclosure designer fits a case around one board, and this project has several.{" "}
        {project.enclosure && "The design you saved stays in the project and opens again when there’s one board."}</div>
    </Modal>;
  }
  if (!Designer) {
    return <Modal title="3D Enclosure Designer" onClose={onClose}>
      <div className="modal-body" role="status">{error ? "Couldn’t load the 3D tools. Reload the page and try again." : "Preparing the enclosure…"}</div>
    </Modal>;
  }
  return <Designer project={project} name={ProjectState.current?.name ?? "Perfboard"}
    onCancel={async dirty => {
      if (!dirty || await askConfirm("Discard enclosure changes?", "The saved design will stay as it was.", "Discard", true, "Keep editing")) onClose();
    }}
    onSave={settings => { saveEnclosure(settings); onClose(); }}
    onDownload={(parts, data) => {
      const link = document.createElement("a");
      link.download = downloadFileName(parts === "both" ? "enclosure.stl" : parts + ".stl");
      link.href = URL.createObjectURL(new Blob([data], {type: "model/stl"}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }}/>;
}
