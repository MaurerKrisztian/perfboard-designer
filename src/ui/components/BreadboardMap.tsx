import {useRef} from "react";
import {boardsIn, breadboardSpan, type BreadboardSetup, type BreadboardSpot, freeSpots} from "../../project-file/breadboard";
import {addBreadboardText} from "../lib/breadboard-spots";
import {Icon} from "./Icon";

// What the pointer is on: one of the boards, or the ✕ that takes it away, or a place for another.
export interface MapPoint {
  letter?: string;
  removing?: boolean;
  spot?: BreadboardSpot;
}

// How long after a board is added no ✕ works: a second click on the + would land on the new one's.
const SETTLE_MS = 500;

// The breadboards as a small map of how they stand: a tile each, with its letter and ✕ to take it away,
// and a + in every place another could go, to the right or below. One on its own has neither letter
// nor ✕.
export function BreadboardMap({setup, onAdd, onRemove, onPoint}: {
  setup: BreadboardSetup;
  onAdd: (spot: BreadboardSpot) => void;
  onRemove: (letter: string) => void;
  onPoint?: (at?: MapPoint) => void;
}) {
  const added = useRef(-SETTLE_MS);
  const {across, down} = breadboardSpan(setup.arrangement);
  const spots = freeSpots(setup);
  const edge = spots.length ? " var(--map-edge)" : "";
  const cells: (BreadboardSpot & {letter?: string})[] = [...boardsIn(setup.arrangement), ...spots];
  return (
    <div className="breadboard-map" role="group" aria-label="Breadboards" onPointerLeave={() => onPoint?.()} style={{
      gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))${edge}`,
      gridTemplateRows: `repeat(${down}, var(--map-tile))${edge}`,
    }}>
      {cells.sort((a, b) => a.down - b.down || a.across - b.across).map(cell => {
        const place = {gridColumn: cell.across + 1, gridRow: cell.down + 1};
        const {letter} = cell;
        if (letter) {
          if (!setup.arrangement) return <span key={letter} className="breadboard-tile" style={place} onPointerEnter={() => onPoint?.()}/>;
          return (
            <span key={letter} className="breadboard-tile" style={place} onPointerEnter={() => onPoint?.({letter})}>
              <strong>{letter}</strong>
              <button type="button" title={`Remove breadboard ${letter}`} aria-label={`Remove breadboard ${letter}`}
                onPointerEnter={() => onPoint?.({letter, removing: true})} onPointerLeave={() => onPoint?.({letter})}
                onClick={() => {
                  if (performance.now() - added.current > SETTLE_MS) onRemove(letter);
                }}>
                <Icon name="x"/>
              </button>
            </span>
          );
        }
        // The + at the end of a line stays the same button as boards go in before it, so the keyboard
        // stays on it too.
        const key = cell.across === across ? `right ${cell.down}` : cell.down === down ? `below ${cell.across}` : `${cell.across} ${cell.down}`;
        const text = addBreadboardText(setup, cell);
        return (
          <button type="button" key={key} className="breadboard-spot" style={place} title={text} aria-label={text}
            onPointerEnter={() => onPoint?.({spot: cell})}
            onClick={() => {
              added.current = performance.now();
              onAdd(cell);
            }}>
            <Icon name="plus"/>
          </button>
        );
      })}
    </div>
  );
}
