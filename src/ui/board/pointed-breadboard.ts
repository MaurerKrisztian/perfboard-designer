import type {MapPoint} from "../components/BreadboardMap";
import {createStore} from "../lib/store";

// What the pointer is on in the Breadboard section's map: one of the boards, outlined on the canvas so
// it's plain which one A or B is (in red while its ✕ is what's pointed at), or a free place, whose slot
// on the canvas lights up.
export const pointedBreadboard = createStore<MapPoint>({});

export const pointAtBreadboard = ({letter, removing, spot}: MapPoint = {}) => pointedBreadboard.set({letter, removing, spot});
