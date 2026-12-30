import type {Conductance} from "../engine/circuit";
import {serialLine} from "./buses";
import {highOf, lowOf, type ModuleWork} from "./module-work";

// An MP3 player with its own card and amplifier (DFPlayer Mini), told what to play over a serial line or
// by two buttons. What's on its card isn't known here, so every track is one of a few old tunes: another
// for each number.

// --- What it plays ---

// A note and its octave, for one beat unless it says how many; "-" is a rest. 120 beats a minute or so.
const TUNES: {name: string; beat: number; notes: string}[] = [
  {name: "Ode to Joy", beat: 0.38, notes: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2"},
  {name: "Frère Jacques", beat: 0.4, notes: "C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2"},
  {name: "Twinkle, Twinkle, Little Star", beat: 0.42, notes: "C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2"},
  {name: "Für Elise", beat: 0.2, notes: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 G#4 B4 C5:2 - E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 C5 B4 A4:3"},
  {name: "Jingle Bells", beat: 0.3, notes: "E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2"},
  {name: "When the Saints Go Marching In", beat: 0.32, notes: "C4 E4 F4 G4:5 C4 E4 F4 G4:5 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:5 E4 E4 D4 C4:3 C4 E4:2 G4 G4 G4 F4:4 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4"},
  {name: "Auld Lang Syne", beat: 0.36, notes: "G3 C4:1.5 C4:.5 C4 E4 D4:1.5 C4:.5 D4 E4 C4:1.5 C4:.5 E4 G4 A4:3 A4 G4:1.5 E4:.5 E4 C4 D4:1.5 C4:.5 D4 E4 C4:1.5 A3:.5 A3 G3 C4:3"},
  {name: "Greensleeves", beat: 0.26, notes: "A3 C4:2 D4 E4:1.5 F4:.5 E4 D4:2 B3 G3:1.5 A3:.5 B3 C4:2 A3 A3:1.5 G#3:.5 A3 B3:2 G#3 E3:3"},
];
const STEPS: Record<string, number> = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};

interface Note {
  // From when to when in its tune, in s, and its pitch in Hz, nothing for a rest.
  from: number;
  to: number;
  hertz: number;
}
const notesOf = ({beat, notes}: {beat: number; notes: string}): Note[] => {
  let from = 0;
  return notes.split(" ").map(text => {
    const [, letter, sharp, octave, beats = "1"] = /^([A-G-])(#?)(\d?)(?::([\d.]+))?$/.exec(text) ?? [];
    const to = from + Number(beats) * beat;
    const note = {from, to, hertz: letter in STEPS ? 440 * 2 ** (Number(octave) - 4 + (STEPS[letter] + (sharp ? 1 : 0) - 9) / 12) : 0};
    from = to;
    return note;
  });
};
const PLAYED = TUNES.map(tune => {
  const notes = notesOf(tune);
  return {name: tune.name, notes, seconds: notes[notes.length - 1].to};
});
const tuneOf = (track: number) => PLAYED[(track + PLAYED.length - 1) % PLAYED.length];

// How loud a tune is at a moment of it, from -1 to 1: each note is struck, and dies away.
function heardAt(track: number, at: number): number {
  const note = tuneOf(track).notes.find(({to}) => at < to);
  if (!note?.hertz) return 0;
  const since = at - note.from;
  const turns = 2 * Math.PI * note.hertz * since;
  return Math.min(1, since / 0.004) * Math.exp(-2.2 * since) * Math.min(1, (note.to - at) / 0.01) * (0.8 * Math.sin(turns) + 0.2 * Math.sin(2 * turns));
}
// Its highest note, twice over, a couple of dozen steps for each swing.
const FOLLOWS = 1 / (2 * 700 * 14);

// --- The player ---

const BAUD = 9600;
// How long it takes to find its card and to answer, how long a button is held for its other meaning, and how
// often that then goes on, in s.
const READY = 0.6, ANSWERS = 0.02, LONG = 0.8, REPEATS = 0.2;
const LOUDEST = 30;
// How many tracks it says its card has.
const TRACKS = 99;
// How far its amplifier swings each of a speaker's two ends at the loudest, and its other two outputs, in V.
const SWING = 1, LINE = 0.6;
const START = 0x7e, END = 0xef;
const CARD_IN = 0x3f, FINISHED = 0x3d, TROUBLE = 0x40, HEARD = 0x41;

type State = "starts" | "stopped" | "plays" | "paused" | "asleep";
type Again = "" | "track" | "all" | "any";

export const dfPlayer: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const memory = chip.remember({player: {state: "starts" as State, track: 0, began: 0, at: 0, again: "" as Again, volume: LOUDEST, equalizer: 0, dice: 7}});
  b.assume("plays an old tune for each track: what's on its card isn't known here");

  // --- What's heard ---
  const waves: {item: Conductance; swing: number; middle: number}[] = [];
  const speaks = (name: string, swing: number, middle: number, ohms: number) => {
    const number = pin(name);
    if (!b.used(number)) return;
    const item = b.source(b.pin(number), b.pin(pin("GND")), 0, ohms);
    item.wave = time => {
      const {player} = memory;
      if (!chip.powered || player.state === "asleep") return 0;
      return middle + (player.state === "plays" ? swing * player.volume / LOUDEST * heardAt(player.track, time - player.began) : 0);
    };
    waves.push({item, swing, middle});
  };
  // A speaker goes between two ends that swing against each other: one end at ground gets half, and heats.
  speaks("SPK1", SWING, 2, 0.4);
  speaks("SPK2", -SWING, 2, 0.4);
  speaks("DAC_L", LINE, 0, 100);
  speaks("DAC_R", LINE, 0, 100);
  const busy = chip.output(pin("BUSY"), {ohms: 100, amps: 0.01});
  const show = () => {
    const plays = chip.powered && memory.player.state === "plays";
    busy.drive(!plays);
    for (const {item} of waves) item.follows = plays ? FOLLOWS : Infinity;
  };
  chip.shows(show);

  // --- Playing ---
  let turn = 0;
  // Has the end of what's playing noticed when it's there.
  const runs = () => {
    const mine = ++turn;
    const {player} = memory;
    show();
    if (player.state !== "plays") return;
    circuit.at(Math.max(circuit.time, player.began + tuneOf(player.track).seconds), () => {
      if (mine === turn && chip.powered) ends();
    });
  };
  const ends = () => {
    const {player} = memory;
    const {track, again} = player;
    player.state = "stopped";
    tell(FINISHED, track);
    if (!again) return runs();
    // The next begins a moment later, and it isn't busy until then.
    runs();
    const mine = turn;
    circuit.after(0.1, () => {
      if (mine !== turn || !chip.powered) return;
      player.dice = Math.imul(player.dice, 48271) % 0x7fffffff;
      play(again === "track" ? track : again === "all" ? track % TRACKS + 1 : Math.abs(player.dice) % TRACKS + 1, again);
    });
  };
  const play = (track: number, again: Again = "") => {
    if (track < 1 || track > TRACKS) return tell(TROUBLE, 6);
    Object.assign(memory.player, {state: "plays", track, again, began: circuit.time + 0.05});
    runs();
  };
  const pause = () => {
    const {player} = memory;
    if (player.state !== "plays") return;
    Object.assign(player, {state: "paused", at: circuit.time - player.began});
    runs();
  };
  const goOn = () => {
    const {player} = memory;
    if (player.state === "paused") {
      Object.assign(player, {state: "plays", began: circuit.time - player.at});
      runs();
    } else if (player.state === "stopped") play(player.track || 1);
  };
  const stop = () => {
    memory.player.state = "stopped";
    memory.player.again = "";
    runs();
  };
  const louder = (by: number) => { memory.player.volume = Math.max(0, Math.min(LOUDEST, memory.player.volume + by)); };
  const step = (by: number) => play((memory.player.track + by + TRACKS - 1) % TRACKS + 1);

  const wakes = () => {
    Object.assign(memory.player, {state: "starts", track: 0, again: "", volume: LOUDEST, equalizer: 0});
    runs();
    const mine = turn;
    circuit.after(READY, () => {
      if (mine !== turn || !chip.powered) return;
      memory.player.state = "stopped";
      tell(CARD_IN, 2);
    });
  };
  if (chip.powered) runs();
  chip.starts(wakes);

  // --- Its serial line: ten bytes at a time, the last two but one checking the rest ---
  const tell = (command: number, value = 0) => {
    const body = [0xff, 6, command, 0, highOf(value), lowOf(value)];
    const check = -body.reduce((sum, byte) => sum + byte, 0) & 0xffff;
    line.send([START, ...body, highOf(check), lowOf(check), END]);
  };
  const asked = (command: number, high: number, low: number) => {
    const {player} = memory;
    const value = high << 8 | low;
    if (player.state === "starts" || (player.state === "asleep" && command !== 0x0b && command !== 0x0c)) return;
    switch (command) {
    case 0x01: return step(1);
    case 0x02: return step(-1);
    case 0x03: case 0x12: case 0x14: return play(command === 0x14 ? value & 0xfff : value);
    case 0x04: return louder(1);
    case 0x05: return louder(-1);
    case 0x06: return louder(value - player.volume);
    case 0x07: return void (player.equalizer = value);
    case 0x08: return play(value, "track");
    case 0x0a:
      player.state = "asleep";
      return runs();
    case 0x0b: case 0x0c: return wakes();
    case 0x0d: return goOn();
    case 0x0e: return pause();
    case 0x0f: return play(low);
    case 0x11: return value ? play(1, "all") : stop();
    case 0x16: return stop();
    case 0x17: return play(1, "all");
    case 0x18:
      play(1, "any");
      return;
    case 0x19:
      // 0 has what plays now go on for ever.
      player.again = value ? "" : "track";
      return;
    case 0x42: return tell(command, 0x200 | (player.state === "plays" ? 1 : player.state === "paused" ? 2 : 0));
    case 0x43: return tell(command, player.volume);
    case 0x44: return tell(command, player.equalizer);
    case 0x45: return tell(command, {all: 0, track: 2, any: 3, "": 4}[player.again]);
    case 0x46: return tell(command, 5);
    case 0x47: case 0x48: case 0x49: case 0x4e: return tell(command, TRACKS);
    case 0x4b: case 0x4c: case 0x4d: return tell(command, player.track);
    case 0x4f: return tell(command, 1);
    default: return undefined;
    }
  };
  let heard: number[] = [];
  const line = serialLine(chip, {rx: pin("RX"), tx: pin("TX")}, () => BAUD, byte => {
    if (!heard.length && byte !== START) return;
    heard.push(byte);
    // Some leave the check out.
    const whole = heard.length === 10 || (heard.length === 8 && byte === END);
    if (!whole) return;
    const [, , , command, answer, high, low] = heard;
    const right = heard[heard.length - 1] === END;
    heard = [];
    if (!right) return;
    circuit.after(ANSWERS, () => {
      if (!chip.powered) return;
      if (answer) tell(HEARD);
      asked(command, high, low);
    });
  });

  // --- Its two buttons, to ground: a short press goes a track back or on, a long one is quieter or louder ---
  for (const [name, by] of [["IO1", -1], ["IO2", 1]] as const) {
    let pressed = 0;
    const button = chip.input(pin(name), high => {
      const long = circuit.time - pressed >= LONG;
      const mine = pressed = high ? 0 : circuit.time;
      if (high) {
        if (!long && !["starts", "asleep"].includes(memory.player.state)) step(by);
        return;
      }
      const holds = () => {
        if (pressed !== mine || button.high || !chip.powered) return;
        louder(by);
        circuit.after(REPEATS, holds);
      };
      circuit.after(LONG, holds);
    });
  }

  return () => {
    const {state, track, volume} = memory.player;
    const loud = `at volume ${volume} of ${LOUDEST}`;
    switch (state) {
    case "starts": return "looks at its card";
    case "asleep": return "asleep: only a reset wakes it";
    case "plays": return `plays track ${track} ${loud} (here: ${tuneOf(track).name})`;
    case "paused": return `paused in track ${track}`;
    default: return track ? `stopped after track ${track}` : undefined;
    }
  };
};
