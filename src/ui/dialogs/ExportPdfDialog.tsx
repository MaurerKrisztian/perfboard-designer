import {useState} from "react";
import {LayoutState} from "../../state/LayoutState";
import {initialLayout, layoutProject} from "../../project-file/layouts";
import {ProjectState} from "../../state/ProjectState";
import {getSaveJson} from "../../features/project/save-project";
import {exportProjectPdf, PDF_SECTIONS, pdfSections, PdfSection} from "../../features/project/project-document";
import {Paper, PAPERS, regionalPaper} from "../../features/project/print-style";
import {SegmentedControl} from "../components/SegmentedControl";
import {Modal} from "../components/Modal";
import {readStored, writeStored} from "../lib/local-storage";
import {partInfo} from "../nets/part-info";

// File › Export PDF: pick what the project PDF holds (project-document.ts makes it) and its paper,
// then print it, where the browser's "Save as PDF" saves it. Both are remembered for next time.

const STORAGE_KEY = "pdf_sections";
// Every section there was when they were picked, so one added since is in by default.
const KNOWN_KEY = "pdf_sections_known";
const PAPER_KEY = "pdf_paper";
const PAPER_OPTIONS = (Object.keys(PAPERS) as Paper[]).map(paper => ({value: paper, label: PAPERS[paper].label}));

function storedPaper(): Paper {
  const stored = readStored<unknown>(PAPER_KEY, regionalPaper());
  return stored === "a4" || stored === "letter" ? stored : regionalPaper();
}
const DEFAULT_SECTIONS: PdfSection[] = ["overview", "description", "schematic", "breadboard", "board", "circuit", "components", "shopping", "wires", "build", "nets", "checks"];
// The sections there were before KNOWN_KEY was kept.
const FIRST_SECTIONS: PdfSection[] = ["overview", "description", "board", "circuit", "components", "shopping", "build", "nets", "checks", "true-size"];

const isSection = (value: unknown): value is PdfSection => PDF_SECTIONS.some(section => section.id === value);

function storedSections(): PdfSection[] {
  const stored = readStored<unknown>(STORAGE_KEY, DEFAULT_SECTIONS);
  if (!Array.isArray(stored)) return DEFAULT_SECTIONS;
  const known = readStored<unknown>(KNOWN_KEY, FIRST_SECTIONS);
  const seen = new Set(Array.isArray(known) ? known : FIRST_SECTIONS);
  return [...stored.filter(isSection), ...DEFAULT_SECTIONS.filter(id => !seen.has(id))];
}

export function ExportPdfDialog({onClose}: {onClose: () => void}) {
  const [chosen, setChosen] = useState(() => new Set(storedSections()));
  const [paper, setPaper] = useState(storedPaper);
  const [busy, setBusy] = useState(false);
  const [project] = useState(getSaveJson);
  const layout = initialLayout(project, LayoutState.active);
  const offered = pdfSections(project, layout);

  const toggle = (id: PdfSection) => setChosen(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  const exportPdf = async () => {
    const sections = PDF_SECTIONS.map(section => section.id).filter(id => chosen.has(id));
    writeStored(STORAGE_KEY, sections);
    writeStored(KNOWN_KEY, PDF_SECTIONS.map(section => section.id));
    writeStored(PAPER_KEY, paper);
    const icons = partInfo(layoutProject(project, layout));
    setBusy(true);
    try {
      await exportProjectPdf({
        project, layout,
        name: ProjectState.current?.name?.trim() || "Perfboard project",
        sections,
        paper,
        iconFor: ref => icons.get(ref)?.icon,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Export PDF" className="pdf-card" onClose={onClose}>
      <div className="modal-body">
        <p className="share-note">Parts, nets and checks are for the <strong>{layout === "breadboard" ? "breadboard" : project.board.type}</strong>. Choose what to include.</p>
        <div className="pdf-sections" role="group" aria-label="What the PDF holds">
          {offered.map(section => (
            <label key={section.id} className={chosen.has(section.id) ? "pdf-section is-on" : "pdf-section"}>
              <input type="checkbox" checked={chosen.has(section.id)} onChange={() => toggle(section.id)}/>
              <span className="pdf-section-text">
                <strong>{section.label}</strong>
                <span>{section.description}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="pdf-paper">
          <span>Paper</span>
          <SegmentedControl id="pdfPaperSwitch" options={PAPER_OPTIONS} value={paper} onChange={setPaper}/>
        </div>
      </div>
      <div className="modal-footer projects-footer">
        <span className="projects-footer-hint">Opens your browser's print dialog: choose <strong>Save as PDF</strong> as the printer.</span>
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn-primary" disabled={!offered.some(section => chosen.has(section.id)) || busy} onClick={() => void exportPdf()}>Export PDF</button>
      </div>
    </Modal>
  );
}
