import {BoardPicture, PictureView} from "./board-picture";

// Buttons choosing how the picture shows the board: from above as it looks, in the circuit view
// (every net in its own colour and the parts as schematic symbols), from the solder side as it's
// held to solder, or, for a board that has one, as its schematic. Every switch on the page follows
// the picture. Returns the switch and what stops it following, for one that goes away.

const VIEWS: Record<PictureView, {label: string; title: string}> = {
  top: {label: "Top", title: "The board from above, with its parts"},
  circuit: {label: "Circuit view", title: "Every net in its own colour and the parts as schematic symbols, to check what's connected"},
  bottom: {label: "Solder side", title: "The board from below, as you'll hold it to solder, every joint marked"},
  schematic: {label: "Schematic", title: "The circuit as it was drawn, the board built from it"},
  breadboard: {label: "Breadboard", title: "The circuit built on a solderless breadboard, to try it before soldering"},
};

export function viewSwitch(picture: BoardPicture): {element: HTMLElement; stop: () => void} {
  const element = document.createElement("div");
  element.className = "view-switch";
  element.setAttribute("role", "group");
  element.setAttribute("aria-label", "How the board is shown");
  function makeButton(view: PictureView) {
    const {label, title} = VIEWS[view];
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", () => picture.setView(view));
    return button;
  }
  let views: PictureView[] = [];
  const follow = () => {
    const next = picture.views;
    if (next.join() !== views.join()) {
      views = next;
      element.replaceChildren(...views.map(makeButton));
    }
    views.forEach((view, i) => element.children[i].setAttribute("aria-pressed", String(view === picture.view)));
  };
  follow();
  return {element, stop: picture.onViewChange(follow)};
}
