import type {Circuit} from "../engine/circuit";
import {bytesOf, serialLine} from "./buses";
import type {ModuleWork} from "./module-work";

// Parts with a phone at their other end: Bluetooth, which carries what's written on either side to the
// other, and the mobile network, for texts and calls. Both take commands too, a line of letters each that
// starts with "AT", from a program or from someone who types them to it.

// How much of what was said last is told of, in letters.
const SHORT = 30;
const shortened = (text: string) => text.length > SHORT ? `${text.slice(0, SHORT)}…` : text;

/** Puts what comes a byte at a time together to lines, for someone to read the last of. */
class LastLine {
  text = "";
  private ended = false;

  add(byte: number) {
    if (byte === 13 || byte === 10) {
      this.ended = this.text !== "";
      return;
    }
    if (this.ended) this.text = "";
    this.ended = false;
    if (this.text.length < 200) this.text += byte >= 32 && byte < 127 ? String.fromCharCode(byte) : "�";
  }
}

// How long a command takes to be answered, in s.
const THINKS = 0.01;

/** Commands, a line each up to its `end`, as it was made to want it: `runs` gets one a while later, without
 *  that. */
function commandLine(circuit: Circuit, end: "\r" | "\r\n", runs: (command: string) => void) {
  let line = "";
  return {
    add(byte: number) {
      line = (line + String.fromCharCode(byte)).slice(-500);
      if (!line.endsWith(end)) return;
      const command = line.trim();
      line = "";
      if (command) circuit.after(THINKS, () => runs(command));
    },
    /** What it says of one that has no end yet. */
    get waits(): string | undefined {
      const begun = line.trim();
      return begun ? `heard "${shortened(begun)}", but not the end of the line: ${JSON.stringify(end)}, as println() sends` : undefined;
    },
  };
}

// --- Bluetooth: HC-05 ---

// Two of them in one circuit talk to each other, once one of them is told to look for others.
interface Bluetooth {
  readonly leads: boolean;
  /** Whether it can be joined to: it's on, and not taking commands. */
  readonly ready: boolean;
  hears(byte: number): void;
  /** Who it's joined to may be another. */
  refresh(): void;
}
const bluetooth = new WeakMap<Circuit, Bluetooth[]>();

// How long what's sent is on its way, in s, and how fast it takes commands when it's started for that.
const ON_ITS_WAY = 0.015;
const COMMANDS_BAUD = 38400;
const HC05 = {name: "HC-05", pin: "1234", baud: 9600, stop: 0, parity: 0, role: 0, others: {} as Record<string, string>};
const HC05_OTHERS: Record<string, string> = {CLASS: "0", CMODE: "0", BIND: "0:0:0", IAC: "9e8b33", INQM: "1,9,48", POLAR: "1,1", IPSCAN: "1024,512,1024,512", SNIFF: "0,0,0,0", SENM: "0,0", ADCN: "0"};

