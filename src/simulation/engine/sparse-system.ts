// A set of linear equations with mostly zero entries, solved over and over as a simulation runs: the
// numbers change at every step, but which entries can be other than zero never does. So the first
// solve works out the order to eliminate the unknowns in (the one that turns the fewest zeros into
// numbers, among pivots big enough to divide by) and writes the whole elimination down as a list of
// operations on one flat array. Every solve after it only runs down that list, which takes a few
// microseconds for a board's circuit. When the numbers have changed so much that a pivot has become
// too small to divide by, the order is worked out again.
//
// Unknowns are numbered from 1, as the circuit's nodes are: 0 is the reference node, whose voltage
// is known, so whatever is added to its row or column goes to a place nothing reads (slot 0).

// A pivot is at least this much of the largest entry in its column when the order is worked out.
const PIVOT_THRESHOLD = 1e-3;
// How far a row may be multiplied up in an elimination before the order is worked out again.
const GROWTH_LIMIT = 1e8;

export class SparseSystem {
  // The entries, by the slot slot() gave, and the right-hand side, by unknown.
  values = new Float64Array(1);
  readonly rhs: Float64Array;

  private readonly slots = new Map<number, number>();
  private readonly rowOf = [0];
  private readonly colOf = [0];

  // The factored entries, and where each entry of `values` starts out in them.
  private lu = new Float64Array(1);
  private fromValues = new Int32Array(1);
  // The elimination, one pivot after another: the pivot's place, how many rows it's taken from and
  // how many entries its row has, those entries' places, then for each of the rows the place of its
  // factor and the places its row's entries go.
  private steps = new Int32Array(0);
  private analyzed = false;
  // For the substitutions: each pivot's row, column and place, and its column's and row's entries.
  private pivotRow = new Int32Array(0);
  private pivotCol = new Int32Array(0);
  private pivotAt = new Int32Array(0);
  private lowerStart = new Int32Array(0);
  private lowerRow = new Int32Array(0);
  private lowerAt = new Int32Array(0);
  private upperStart = new Int32Array(0);
  private upperCol = new Int32Array(0);
  private upperAt = new Int32Array(0);
  private work: Float64Array;
  // The entries last factored: the same ones needn't be factored again.
  private factored = new Float64Array(0);

  constructor(readonly size: number) {
    this.rhs = new Float64Array(size + 1);
    this.work = new Float64Array(size + 1);
  }

  /** The place in `values` of the entry at (row, col), made if it's new. Ask for all of them before
   *  freeze(). */
  slot(row: number, col: number): number {
    if (!row || !col) return 0;
    const key = row * (this.size + 1) + col;
    let slot = this.slots.get(key);
    if (slot === undefined) {
      slot = this.rowOf.length;
      this.slots.set(key, slot);
      this.rowOf.push(row);
      this.colOf.push(col);
    }
    return slot;
  }

  /** Every entry has been asked for: makes room for them. */
  freeze() {
    this.values = new Float64Array(this.rowOf.length);
    this.factored = new Float64Array(this.rowOf.length).fill(NaN);
    this.analyzed = false;
  }

  /** How many entries can be other than zero. */
  get entries(): number {
    return this.rowOf.length - 1;
  }

  /** Factors `values`. False when they have no solution (a node joined to nothing at all). */
  factor(): boolean {
    if (this.analyzed && this.unchanged()) return true;
    this.factored[1] = NaN;
    if (!(this.analyzed && this.eliminate())) {
      if (!this.analyze() || !this.eliminate()) return false;
    }
    this.factored.set(this.values);
    return true;
  }

  private unchanged(): boolean {
    const {values, factored} = this;
    // Slot 0 is nothing's.
    for (let i = 1; i < values.length; i++) if (values[i] !== factored[i]) return false;
    return true;
  }

  // Runs the elimination on the current values. False when a pivot has become too small for it.
  private eliminate(): boolean {
    const {values, lu, fromValues, steps} = this;
    lu.fill(0);
    for (let i = 1; i < values.length; i++) lu[fromValues[i]] += values[i];
    let p = 0;
    const end = steps.length;
    while (p < end) {
      const pivot = lu[steps[p]];
      const rows = steps[p + 1];
      const width = steps[p + 2];
      const source = p + 3;
      p = source + width;
      // Not a number, or nothing: there's no dividing by it.
      if (!(Math.abs(pivot) > 1e-300)) return false;
      const inverse = 1 / pivot;
      for (let r = 0; r < rows; r++) {
        const at = steps[p++];
        const entry = lu[at];
        if (entry !== 0) {
          const factor = entry * inverse;
          if (factor > GROWTH_LIMIT || factor < -GROWTH_LIMIT) return false;
          lu[at] = factor;
          for (let c = 0; c < width; c++) lu[steps[p + c]] -= factor * lu[steps[source + c]];
        }
        p += width;
      }
    }
    return true;
  }

