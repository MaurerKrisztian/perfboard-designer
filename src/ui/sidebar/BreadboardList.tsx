import {addBreadboard, removeBreadboard} from "../../features/breadboard";
import {BoardState} from "../../state/BoardState";
import {pointAtBreadboard} from "../board/pointed-breadboard";
import {BreadboardMap} from "../components/BreadboardMap";
import {useEditor} from "../hooks/use-editor";

// The project's breadboards as a map (BreadboardMap.tsx), to add one to the right or below and take any
// away. What the pointer is on lights up on the canvas.
export function BreadboardList() {
  const setup = useEditor(() => BoardState.breadboard);
  return (
    <BreadboardMap setup={setup} onPoint={pointAtBreadboard}
      onAdd={spot => {
        pointAtBreadboard();
        void addBreadboard(spot);
      }}
      onRemove={letter => {
        pointAtBreadboard();
        void removeBreadboard(letter);
      }}/>
  );
}
