import {useState} from "react";
import {openProject} from "../../features/project/current-project";
import {listStoredProjects} from "../../features/project/project-store";
import {boardFacts, POST_LIMITS} from "../../project-file/build-post";
import {ProjectState} from "../../state/ProjectState";
import {ProjectThumbnail, storedFile} from "../dialogs/ProjectCard";

// Which project to publish, when the one that's open has nothing on it yet: somebody came straight from the builds
// site, or just started a new board.
export function ChooseProject({onChosen, onClose}: {onChosen: () => void; onClose: () => void}) {
  const [projects] = useState(() => listStoredProjects().flatMap(project => {
    const file = project.id === ProjectState.current?.id ? undefined : storedFile(project);
    return file && boardFacts(file).parts >= POST_LIMITS.parts ? [{...project, file}] : [];
  }));

  if (!projects.length) {
    return (
      <div className="modal-body post-empty">
        <Icon3dBoard/>
        <h2>First, a board to show</h2>
        <p>Lay out your circuit here, then publish it with your photos and story. The 3D view, parts list and wiring are made for you.</p>
        <button className="btn-primary" onClick={onClose}>Start designing</button>
      </div>
    );
  }
  return (
    <div className="modal-body">
      <p className="post-choose-lead">Which board did you build?</p>
      <ul className="projects-grid">
        {projects.map(project => (
          <li key={project.id} className="project-card">
            <button className="project-open" onClick={() => {
              if (openProject(project.id)) onChosen();
            }}>
              <div className="project-thumb"><ProjectThumbnail file={project.file}/></div>
              <div className="project-card-body"><span className="project-name">{project.name}</span></div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// A bare board with an LED on it, lit.
export function Icon3dBoard() {
  return (
    <svg className="post-empty-board" viewBox="0 0 200 110" aria-hidden="true">
      <path d="M100 100 12 62v-7l88 38 88-38v7z" fill="#8a6a45"/>
      <path d="M100 93 12 55l88-38 88 38z" fill="#14593f"/>
      <g fill="#07100c" stroke="#e2be86" strokeOpacity=".55" strokeWidth="1.2">
        {[[60, 55], [80, 46.4], [100, 37.8], [80, 63.6], [120, 46.4], [100, 72.2], [120, 63.6], [140, 55], [40, 55], [160, 55], [100, 55]].map(([cx, cy]) =>
          <ellipse key={`${cx} ${cy}`} cx={cx} cy={cy} rx="3.6" ry="1.9"/>)}
      </g>
      <ellipse cx="100" cy="55" rx="46" ry="21" fill="#4ae880" opacity=".16"/>
      <path d="M95 55V40M105 55V42" stroke="#c9d2cc" strokeWidth="2"/>
      <path d="M88 40V22a12 12 0 0 1 24 0v18z" fill="#4ae880"/>
      <path d="M86 38h28v4H86z" fill="#35b765"/>
      <path d="M93 33V22a7 7 0 0 1 5-6.5" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.4" strokeLinecap="round"/>
    </svg>
  );
}
