import {useEffect, useRef, useState} from "react";
import {SchematicState} from "../../state/SchematicState";
import type {RequiredPart} from "../../project-file/requirements";
import type {SchematicSymbol, SymbolVariant} from "../../project-file/schematic/schematic-file";
import {isValidRef} from "../../project-file/part-refs";
import {getComponentDefinition, LED_COLORS} from "../../parts/component-definitions";
import {plannedCatalogDefinitionFor} from "../../parts/custom-parts";
import {valueKind, readValue} from "../../features/schematic/schematic-modify";
import {commonNumbers} from "../../parts/datasheets";
import {MAX_PIN_NAME_LENGTH} from "../../parts/pin-names";
import {COMMON_VALUES, numberExample, VALUE_EXAMPLES} from "../../features/standard-components/standard-component-actions";
import {
  boardPartOf, deleteSchematicItems, placeSymbolOnBoard, refFreeFor, showSymbolOnBoard, stopEditingSymbol, updateSymbol,
} from "../../features/schematic/schematic-actions";
import {planName, planPinNames, withPlanPinNames} from "../../features/schematic/schematic-parts";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {activeLayoutName, mountedPart} from "../../features/layouts";
import {cx} from "../lib/class-names";

// A symbol's properties (double-click it, or Edit on its bar): its ref, its value (an LED's
// colour), a transistor's kind and pinout, its pins' names, a header's size while it isn't on the
// board yet. They're the part's: the part on the board, once it's placed, takes them too, in the
// same undoable step. Opened while SchematicState.editing names a symbol.

// The pinouts transistors come in, pin 1 first: a TO-92 BJT's and a MOSFET's.
const BJT_PINOUTS = ["EBC", "CBE", "ECB", "BCE"];
const MOSFET_PINOUTS = ["GDS", "SGD", "DGS"];
const MAX_BLOCK_SIDE = 40;

type Transistor = "bjt" | "mosfet";

// A three-pin part that's a transistor, and which kind: a TO-92 or TO-220 transistor, or a part
// whose pins are named so.
function transistorKind(part: RequiredPart): Transistor | undefined {
  if (part.kind !== "advanced-component") return undefined;
  const def = plannedCatalogDefinitionFor(part);
  if (!def) return undefined;
  if (def.id === "transistor") return "bjt";
  if (def.id === "mosfet") return "mosfet";
  return undefined;
}

export function SymbolDialogHost() {
  const id = useEditor(() => SchematicState.editing);
  const symbol = useEditor(() => SchematicState.current?.symbols.find(item => item.id === SchematicState.editing));
  if (!id || !symbol) return null;
  return <SymbolDialog key={id} symbol={symbol}/>;
}

