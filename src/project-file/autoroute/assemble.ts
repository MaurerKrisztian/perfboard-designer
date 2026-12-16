import {GridPos} from "../grid";
import {SavedWire} from "../project-file";
import {RouteCosts} from "./options";
import {BOTTOM, DX, DY, Layer, RouteModel, RouteNet, SOLDER, TOP} from "./route-model";
import {ELEC, NetRoute, PASS_BOTTOM, PASS_TOP, Router} from "./router";

// From routes to what goes in the project file: each net's steps as wires (a jumper or solder path
// from one end, junction or branch to the next, bending where its steps turn), leads to its pins
// off the board, and the cuts that keep the nets apart on a stripboard's strips.

export interface Chain {
  layer: Layer;
  holes: number[];
}

export const posOf = (model: RouteModel, h: number): GridPos => [h % model.cols, Math.floor(h / model.cols)];

// The net's wires as runs of holes, each from an end (a pin, a junction, a branch) to the next.
export function chainsOf(model: RouteModel, route: NetRoute, owner: number): Chain[] {
  const chains: Chain[] = [];
  for (const layer of [SOLDER, BOTTOM, TOP] as Layer[]) {
    const next = new Map<number, number[]>();
    for (const e of route.edges[layer]) {
      const a = e >> 2, b = model.nbr[a * 8 + (e & 3)];
      next.set(a, [...(next.get(a) ?? []), b]);
      next.set(b, [...(next.get(b) ?? []), a]);
    }
    const isEnd = (h: number) => (next.get(h) as number[]).length !== 2
      || (layer !== SOLDER && (route.ends.has(h) || model.owner[h] === owner));
    const walked = new Set<string>();
    const stepKey = (a: number, b: number) => a < b ? `${a},${b}` : `${b},${a}`;
    const walk = (start: number, first: number) => {
      const holes = [start];
      let previous = start, here = first;
      walked.add(stepKey(start, first));
      while (here !== start && !isEnd(here)) {
        holes.push(here);
        const on = (next.get(here) as number[]).find(h => h !== previous && !walked.has(stepKey(here, h)));
        if (on === undefined) break;
        walked.add(stepKey(here, on));
        previous = here;
        here = on;
      }
      holes.push(here);
      return holes;
    };
    for (const [h, around] of next) {
      if (!isEnd(h)) continue;
      for (const b of around) if (!walked.has(stepKey(h, b))) chains.push({layer, holes: walk(h, b)});
    }
    // A loop with no end: cut it in two.
    for (const [h, around] of next) {
      for (const b of around) {
        if (walked.has(stepKey(h, b))) continue;
        const loop = walk(h, b);
        const middle = Math.floor(loop.length / 2);
        chains.push({layer, holes: loop.slice(0, middle + 1)}, {layer, holes: loop.slice(middle)});
      }
    }
  }
  return chains;
}

// The chain's corners: where its steps turn.
function corners(model: RouteModel, holes: number[]): number[] {
  const dir = (a: number, b: number) => {
    const [ax, ay] = posOf(model, a), [bx, by] = posOf(model, b);
    return `${bx - ax},${by - ay}`;
  };
  return holes.filter((h, i) => i > 0 && i < holes.length - 1 && dir(holes[i - 1], h) !== dir(h, holes[i + 1]));
}

export interface WireStyle {
  color: string;
  width: number;
}

export function wireOf(model: RouteModel, chain: Chain, style: WireStyle): SavedWire {
  const via = corners(model, chain.holes).map(h => posOf(model, h));
  const from = posOf(model, chain.holes[0]), to = posOf(model, chain.holes[chain.holes.length - 1]);
  if (chain.layer === SOLDER) return {from, to, ...(via.length ? {via} : {}), kind: "solder"};
  return {from, to, ...(via.length ? {via} : {}), color: style.color, width: style.width, ...(chain.layer === BOTTOM ? {side: "bottom" as const} : {})};
}

// What the chain costs by the router's measure: a wire started, its length and its bends.
export function chainCost(model: RouteModel, costs: RouteCosts, chain: Chain): number {
  const factor = chain.layer === TOP ? 1 : chain.layer === BOTTOM ? costs.bottomStep : costs.solderStep;
  let cost = chain.layer === SOLDER ? costs.solderStart : costs.jumperStart;
  let previous = -1;
  for (let i = 1; i < chain.holes.length; i++) {
    const [ax, ay] = posOf(model, chain.holes[i - 1]), [bx, by] = posOf(model, chain.holes[i]);
    const diagonal = ax !== bx && ay !== by;
    cost += (diagonal ? costs.diagonal : 1) * factor;
    let dir = 0;
    while (DX[dir] !== bx - ax || DY[dir] !== by - ay) dir++;
    if (previous >= 0 && previous !== dir) {
      const k = Math.abs(previous - dir) & 7;
      const turn = Math.min(k, 8 - k);
      const bend = costs.bend * (model.strips && chain.layer === TOP ? costs.linkBend : 1);
      cost += turn === 1 ? bend / 2 : bend;
    }
    previous = dir;
  }
  return cost;
}

