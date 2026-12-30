import {useEffect, useState} from "react";
import {loadExampleProjects, openExample, runExample} from "../../features/project/open-example";
import type {ExampleProject} from "../../features/project/example-projects";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {usePhoneLayout} from "../hooks/use-media-query";
import {openWebPage} from "../program/program-store";
import {ProjectThumbnail} from "./ProjectCard";
import "./example-projects.css";

// The example projects: a card each, the ones to start with first and then by how hard they are, with a
// picture of it built, or of its schematic. A click opens a copy of it as a new project; its Run opens it
// running in the simulator.

type Examples = Awaited<ReturnType<typeof loadExampleProjects>>;

export function ExampleProjectsDialog({onClose}: {onClose: () => void}) {
  const [examples, setExamples] = useState<Examples | "failed">();
  const phone = usePhoneLayout();
  useEffect(() => {
    let closed = false;
    loadExampleProjects().then(loaded => !closed && setExamples(loaded), () => !closed && setExamples("failed"));
    return () => {
      closed = true;
    };
  }, []);

  return (
    <Modal title="Example projects" className="projects-card" onClose={onClose}>
      <div className="modal-body">
        {!examples ? <p className="projects-empty">Loading…</p>
          : examples === "failed" ? <p className="projects-empty">The examples couldn't be loaded. Check your connection and open this again.</p>
            : (
              <>
                <p className="examples-lead">Each opens as a new project of your own to look around in, change or build.</p>
                {examples.EXAMPLE_GROUPS.map(group => ({group, inGroup: examples.exampleProjects.filter(example => example.group === group)})).filter(({inGroup}) => inGroup.length).map(({group, inGroup}) => (
                  <section key={group} className="examples-group">
                    <h3>{group}</h3>
                    <ul className="projects-grid">
                      {inGroup.map(example => (
                        <ExampleCard key={example.file} example={example} contents={examples.exampleContents} onOpen={open => {
                          onClose();
                          open(example);
                          if (open === runExample && !phone) openWebPage();
                        }}/>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            )}
      </div>
    </Modal>
  );
}

interface ExampleCardProps {
  example: ExampleProject;
  contents: Examples["exampleContents"];
  onOpen: (open: typeof openExample) => void;
}

function ExampleCard({example, contents, onOpen}: ExampleCardProps) {
  return (
    <li className="project-card">
      <button className="project-open" onClick={() => onOpen(openExample)}>
        <span className="project-thumb"><ProjectThumbnail file={example.project}/></span>
        <span className="project-card-body">
          <span className="project-name">{example.name}</span>
          <span className="project-meta">{example.about}</span>
          <span className="project-edited">{contents(example)}</span>
        </span>
      </button>
      <button className="example-run" title="Open it running in the simulator" aria-label={`Run ${example.name} in the simulator`}
        onClick={() => onOpen(runExample)}>
        <Icon name="play"/>Run
      </button>
    </li>
  );
}