export const hc05: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  // What it's told is kept without a supply too.
  const own = chip.keep({blue: HC05});
  const memory = chip.remember({session: {commands: false, asked: "", answer: ""}});
  const others = bluetooth.get(circuit) ?? [];
  bluetooth.set(circuit, others);

  let away = false;
  const phone = b.talk({who: "Phone", hint: "Write from the phone"}, bytes => { if (joined() === "phone") line.send(bytes); });
  const got = new LastLine();
  const wanted = b.control({id: "phone", kind: "switch", label: "Phone", value: 1, positions: ["Away", "Connected"]}, value => {
    away = !value;
    refreshAll();
  });
  away = !wanted;

  // Started with its EN pin high, it takes commands and nothing else.
  const enable = chip.input(pin("EN"));
  const restart = () => { memory.session.commands = enable.high; };
  chip.starts(() => circuit.after(1e-3, () => {
    restart();
    refreshAll();
  }));
  const line = serialLine(chip, {rx: pin("RXD"), tx: pin("TXD")}, () => memory.session.commands ? COMMANDS_BAUD : own.blue.baud, byte => {
    const to = joined();
    if (memory.session.commands || (enable.high && !to)) return commands.add(byte);
    if (to === "phone") {
      phone.add([byte], circuit.time);
      got.add(byte);
    } else if (to) circuit.after(ON_ITS_WAY, () => to.hears(byte));
  });

  const self: Bluetooth = {
    get leads() { return own.blue.role === 1; },
    get ready() { return chip.powered && !memory.session.commands; },
    hears(byte) {
      got.add(byte);
      if (chip.powered) line.send([byte]);
    },
    refresh: () => refresh(),
  };
  others.push(self);
  // The first that looks for another finds the first that waits for one, the second the second.
  const joined = (): "phone" | Bluetooth | undefined => {
    if (!self.ready) return undefined;
    const ready = others.filter(item => item.ready);
    const mate = ready.filter(item => item.leads !== self.leads)[ready.filter(item => item.leads === self.leads).indexOf(self)];
    return mate ?? (self.leads || away ? undefined : "phone");
  };
  const state = chip.output(pin("STATE"), {ohms: 100, amps: 0.01});
  const refresh = () => state.drive(!!joined());
  const refreshAll = () => { for (const item of others) item.refresh(); };
  chip.shows(refreshAll);

  const say = (text: string) => line.send(bytesOf(`${text}\r\n`));
  const commands = commandLine(circuit, "\r\n", command => {
    if (!chip.powered) return;
    const {blue} = own;
    const [, name, sign, value = ""] = /^AT(?:\+([A-Z]+)([=?]?)(.*))?$/i.exec(command) ?? [];
    const about = name?.toUpperCase();
    const asked = sign === "?";
    // What comes back on a question, or how a setting is taken: nothing for one it doesn't know.
    const does: Record<string, () => string | boolean> = {
      RESET: () => {
        circuit.after(0.05, () => {
          restart();
          refreshAll();
        });
        return true;
      },
      ORGL: () => {
        own.blue = {...HC05, baud: COMMANDS_BAUD};
        return true;
      },
      VERSION: () => "2.0-20100601",
      ADDR: () => "98d3:31:f5a7c0",
      STATE: () => joined() ? "CONNECTED" : memory.session.commands ? "INITIALIZED" : "PAIRABLE",
      NAME: () => asked ? blue.name : value !== "" && !!(blue.name = value.slice(0, 32)),
      PSWD: () => asked ? blue.pin : value !== "" && !!(blue.pin = value.replace(/"/g, "").slice(0, 16)),
      ROLE: () => asked ? String(blue.role) : /^[012]$/.test(value) && (blue.role = Number(value), true),
      UART: () => {
        if (asked) return [blue.baud, blue.stop, blue.parity].join(",");
        const [baud, stop = 0, parity = 0] = value.split(",").map(Number);
        if (!(baud >= 1200 && baud <= 1382400)) return false;
        Object.assign(blue, {baud, stop, parity});
        return true;
      },
    };
    const known = about in HC05_OTHERS ? () => asked ? blue.others[about] ?? HC05_OTHERS[about] : !!(blue.others = {...blue.others, [about]: value}) : does[about];
    const answer = !/^AT/i.test(command) || (name && !known) ? false : known?.() ?? true;
    memory.session.asked = command;
    if (typeof answer === "string") say(`+${about}:${answer}`);
    say(answer === false ? "ERROR:(0)" : "OK");
    if (about === "ROLE") refreshAll();
  });

  return {
    says: () => {
      const {session} = memory;
      if (session.commands) {
        const heard = commands.waits ?? (session.asked ? `was told "${shortened(session.asked)}"` : "nothing yet");
        return `takes commands at ${COMMANDS_BAUD} baud, as EN was high when it started: ${heard}`;
      }
      const to = joined();
      if (!to) return self.leads ? "looks for another HC-05 that waits for one" : "waits for a phone to connect";
      const heard = got.text && `"${shortened(got.text)}"`;
      if (to === "phone") return `a phone is connected${heard ? `, and got ${heard}` : ""}`;
      return `connected to the other HC-05${heard ? `, which sent ${heard}` : ""}`;
    },
    // Quick while it waits, twice every other second once it's connected, slowly for commands.
    shines: time => memory.session.commands ? time % 4 < 2 : joined() ? time % 2 < 0.12 || Math.abs(time % 2 - 0.36) < 0.06 : time % 0.4 < 0.2,
  };
};

// --- The mobile network: SIM800L ---

// How long it takes to find the network and to send a text, how often it rings, and how long nobody
// answers a call it makes, in s.
const FINDS = 3, SENDS = 1.5, RINGS = 3, NOBODY = 20;
// Whose phone is at the other end: a number no one has.
const PHONE = "+15550100";
const END_OF_TEXT = 26, ESCAPE = 27;
const NO_LINE = "NO CARRIER";

interface Text {
  text: string;
  at: number;
  read: boolean;
}

export const sim800l: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const own = chip.keep({sim: {baud: 0, texts: [] as (Text | null)[]}});
  const memory = chip.remember({gsm: {
    since: 0, baud: 0, echo: true, words: false, tells: 1, caller: false, sent: 0, writes: "", draft: "", call: "" as "" | "out" | "rings" | "on", said: "",
  }});
  let signal = 0;
  signal = b.control({id: "signal", kind: "slider", label: "Signal", value: 20, min: 0, max: 31, fine: true}, value => { signal = value; });
  const found = () => signal >= 1 && circuit.time - memory.gsm.since > FINDS;
  chip.starts(() => {
    memory.gsm.since = circuit.time;
    memory.gsm.baud = own.sim.baud;
  });

  const say = (...lines: string[]) => { for (const text of lines) line.send(bytesOf(`\r\n${text}\r\n`)); };
  const when = (at: number) => {
    const text = new Date((circuit.began + at) * 1000).toISOString();
    return `${text.slice(2, 10).replace(/-/g, "/")},${text.slice(11, 19)}+00`;
  };
  // Each line written on the phone comes as a text.
  let written = "";
  const phone = b.talk({who: "Phone", hint: "Send it a text message"}, bytes => {
    written += new TextDecoder().decode(Uint8Array.from(bytes));
    const texts = written.split(/\r?\n/);
    written = texts.pop() ?? "";
    for (const text of texts) if (text) circuit.after(SENDS, () => arrives(text));
  });
  const arrives = (text: string) => {
    if (!chip.powered || !found()) return;
    const {gsm} = memory;
    gsm.said = `got the text "${shortened(text)}"`;
    // Straight to the program, or kept for it to ask for.
    if (gsm.tells === 2) return say(`+CMT: "${PHONE}","","${when(circuit.time)}"\r\n${text}`);
    const {texts} = own.sim;
    const free = texts.indexOf(null);
    const place = free < 0 ? texts.length : free;
    own.sim.texts = Object.assign([...texts], {[place]: {text, at: circuit.time, read: false}});
    if (gsm.tells) say(`+CMTI: "SM",${place + 1}`);
  };
  const rings = () => {
    const {gsm} = memory;
    if (!chip.powered || gsm.call !== "rings") return;
    say("RING", ...(gsm.caller ? [`+CLIP: "${PHONE}",145,"",0,"",0`] : []));
    circuit.after(RINGS, rings);
  };
  b.control({id: "call", kind: "switch", label: "Someone calls it", value: 0, positions: ["No", "Yes"]}, value => {
    const {gsm} = memory;
    if (value && chip.powered && found() && !gsm.call) {
      gsm.call = "rings";
      rings();
    } else if (!value && (gsm.call === "rings" || gsm.call === "on")) {
      gsm.call = "";
      say(NO_LINE);
    }
  });

  const line = serialLine(chip, {rx: pin("RXD"), tx: pin("TXD")}, () => memory.gsm.baud, byte => {
    const {gsm} = memory;
    if (gsm.writes) return writes(byte);
    if (gsm.echo) line.send([byte]);
    commands.add(byte);
  }, baud => { memory.gsm.baud = baud; });

  // The text it's told to send, up to Ctrl+Z.
  const writes = (byte: number) => {
    const {gsm} = memory;
    if (byte !== END_OF_TEXT && byte !== ESCAPE) {
      gsm.draft += String.fromCharCode(byte);
      if (gsm.echo) line.send([byte]);
      return;
    }
    const to = gsm.writes, text = gsm.draft.trim();
    gsm.writes = gsm.draft = "";
    if (byte === ESCAPE) return say("OK");
    circuit.after(SENDS, () => {
      if (!chip.powered) return;
      if (!found()) return say("+CMS ERROR: 331");
      phone.add(bytesOf(`Text to ${to}: ${text}\n`), circuit.time);
      gsm.said = `sent "${shortened(text)}" to ${to}`;
      gsm.sent = gsm.sent % 255 + 1;
      say(`+CMGS: ${gsm.sent}`, "OK");
    });
  };

  const show = (text: Text, i?: number) => {
    const state = text.read ? "REC READ" : "REC UNREAD";
    text.read = true;
    return `${i === undefined ? "+CMGR: " : `+CMGL: ${i + 1},`}"${state}","${PHONE}","","${when(text.at)}"\r\n${text.text}`;
  };
  const commands = commandLine(circuit, "\r", command => {
    const {gsm} = memory;
    const {sim} = own;
    if (!chip.powered || !/^AT/i.test(command)) return;
    const rest = command.slice(2).trim().toUpperCase();
    const place = (text: string) => Number(text) - 1;
    // Each command it knows, and what it answers: what it says before "OK", false for an error, or nothing
    // yet.
    const table: [RegExp, (value: string) => string | boolean | undefined][] = [
      [/^$|^&F|^Z/, () => true],
      [/^E([01])$/, value => { gsm.echo = value === "1"; return true; }],
      [/^I$|^\+GMR$|^\+CGMR$/, () => "SIM800 R14.18"],
      [/^\+CPIN\?$/, () => "+CPIN: READY"],
      [/^\+CSQ$/, () => `+CSQ: ${found() ? Math.round(signal) : 99},0`],
      [/^\+(CG?REG)\?$/, value => `+${value}: 0,${found() ? 1 : 2}`],
      [/^\+COPS\?$/, () => found() ? '+COPS: 0,0,"Simulated"' : "+COPS: 0"],
      [/^\+CBC$/, () => "+CBC: 0,90,4100"],
      [/^\+CCLK\?$/, () => `+CCLK: "${when(circuit.time)}"`],
      [/^\+CCID$/, () => "89100000000000000018"],
      [/^\+(?:GSN|CGSN)$/, () => "860000000000000"],
      [/^\+CMGF=([01])$/, value => { gsm.words = value === "1"; return true; }],
      [/^\+CMGF\?$/, () => `+CMGF: ${gsm.words ? 1 : 0}`],
      [/^\+CNMI=(.*)$/, value => { gsm.tells = Math.min(2, Number(value.split(",")[1] ?? 0)); return true; }],
      [/^\+CLIP=([01])$/, value => { gsm.caller = value === "1"; return true; }],
      [/^\+CMGS="?([+\d]+)"?/, value => {
        if (!gsm.words) return false;
        gsm.writes = value;
        line.send(bytesOf("\r\n> "));
        return undefined;
      }],
      [/^\+CMGR=(\d+)/, value => { const text = sim.texts[place(value)]; return text ? show(text) : true; }],
      [/^\+CMGL/, () => sim.texts.flatMap((text, i) => text ? [show(text, i)] : []).join("\r\n") || true],
      [/^\+CMGDA?=(.*)$/, value => {
        sim.texts = /^\d+$/.test(value) ? sim.texts.map((text, i) => i === place(value) ? null : text) : [];
        return true;
      }],
      [/^D([+\d]+);?$/, value => {
        if (!found()) return NO_LINE;
        gsm.call = "out";
        gsm.said = `calls ${value}`;
        phone.add(bytesOf(`Call to ${value}\n`), circuit.time);
        circuit.after(NOBODY, () => {
          if (gsm.call !== "out" || !chip.powered) return;
          gsm.call = "";
          say("NO ANSWER");
        });
        return true;
      }],
      [/^H0?$|^\+CHUP$/, () => { gsm.call = ""; return true; }],
      [/^A$/, () => {
        if (gsm.call !== "rings") return NO_LINE;
        gsm.call = "on";
        return true;
      }],
      [/^\+IPR=(\d+)$/, value => {
        sim.baud = Number(value);
        circuit.after(0.02, () => { gsm.baud = sim.baud; });
        return true;
      }],
      // There's no internet to reach.
      [/^\+(?:SAPBR|HTTP|CIP|CIIC|CSTT|CGATT)/, () => false],
      // Settings that change nothing here.
      [/^\+[A-Z]+=/, () => true],
    ];
    const [known, does] = table.find(([pattern]) => pattern.test(rest)) ?? [];
    const answer = known && does ? does(known.exec(rest)?.[1] ?? "") : false;
    if (answer === undefined) return;
    if (typeof answer === "string") say(answer);
    if (answer !== NO_LINE) say(answer === false ? "ERROR" : "OK");
  });

  return {
    says: () => {
      const {gsm} = memory;
      if (signal < 1) return "finds no network: there's no signal";
      if (!found()) return "looks for the network";
      if (gsm.writes) return "waits for the text to send, and for Ctrl+Z (26) after it";
      if (gsm.call === "rings") return "rings";
      if (gsm.call === "on") return "on the phone";
      return gsm.said || commands.waits;
    },
    // A short flash often until it has found the network, then every three seconds.
    shines: time => time % (found() ? 3.06 : 0.86) < 0.064,
  };
};
