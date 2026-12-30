import {tell} from "../../features/ask-dialog";
import {filmedLayouts} from "../../features/build-video";
import {openDialog} from "./dialog-store";

/** Opens the project's video (VideoDialog.tsx), or says there's nothing to make one of. */
export function openVideoDialog() {
  if (filmedLayouts().length) openDialog({kind: "video"});
  else void tell("Nothing to film yet", "The video shows your board being built. Place some parts first, then make it.");
}
