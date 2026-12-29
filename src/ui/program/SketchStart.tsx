import {canCompile} from "../../arduino";
import type {ProgrammedPart} from "../../features/programs";
import type {Device} from "../../sketches";
import {examplesFor, fittedSketch, hasOwnLed} from "../../sketches";
import {Icon} from "../components/Icon";
import {ExampleList, type PickedSketch, worksWith} from "./ExampleList";

// What shows in place of the code while a microcontroller has no program: ways to have one, the quickest
// first. Pasting a sketch does too.

interface SketchStartProps {
  mcu: ProgrammedPart;
  devices: readonly Device[];
  starter?: string;
  onPick: (sketch: PickedSketch) => void;
  onOwn: () => void;
}

export function SketchStart({mcu, devices, starter, onPick, onOwn}: SketchStartProps) {
  const {ref, board} = mcu;
  const runnable = canCompile(board.id);
  const [blink] = examplesFor(board);
  const first: PickedSketch & {title: string; about: string} = starter
    ? {id: "circuit", name: `The sketch for ${ref}`, code: starter, title: "Write a sketch for this circuit", about: `It uses ${worksWith(devices)} as they’re wired. Run it, then make it yours.`}
    : {...blink, code: fittedSketch(blink, devices, board), title: "Blink", about: hasOwnLed(board) && runnable ? `Nothing’s wired to ${ref} yet, so this blinks the LED on it.` : `Nothing’s wired to ${ref} yet. This would blink an LED.`};
  return (
    <div className="sketch-start" onPaste={e => {
      const text = e.clipboardData.getData("text/plain");
      if (!text.trim()) return;
      e.preventDefault();
      onPick({id: "own", name: "Your sketch", code: text});
    }}>
      <h3>What should {ref} do?</h3>
      <p>{runnable ? "It runs an Arduino sketch, right here in the circuit." : `You can edit and download a sketch for the ${board.name}. The simulator can’t run it yet.`}</p>
      <button type="button" className="sketch-first" autoFocus onClick={() => onPick(first)}>
        <Icon name="bolt"/>
        <span><b>{first.title}</b><span>{first.about}</span></span>
        <Icon name="chevron-right"/>
      </button>
      <button type="button" className="btn-quiet sketch-own" onClick={onOwn}><Icon name="pencil"/>Write or paste your own</button>
      <h3 className="sketch-or">Or start with an example</h3>
      <ExampleList mcu={mcu} devices={devices} onPick={onPick}/>
    </div>
  );
}
