import {BoardPicture, PictureView} from "./board-picture";

// Three buttons choosing how the picture shows the board: from above as it looks, in the circuit view
// (every net in its own colour and the parts as schematic symbols), or from the solder side as it's
// held to solder. Every switch on the page follows the picture. Returns the switch and what stops it
// following, for one that goes away.

const VIEWS: {view: PictureView; label: string; title: string}[] = [
  {view: "top", label: "Top", title: "The board from above, with its parts"},
  {view: "circuit", label: "Circuit view", title: "Every net in its own colour and the parts as schematic symbols, to check what's connected"},
  {view: "bottom", label: "Solder side", title: "The board from below, as you'll hold it to solder, every joint marked"},
];

export function viewSwitch(picture: BoardPicture): {element: HTMLElement; stop: () => void} {
  const element = document.createElement("div");
  element.className = "view-switch";
  element.setAttribute("role", "group");
  element.setAttribute("aria-label", "How the board is shown");
  const buttons = VIEWS.map(({view, label, title}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", () => picture.setView(view));
    return button;
  });
  const follow = () => buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(VIEWS[i].view === picture.view)));
  follow();
  element.append(...buttons);
  return {element, stop: picture.onViewChange(follow)};
}