  /** Solves for the right-hand side with the factored entries, into `out` (its place 0 is left 0). */
  solve(out: Float64Array) {
    const {size, work, lu, pivotRow, pivotCol, pivotAt, lowerStart, lowerRow, lowerAt, upperStart, upperCol, upperAt} = this;
    work.set(this.rhs);
    for (let k = 0; k < size; k++) {
      const value = work[pivotRow[k]];
      if (value === 0) continue;
      for (let i = lowerStart[k]; i < lowerStart[k + 1]; i++) work[lowerRow[i]] -= lu[lowerAt[i]] * value;
    }
    out[0] = 0;
    for (let k = size - 1; k >= 0; k--) {
      let value = work[pivotRow[k]];
      for (let i = upperStart[k]; i < upperStart[k + 1]; i++) value -= lu[upperAt[i]] * out[upperCol[i]];
      out[pivotCol[k]] = value / lu[pivotAt[k]];
    }
  }

  // Works out the order of elimination for the current values: at each step the pivot whose row and
  // column have the fewest other entries (so the fewest zeros are filled in), among those not much
  // smaller than the largest in their column.
  private analyze(): boolean {
    this.analyzed = false;
    const {size, values, rowOf, colOf} = this;
    const width = size + 1;
    const matrix = new Float64Array(width * width);
    const rows: Set<number>[] = Array.from({length: width}, () => new Set());
    const cols: Set<number>[] = Array.from({length: width}, () => new Set());
    for (let i = 1; i < values.length; i++) {
      matrix[rowOf[i] * width + colOf[i]] += values[i];
      rows[rowOf[i]].add(colOf[i]);
      cols[colOf[i]].add(rowOf[i]);
    }
    const left = new Set(Array.from({length: size}, (_, i) => i + 1));
    const order: {row: number; col: number; lower: number[]; upper: number[]}[] = [];
    for (let k = 0; k < size; k++) {
      let best: {row: number; col: number; cost: number; share: number} | undefined;
      for (const col of left) {
        let largest = 0;
        for (const row of cols[col]) largest = Math.max(largest, Math.abs(matrix[row * width + col]));
        if (!(largest > 0)) continue;
        for (const row of cols[col]) {
          const share = Math.abs(matrix[row * width + col]) / largest;
          if (share < PIVOT_THRESHOLD) continue;
          const cost = (rows[row].size - 1) * (cols[col].size - 1);
          if (!best || cost < best.cost || (cost === best.cost && share > best.share)) best = {row, col, cost, share};
        }
      }
      if (!best) return false;
      const {row: pivotRow, col: pivotCol} = best;
      const pivot = matrix[pivotRow * width + pivotCol];
      const lower = [...cols[pivotCol]].filter(row => row !== pivotRow);
      const upper = [...rows[pivotRow]].filter(col => col !== pivotCol);
      for (const row of lower) {
        const factor = matrix[row * width + pivotCol] / pivot;
        for (const col of upper) {
          matrix[row * width + col] -= factor * matrix[pivotRow * width + col];
          rows[row].add(col);
          cols[col].add(row);
        }
        rows[row].delete(pivotCol);
      }
      for (const col of upper) cols[col].delete(pivotRow);
      left.delete(pivotCol);
      order.push({row: pivotRow, col: pivotCol, lower, upper});
    }
    this.writeDown(order);
    this.analyzed = true;
    return true;
  }

  private writeDown(order: {row: number; col: number; lower: number[]; upper: number[]}[]) {
    const width = this.size + 1;
    const places = new Map<number, number>();
    const place = (row: number, col: number) => {
      const key = row * width + col;
      let at = places.get(key);
      if (at === undefined) places.set(key, at = places.size);
      return at;
    };
    const steps: number[] = [];
    const lowerStart = [0], lowerRow: number[] = [], lowerAt: number[] = [];
    const upperStart = [0], upperCol: number[] = [], upperAt: number[] = [];
    for (const {row, col, lower, upper} of order) {
      steps.push(place(row, col), lower.length, upper.length, ...upper.map(c => place(row, c)));
      for (const r of lower) steps.push(place(r, col), ...upper.map(c => place(r, c)));
      for (const r of lower) {
        lowerRow.push(r);
        lowerAt.push(place(r, col));
      }
      for (const c of upper) {
        upperCol.push(c);
        upperAt.push(place(row, c));
      }
      lowerStart.push(lowerRow.length);
      upperStart.push(upperCol.length);
    }
    this.steps = Int32Array.from(steps);
    this.pivotRow = Int32Array.from(order, step => step.row);
    this.pivotCol = Int32Array.from(order, step => step.col);
    this.pivotAt = Int32Array.from(order, step => place(step.row, step.col));
    this.lowerStart = Int32Array.from(lowerStart);
    this.lowerRow = Int32Array.from(lowerRow);
    this.lowerAt = Int32Array.from(lowerAt);
    this.upperStart = Int32Array.from(upperStart);
    this.upperCol = Int32Array.from(upperCol);
    this.upperAt = Int32Array.from(upperAt);
    this.fromValues = Int32Array.from(this.rowOf, (row, i) => i ? place(row, this.colOf[i]) : 0);
    this.lu = new Float64Array(places.size);
  }
}