// Where each net's copper ends and another's begins along a stripboard's strips, a cut in a free
// hole between them: under a part's body where there's one (out of the way, as under a chip), else
// midway. Only between a routed net and anyone else: what isn't being routed is left as it is.
export function planCuts(model: RouteModel, router: Router): number[] {
  // A breadboard's strips can't be cut.
  if (!model.strips || model.fixedStrips) return [];
  const horizontal = model.strips === "horizontal";
  const lines = horizontal ? model.rows : model.cols, along = horizontal ? model.cols : model.rows;
  const routed = model.nets.length;
  const claim = (h: number): number => {
    if (model.owner[h] >= 0) return model.owner[h];
    const use = router.uses[h].find(u => u.kind & ELEC);
    return use ? use.net : -1;
  };
  const cuts: number[] = [];
  for (let line = 0; line < lines; line++) {
    let last = -1, lastOwner = -1;
    for (let i = 0; i < along; i++) {
      const h = horizontal ? line * model.cols + i : i * model.cols + line;
      if (model.cut[h]) {
        last = -1;
        continue;
      }
      const owner = claim(h);
      if (owner < 0) continue;
      if (last >= 0 && owner !== lastOwner && (owner < routed || lastOwner < routed) && i > last + 1) {
        const free: number[] = [];
        for (let k = last + 1; k < i; k++) free.push(horizontal ? line * model.cols + k : k * model.cols + line);
        const underBody = free.filter(f => model.covered[f] !== -1);
        const pick = underBody.length ? underBody : free;
        cuts.push(pick[Math.floor((pick.length - 1) / 2)]);
      }
      last = i;
      lastOwner = owner;
    }
  }
  return cuts;
}

// Leads to the net's islands off the board, nearest first: each from one of its pins to the nearest
// place the net reaches already, a hole it holds on the board that a lead can end in (no wire
// passing over it; a connector's pin first, as leads to the case are plugged or screwed in there)
// or a pin off the board joined before it. A connector's pin takes one plug (`room`, shared by
// every net's leads). A free landing hole takes one wire. A screw clamp may take several.
export function leadsFor(model: RouteModel, router: Router, net: RouteNet, style: WireStyle, room: Map<string, number>, cuts: Set<number>): SavedWire[] {
  const air = net.islands.filter(island => !island.holes.length && island.offBoard.length);
  if (!air.length) return [];
  const holes = new Set<number>();
  for (const island of net.islands) for (const h of island.holes) holes.add(h);
  for (const h of router.routes[net.owner].holes) if (router.uses[h].some(use => use.net === net.owner && (use.kind & ELEC))) holes.add(h);
  // Case leads are fitted to connectors, but a bare lead entering the board needs
  // the same clear hole as a top jumper. Offer one-step extensions from the net
  // after routing, checking the existing wires and reserving each landing in room.
  type Landing = {at: GridPos; bonus: number; bridge?: GridPos};
  const reached: Landing[] = [];
  for (const h of holes) {
    if (model.cut[h] || cuts.has(h)) continue;
    if (model.connector[h]) {
      if (!model.pass[TOP][h] && !model.pass[BOTTOM][h] && !router.uses[h].some(use => use.kind & (PASS_TOP | PASS_BOTTOM))) {
        reached.push({at: posOf(model, h), bonus: CONNECTOR_BONUS});
      }
    } else if (router.endCost(h, TOP, net.owner) < Infinity) {
      reached.push({at: posOf(model, h), bonus: 0});
    }
    if (model.oneEach || (model.bridgesOnly && !model.pin[h])) continue;
    for (let d = 0; d < 8; d += 2) {
      const next = model.nbr[h * 8 + d];
      if (next < 0 || holes.has(next) || cuts.has(next) || router.endCost(next, TOP, net.owner) === Infinity) continue;
      if (model.strips) {
        if (next === model.stripNbr[h * 2] || next === model.stripNbr[h * 2 + 1]) reached.push({at: posOf(model, next), bonus: 0});
      } else if (router.solderCost(h, net.owner) < Infinity && router.solderCost(next, net.owner) < Infinity
          && router.stepCost(h, d, SOLDER, net.owner) < Infinity) {
        reached.push({at: posOf(model, next), bonus: -2, bridge: posOf(model, h)});
      }
    }
  }
  const free = (at: GridPos) => (room.get(placeKey(at)) ?? 1) > 0;
  const take = (at: GridPos) => {
    const left = room.get(placeKey(at));
    if (left !== undefined) room.set(placeKey(at), left - 1);
  };
  // Nothing on the board: the islands off it are joined to one another.
  const rest = reached.length ? [...air] : air.slice(1);
  if (!reached.length) reached.push(...air[0].offBoard.map(at => ({at, bonus: 0})));
  const wires: SavedWire[] = [];
  while (rest.length) {
    let best: {i: number; from: GridPos; to: GridPos; bridge?: GridPos} | undefined, bestDistance = Infinity;
    rest.forEach((island, i) => {
      for (const from of island.offBoard) {
        if (!free(from)) continue;
        for (const {at, bonus, bridge} of reached) {
          if (!free(at)) continue;
          const d = Math.hypot(from[0] - at[0], from[1] - at[1]) - bonus;
          if (d < bestDistance) {
            bestDistance = d;
            best = {i, from, to: at, bridge};
          }
        }
      }
    });
    if (!best) break;
    take(best.from);
    take(best.to);
    const [col, row] = best.to;
    if (col >= 0 && col < model.cols && row >= 0 && row < model.rows && !model.connector[row * model.cols + col]) {
      room.set(placeKey(best.to), 0);
    }
    if (best.bridge) wires.push({from: best.bridge, to: best.to, kind: "solder"});
    wires.push({from: best.from, to: best.to, color: style.color, width: style.width});
    reached.push(...rest[best.i].offBoard.map(at => ({at, bonus: 0})));
    rest.splice(best.i, 1);
  }
  return wires;
}

// How much nearer a connector's pin counts as, for a lead's end.
const CONNECTOR_BONUS = 3;

const placeKey = ([c, r]: GridPos) => `${c},${r}`;
