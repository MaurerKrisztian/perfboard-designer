import type {ReactNode} from "react";
import {
  LONGEST_BY, type VideoBackdrop, type VideoCamera, type VideoLength, type VideoSchematic, type VideoShape, type VideoSize, type VideoText,
} from "../../build-video/options";
import {BACKDROPS} from "../../build-video/picture";
import type {VideoChoices, VideoOptions} from "../../features/build-video";
import type {LayoutKind} from "../../project-file/layouts";
import {SegmentedControl} from "../components/SegmentedControl";

// What a video is to be (VideoDialog.tsx): its shape, its words, how long it is and how it looks.

// A title on the video, not a sentence.
const LONGEST_NAME = 60;

const SHAPES: {value: VideoShape; label: string}[] = [{value: "upright", label: "Upright"}, {value: "square", label: "Square"}, {value: "wide", label: "Wide"}];

const TEXTS: {value: VideoText; label: string}[] = [{value: "full", label: "Titles, steps"}, {value: "card", label: "End card"}, {value: "none", label: "None"}];

const SCHEMATICS: {value: VideoSchematic; label: string}[] = [{value: "off", label: "Off"}, {value: "intro", label: "Intro"}, {value: "outro", label: "Outro"}];

const LENGTHS: {value: VideoLength; label: string}[] = [{value: "short", label: "Short"}, {value: "normal", label: "Normal"}, {value: "long", label: "Long"}];

const CAMERAS: {value: VideoCamera; label: string}[] = [{value: "still", label: "Still"}, {value: "slow", label: "Slow turn"}, {value: "fast", label: "Fast turn"}];

const SIZES: {value: `${VideoSize}`; label: string}[] = [{value: "1080", label: "1080p"}, {value: "720", label: "720p, quicker"}];

const COLOURS: {value: VideoBackdrop; label: string}[] = [
  {value: "green", label: "Green"}, {value: "blue", label: "Blue"}, {value: "copper", label: "Copper"}, {value: "grey", label: "Grey"},
];

const BUILDS: Record<LayoutKind, string> = {board: "Board", breadboard: "Breadboard"};

interface VideoOptionsFieldsProps {
  choices: VideoChoices;
  onChange: (choices: VideoChoices) => void;
  /** The builds there are to film. */
  layouts: LayoutKind[];
  /** Its circuit may be run: not known not to be. */
  showSchematic: boolean;
  runs: boolean;
}

export function VideoOptionsFields({choices, onChange, layouts, showSchematic, runs}: VideoOptionsFieldsProps) {
  const {name, layout, options} = choices;
  const set = (change: Partial<VideoOptions>) => onChange({...choices, options: {...options, ...change}});
  return (
    <>
      <Field label="Shape"><SegmentedControl options={SHAPES} value={options.shape} onChange={shape => set({shape})}/></Field>
      <Field label="Text"><SegmentedControl options={TEXTS} value={options.text} onChange={text => set({text})}/></Field>
      {options.text !== "none" && (
        <>
          <Field label="Name">
            <input type="text" aria-label="Name in the video" value={name} maxLength={LONGEST_NAME} onChange={e => onChange({...choices, name: e.target.value})}/>
          </Field>
          <Field label="By">
            <input type="text" aria-label="Who made it, on the end card" placeholder="Your name or @handle (optional)" value={options.by} maxLength={LONGEST_BY}
              onChange={e => set({by: e.target.value})}/>
          </Field>
        </>
      )}
      {layouts.length > 1 && (
        <Field label="Shows"><SegmentedControl options={layouts.map(value => ({value, label: BUILDS[value]}))} value={layout} onChange={value => onChange({...choices, layout: value})}/></Field>
      )}
      {showSchematic && (
        <Field label="Schematic"><SegmentedControl options={SCHEMATICS} value={options.schematic} onChange={schematic => set({schematic})}/></Field>
      )}
      <Field label="Length"><SegmentedControl options={LENGTHS} value={options.length} onChange={length => set({length})}/></Field>
      <Field label="Camera"><SegmentedControl options={CAMERAS} value={options.camera} onChange={camera => set({camera})}/></Field>
      <Field label="Size"><SegmentedControl options={SIZES} value={`${options.size}`} onChange={size => set({size: size === "720" ? 720 : 1080})}/></Field>
      <Field label="Background">
        <div className="video-swatches">
          {COLOURS.map(({value, label}) => (
            <button key={value} type="button" className="video-swatch" title={label} aria-label={label} aria-pressed={value === options.backdrop}
              style={{background: `radial-gradient(${BACKDROPS[value].glow.join(", ")})`}} onClick={() => set({backdrop: value})}/>
          ))}
        </div>
      </Field>
      <div className="video-checks">
        {runs && <Check label="Power it on at the end" checked={options.power} onChange={power => set({power})}/>}
        <Check label="Sound" checked={options.sound} onChange={sound => set({sound})}/>
      </div>
    </>
  );
}

function Field({label, children}: {label: string; children: ReactNode}) {
  return <div className="video-field"><span className="video-label">{label}</span>{children}</div>;
}

function Check({label, checked, onChange}: {label: string; checked: boolean; onChange: (checked: boolean) => void}) {
  return (
    <label className="video-check">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}/>
      <span>{label}</span>
    </label>
  );
}
