import {suggestedSummary} from "../../project-file/build-post";
import {hasLayoutItems} from "../../project-file/layouts";
import {ProjectFile} from "../../project-file/project-file";
import {readProjectFile} from "../../project-file/read-project-file";
import index from "../../../examples/index.json";

// The example projects (File › Open Example Project, and the site's examples/ page): every project file in the repository's examples/ folder.
// Its index.json gives them their order, group, name and line; one that isn't in it comes last, under More, named
// after its file and described by its own description, so putting a file there is enough. They're a good few files,
// so this module is loaded when they're first asked for (open-example.ts), not with the editor.

export const EXAMPLE_GROUPS = ["Start here", "Easy", "Medium", "Hard", "More"] as const;
export type ExampleGroup = typeof EXAMPLE_GROUPS[number];

export interface ExampleProject {
  file: string;
  name: string;
  group: ExampleGroup;
  // What it does and what to try, in a line.
  about: string;
  // The project file as saved, to open, and as read, to draw its picture.
  saved: unknown;
  project: ProjectFile;
}

type Listed = Partial<Pick<ExampleProject, "name" | "about">> & {file: string; group?: string};

const folder = import.meta.glob<unknown>(["../../../examples/*.json", "!../../../examples/index.json"], {eager: true, import: "default"});

/** The projects of a folder, by file name, in the order and the words of its list. */
export function examplesFrom(files: Record<string, unknown>, listed: Listed[]): ExampleProject[] {
  const unlisted = Object.keys(files).filter(file => !listed.some(entry => entry.file === file)).sort();
  return [...listed, ...unlisted.map((file): Listed => ({file}))].flatMap(({file, name, group, about}) => {
    const saved = files[file];
    if (!saved) return [];
    try {
      const {project} = readProjectFile(saved);
      return [{
        file, saved, project,
        name: name ?? nameOf(file),
        group: EXAMPLE_GROUPS.find(known => known === group) ?? "More",
        about: about ?? suggestedSummary(project.description),
      }];
    } catch (e) {
      // One file that isn't a project doesn't take the others with it.
      console.error(`examples/${file} can't be read`, e);
      return [];
    }
  });
}

// "traffic-light.json" is "Traffic light".
function nameOf(file: string): string {
  const words = file.replace(/\.json$/, "").replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** What there is of an example: "24 parts · schematic, perfboard, breadboard". */
export function exampleContents({project}: ExampleProject): string {
  const built = hasLayoutItems(project);
  const parts = built ? project.placedIcs.length + project.placedStandardComponents.length + project.placedAdvancedComponents.length
    : project.schematic?.symbols.length ?? 0;
  const sides = [project.schematic && "schematic", built && project.board.type, project.breadboard && hasLayoutItems(project.breadboard) && "breadboard"];
  return `${parts} parts · ${sides.filter(Boolean).join(", ")}`;
}

/** An example's name in a link to it: "music-box", its file's. */
export const exampleId = ({file}: Pick<ExampleProject, "file">) => file.replace(/\.json$/, "");

export const exampleProjects = examplesFrom(
  Object.fromEntries(Object.entries(folder).map(([path, file]) => [path.slice(path.lastIndexOf("/") + 1), file])), index);