function SymbolDialog({symbol}: {symbol: SchematicSymbol}) {
  const part = symbol.part;
  const onBoard = useEditor(() => !!boardPartOf(symbol.id));
  const build = useEditor(activeLayoutName);
  const transistor = transistorKind(part);
  const kind = valueKind(part);
  const numbers = part.kind === "ic" ? [] : commonNumbers(part.definitionId);
  const common = kind.unit ? COMMON_VALUES[kind.unit] : numbers;
  const def = part.kind === "advanced-component" ? plannedCatalogDefinitionFor(part) : undefined;
  const mounted = useEditor(() => !!mountedPart(symbol.id));
  const sizable = !!def?.gridSizable && !mounted;

  const [ref, setRef] = useState(symbol.ref);
  const [value, setValue] = useState(part.kind === "ic" ? "" : part.value ?? "");
  const [color, setColor] = useState(part.kind === "standard-component" ? part.color : undefined);
  const [variant, setVariant] = useState<SymbolVariant | undefined>(symbol.variant);
  const [rows, setRows] = useState(part.kind === "advanced-component" ? part.rows ?? 1 : 1);
  const [cols, setCols] = useState(part.kind === "advanced-component" ? part.cols ?? 1 : 1);
  const [names, setNames] = useState<string[]>(() => planPinNames(part) ?? []);
  const [error, setError] = useState("");
  const refInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => refInput.current?.select());
    return () => clearTimeout(timer);
  }, []);

  // A header's size changed: as many names as it has pins, the ones there kept.
  const resize = (nextRows: number, nextCols: number) => {
    setRows(nextRows);
    setCols(nextCols);
    if (part.kind !== "advanced-component") return;
    const count = planPinNames({...part, rows: nextRows, cols: nextCols})?.length ?? 0;
    setNames(current => Array.from({length: count}, (_, i) => current[i] ?? ""));
  };

  const isLed = part.kind === "standard-component" && !!getComponentDefinition(part.definitionId)?.led;

  // The part as the dialog has it, or a reason it can't be saved.
  const edited = (): RequiredPart | string => {
    const result = readValue(part, value);
    if ("error" in result) return result.error;
    const nextValue = result.value;
    if (part.kind === "ic") return part;
    if (part.kind === "standard-component") {
      const {value: oldValue, color: oldColor, ...rest} = part;
      void oldValue;
      void oldColor;
      return {...rest, ...(nextValue ? {value: nextValue} : {}), ...(isLed && color ? {color} : {})};
    }
    const {value: oldValue, ...rest} = part;
    void oldValue;
    const sized = sizable ? {...rest, rows, cols} : rest;
    return withPlanPinNames({...sized, ...(nextValue ? {value: nextValue} : {})}, names);
  };

  const save = () => {
    const nextRef = ref.trim();
    if (!isValidRef(nextRef)) {
      setError("A ref is a letter, then letters, digits, - or _ (up to 16): R1, U2, LED_1.");
      refInput.current?.focus();
      return;
    }
    if (!refFreeFor(symbol.id, nextRef)) {
      setError(`${nextRef} is taken by another part.`);
      refInput.current?.focus();
      return;
    }
    const next = edited();
    if (typeof next === "string") {
      setError(next);
      return;
    }
    const saved = updateSymbol(symbol.id, {
      ...(nextRef !== symbol.ref ? {ref: nextRef} : {}),
      ...(JSON.stringify(next) !== JSON.stringify(part) ? {part: next} : {}),
      ...(variant !== symbol.variant ? {variant: variant ?? null} : {}),
    });
    if (saved) stopEditingSymbol();
    else setError("Couldn’t keep all connections. Check the pin count or make more space around the part.");
  };

  const pinout = transistor ? names.map(name => name.trim().toUpperCase()).join("") : "";
  const pinouts = transistor === "bjt" ? BJT_PINOUTS : transistor === "mosfet" ? MOSFET_PINOUTS : [];
  const goTo = (go: () => void) => {
    stopEditingSymbol();
    go();
  };

  return (
    <Modal title={`${symbol.ref} ${planName(part)}`} className="symbol-card" onClose={stopEditingSymbol} onSubmit={save}>
      <div className="modal-body">
        <div className="symbol-fields">
          <label className="symbol-field">
            <span className="form-label">Ref</span>
            <input ref={refInput} type="text" className="ask-input" maxLength={16} autoComplete="off" spellCheck={false}
              value={ref} onChange={e => setRef(e.target.value)}/>
          </label>
          {kind.has && (
            <label className="symbol-field">
              <span className="form-label">Value</span>
              <input type="text" className="ask-input" autoComplete="off" spellCheck={false} value={value}
                placeholder={kind.unit ? VALUE_EXAMPLES[kind.unit] : numbers.length ? numberExample(numbers) : "e.g. 5V, 1N4148"} onChange={e => setValue(e.target.value)}/>
            </label>
          )}
        </div>
        {kind.has && common.length > 0 && (
          <div className="ask-chips" role="group" aria-label={kind.unit ? "Common values" : "Common part numbers"}>
            {common.map(option => (
              <button key={option} type="button" className={cx("ask-chip", value === option && "is-on")} onClick={() => setValue(option)}>{option}</button>
            ))}
          </div>
        )}
        {isLed && (
          <div className="symbol-field">
            <span className="form-label">Colour</span>
            <div className="ask-chips" role="radiogroup" aria-label="LED colour">
              {LED_COLORS.map(option => (
                <button key={option.id} type="button" role="radio" aria-checked={color === option.id}
                  className={cx("ask-chip symbol-led", color === option.id && "is-on")} onClick={() => setColor(option.id)}>
                  <span className="symbol-led-dot" style={"paint" in option ? {background: option.paint} : undefined}/>{option.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {transistor && (
          <div className="symbol-field">
            <span className="form-label">Type</span>
            <SegmentedControl<SymbolVariant>
              options={transistor === "bjt"
                ? [{value: "npn", label: "NPN"}, {value: "pnp", label: "PNP"}]
                : [{value: "nmos", label: "N-channel"}, {value: "pmos", label: "P-channel"}]}
              value={variant ?? (transistor === "bjt" ? "npn" : "nmos")}
              onChange={next => setVariant(next === "npn" || next === "nmos" ? undefined : next)}/>
          </div>
        )}
        {transistor && (
          <div className="symbol-field">
            <span className="form-label">Pinout, pin 1 first</span>
            <div className="ask-chips" role="radiogroup" aria-label="Pinout">
              {pinouts.map(option => (
                <button key={option} type="button" role="radio" aria-checked={pinout === option}
                  className={cx("ask-chip", pinout === option && "is-on")} onClick={() => setNames(option.split(""))}>
                  {option.split("").join(" ")}
                </button>
              ))}
            </div>
            <span className="share-note">Check the part&apos;s datasheet: the same transistor can come in different pinouts.</span>
          </div>
        )}
        {sizable && (
          <div className="symbol-field">
            <span className="form-label">Pins</span>
            <div className="symbol-size">
              <label><span>Rows</span>
                <input type="number" min={1} max={MAX_BLOCK_SIDE} value={rows}
                  onChange={e => resize(Math.min(MAX_BLOCK_SIDE, Math.max(1, parseInt(e.target.value) || 1)), cols)}/>
              </label>
              <span aria-hidden="true">×</span>
              <label><span>Columns</span>
                <input type="number" min={1} max={MAX_BLOCK_SIDE} value={cols}
                  onChange={e => resize(rows, Math.min(MAX_BLOCK_SIDE, Math.max(1, parseInt(e.target.value) || 1)))}/>
              </label>
            </div>
          </div>
        )}
        {part.kind === "advanced-component" && names.length > 0 && !transistor && (
          <div className="symbol-field">
            <span className="form-label">Pin names</span>
            <div className="custom-part-pins">
              {names.map((name, i) => (
                <label key={i}>
                  <span className="pin-num">{i + 1}</span>
                  <input type="text" maxLength={MAX_PIN_NAME_LENGTH} placeholder={`Pin ${i + 1}`} value={name}
                    onChange={e => setNames(current => current.map((item, index) => index === i ? e.target.value : item))}/>
                </label>
              ))}
            </div>
          </div>
        )}
        <p className="share-note">
          {onBoard
            ? `${symbol.ref} is on the ${build}: what you change here changes it there too.`
            : `${symbol.ref} isn't on the ${build} yet: it waits in the Nets panel's To place.`}
        </p>
        <p className="ask-error" aria-live="polite">{error}</p>
      </div>
      <div className="modal-footer symbol-footer">
        <button type="button" className="btn is-danger symbol-delete" onClick={() => {
          stopEditingSymbol();
          deleteSchematicItems([{kind: "symbol", id: symbol.id}]);
        }}>Delete</button>
        {onBoard
          ? <button type="button" className="btn" onClick={() => goTo(() => showSymbolOnBoard(symbol.id))}>Show on {build === "breadboard" ? "breadboard" : "board"}</button>
          : <button type="button" className="btn" onClick={() => goTo(() => placeSymbolOnBoard(symbol.id))}>Place on {build === "breadboard" ? "breadboard" : "board"}</button>}
        <button type="button" className="btn" onClick={stopEditingSymbol}>Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </Modal>
  );
}
