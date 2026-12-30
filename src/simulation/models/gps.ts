import {bytesOf, serialLine} from "./buses";
import type {ModuleWork} from "./module-work";

// A GPS receiver, which says where it is once a second, whether anyone asks or not: some lines of text
// (NMEA 0183), each with its own check. Where that is, and how it moves, is set by hand.

const BAUD = 9600;
// How long it takes to find its satellites here, in s. A real one takes half a minute or more.
const FINDS = 2;
const KNOT = 1.852;
// A degree of latitude, in km.
const DEGREE = 111.32;
// The satellites it says it sees: their numbers, how high each is and where, and how strong it comes in.
const SATELLITES = [[2, 17, 52, 28], [5, 63, 104, 41], [7, 32, 168, 34], [13, 48, 288, 38], [15, 24, 230, 31], [20, 11, 77, 22], [29, 71, 312, 44], [30, 36, 196, 36]];

const two = (value: number) => String(Math.floor(value)).padStart(2, "0");
const checked = (text: string) => `$${text}*${Array.from(text).reduce((sum, letter) => sum ^ letter.charCodeAt(0), 0).toString(16).toUpperCase().padStart(2, "0")}\r\n`;
// Degrees, then minutes with their decimals.
const angle = (value: number, digits: number, [plus, minus]: string) => {
  const all = Math.round(Math.abs(value) * 60e5) / 1e5;
  return `${String(Math.floor(all / 60)).padStart(digits, "0")}${(all % 60).toFixed(5).padStart(8, "0")},${value < 0 ? minus : plus}`;
};

interface Fix {
  // In seconds since 1970.
  time: number;
  latitude: number;
  longitude: number;
  height: number;
  // In km/h, and which way, in degrees from north.
  speed: number;
  course: number;
}

/** What it says of a moment, or of one without its satellites. */
export function nmea(time: number, fix?: Fix): string {
  const at = new Date(time * 1000);
  const clock = `${two(at.getUTCHours())}${two(at.getUTCMinutes())}${two(at.getUTCSeconds())}.00`;
  const day = `${two(at.getUTCDate())}${two(at.getUTCMonth() + 1)}${two(at.getUTCFullYear() % 100)}`;
  if (!fix) {
    return [
      `GPRMC,${clock},V,,,,,,,${day},,,N`, "GPVTG,,,,,,,,,N", `GPGGA,${clock},,,,,0,00,99.99,,,,,,`, "GPGSA,A,1,,,,,,,,,,,,,99.99,99.99,99.99", "GPGSV,1,1,00", `GPGLL,,,,,${clock},V,N`,
    ].map(checked).join("");
  }
  const {latitude, longitude, height, speed, course} = fix;
  const place = `${angle(latitude, 2, "NS")},${angle(longitude, 3, "EW")}`;
  const knots = (speed / KNOT).toFixed(3), way = speed > 0.5 ? course.toFixed(2) : "";
  const groups = Math.ceil(SATELLITES.length / 4);
  const seen = Array.from({length: groups}, (_, i) => [
    "GPGSV", groups, i + 1, two(SATELLITES.length), ...SATELLITES.slice(4 * i, 4 * i + 4).map(([number, high, where, strong]) => [two(number), two(high), String(where).padStart(3, "0"), strong].join(",")),
  ].join(","));
  return [
    `GPRMC,${clock},A,${place},${knots},${way},${day},,,A`,
    `GPVTG,${way},T,,M,${knots},N,${speed.toFixed(3)},K,A`,
    `GPGGA,${clock},${place},1,${two(SATELLITES.length)},1.04,${height.toFixed(1)},M,45.0,M,,`,
    `GPGSA,A,3,${Array.from({length: 12}, (_, i) => SATELLITES[i] ? two(SATELLITES[i][0]) : "").join(",")},1.90,1.04,1.59`,
    ...seen,
    `GPGLL,${place},${clock},A,A`,
  ].map(checked).join("");
}

export const neo6m: ModuleWork = (chip, pin) => {
  const {b} = chip;
  const {circuit} = b;
  const memory = chip.remember({gps: {since: 0, east: 0, north: 0}});
  const set = {sky: 1, latitude: 0, longitude: 0, height: 0, speed: 0, course: 0};
  // Greenwich, where the longitudes are counted from.
  set.sky = b.control({id: "sky", kind: "switch", label: "Satellites", value: 1, positions: ["Out of sight", "In sight"]}, value => {
    set.sky = value;
    memory.gps.since = circuit.time;
  });
  const slider = (id: Exclude<keyof typeof set, "sky">, label: string, value: number, min: number, max: number, unit: string) => {
    set[id] = b.control({id, kind: "slider", label, value, min, max, unit}, now => {
      set[id] = now;
      // Put somewhere else, it starts from there.
      if (id === "latitude" || id === "longitude") memory.gps.east = memory.gps.north = 0;
    });
  };
  slider("latitude", "Latitude", 51.478, -90, 90, "°");
  slider("longitude", "Longitude", 0, -180, 180, "°");
  slider("speed", "Speed", 0, 0, 200, "km/h");
  slider("course", "Heading", 90, 0, 359, "°");
  slider("height", "Altitude", 45, 0, 3000, "m");

  const line = serialLine(chip, {rx: pin("RX"), tx: pin("TX")}, () => BAUD, () => undefined);
  const found = () => set.sky === 1 && circuit.time - memory.gps.since > FINDS;
  const here = () => {
    const {east, north} = memory.gps;
    const latitude = Math.max(-90, Math.min(90, set.latitude + north / DEGREE));
    const around = set.longitude + east / (DEGREE * Math.max(0.01, Math.cos(latitude * Math.PI / 180)));
    return {latitude, longitude: (around + 540) % 360 - 180};
  };
  // At each full second of its clock.
  const next = () => {
    const mine = ++turns;
    circuit.at(Math.floor(circuit.time + 1), now => {
      if (mine !== turns || !chip.powered) return;
      if (found()) {
        const {speed, course} = set, {gps} = memory;
        gps.north += speed / 3600 * Math.cos(course * Math.PI / 180);
        gps.east += speed / 3600 * Math.sin(course * Math.PI / 180);
      }
      const time = circuit.began + now;
      line.send(bytesOf(nmea(time, found() ? {time, ...here(), height: set.height, speed: set.speed, course: set.course} : undefined)));
      next();
    });
  };
  let turns = 0;
  if (chip.powered) next();
  chip.starts(() => {
    memory.gps.since = circuit.time;
    next();
  });
  return () => {
    if (!set.sky) return "sees no satellites: it only says what time it is";
    if (!found()) return "looks for its satellites";
    const {latitude, longitude} = here();
    const place = `${Math.abs(latitude).toFixed(4)}° ${latitude < 0 ? "S" : "N"}, ${Math.abs(longitude).toFixed(4)}° ${longitude < 0 ? "W" : "E"}`;
    return `says once a second that it's at ${place}${set.speed > 0.5 ? `, at ${Math.round(set.speed)} km/h` : ""}`;
  };
};
