import {mountedPart} from "../../features/layouts";
import {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {getRecentKeys, recordRecentKey} from "../../features/catalog/recent-components";
import {armSymbol, selectItems, setSchematicTool} from "../../features/schematic/schematic-tools";
import {toggleSchematicHighlight} from "../../features/schematic/schematic-actions";
import {compatiblePart, replacePart} from "../../features/schematic/schematic-modify";
import {centreSchematicOn} from "../../features/schematic/schematic-view";
import {connectionsOf, netKey, netMarks} from "../../features/schematic/schematic-document";
import {planName} from "../../features/schematic/schematic-parts";
import {plannedPartValue} from "../../project-file/part-list";
import {SchematicState} from "../../state/SchematicState";
import {Modal} from "../components/Modal";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {catalogItems, CatalogItem} from "../catalog/catalog-items";
import {PartBrowser} from "../catalog/PartBrowser";
import {CatalogIcon} from "../catalog/CatalogIcon";
import {searchSchematicParts} from "../catalog/schematic-search";
import {FavouriteButton, favouriteKeys} from "../catalog/Favourites";
import {closeSchematicDialog as close} from "./schematic-ui";

interface Choice {
  key: string;
  name: string;
  item?: CatalogItem;
  pick(): void;
}

function drawingChoices(): Choice[] {
  const sheet = SchematicState.current;
  if (!sheet) return [];
  const parts = sheet.symbols.map(symbol => ({
    key: symbol.id, name: [symbol.ref, planName(symbol.part), plannedPartValue(symbol.part)].filter(Boolean).join(" · "),
    pick() {
      close();
      setSchematicTool({kind: "select"});
      SchematicState.highlight = undefined;
      selectItems([{kind: "symbol", id: symbol.id}]);
      centreSchematicOn(symbol.at);
    },
  }));
  const nets = connectionsOf(sheet).nets.flatMap(net => {
    const key = netKey(net);
    if (!key || !net.name && net.pins.length < 2) return [];
    return [{
      key, name: (net.name ?? "Net") + " · " + net.pins.map(p => p.ref + "." + p.pin).join(", "),
      pick() {
        close();
        setSchematicTool({kind: "select"});
        selectItems([]);
        SchematicState.highlight = undefined;
        toggleSchematicHighlight(key, netMarks(net), net.points[0]);
      },
    }];
  });
  return [...parts, ...nets];
}

export function SchematicPicker({find, replace, anchor}: {
  find: boolean; replace?: string; anchor?: {clientX: number; clientY: number};
}) {
  if (find || replace) return <FindOrReplace find={find} replace={replace}/>;
  return <AddPartDialog anchor={anchor}/>;
}

function AddPartDialog({anchor}: {anchor?: {clientX: number; clientY: number}}) {
  const results = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const card = results.current?.closest<HTMLElement>(".schematic-picker");
    if (!anchor || !card) return;
    // Keep the search field still as the results shrink near the bottom edge.
    const initialHeight = card.offsetHeight;
    const place = () => {
      if (window.innerWidth < 769) {
        card.style.removeProperty("position");
        return;
      }
      card.style.position = "fixed";
      card.style.left = Math.max(12, Math.min(anchor.clientX - 32, innerWidth - card.offsetWidth - 12)) + "px";
      card.style.top = Math.max(12, Math.min(anchor.clientY - 92, innerHeight - Math.max(initialHeight, card.offsetHeight) - 12)) + "px";
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(card);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [anchor]);
  return (
    <Modal title="Add a part" className="schematic-picker add-part-dialog" onClose={close}>
      <div ref={results} className="part-dialog-body">
        <PartBrowser schematic onPick={item => {
          if (item.plan) void armSymbol(item.plan(), undefined, item.key);
          close();
        }}/>
      </div>
    </Modal>
  );
}

function FindOrReplace({find, replace}: {find: boolean; replace?: string}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const results = useRef<HTMLDivElement>(null);
  const sheet = useEditor(() => SchematicState.current);
  const symbol = sheet?.symbols.find(s => s.id === replace);
  const allParts = useEditor(catalogItems);
  const catalog = useMemo(() => allParts.filter(item => item.plan && (!symbol || compatiblePart(symbol, item.plan()))), [symbol, allParts]);
  const q = query.trim().toLowerCase();
  const recent = getRecentKeys();
  const prioritized = Array.from(new Set([...favouriteKeys, ...recent]));
  const rank = (key: string) => prioritized.includes(key) ? prioritized.indexOf(key) : prioritized.length;
  const items = q ? searchSchematicParts(query, catalog).flatMap(r => r.type === "item" ? [r.item] : [])
    : [...catalog].sort((a, b) => rank(a.key) - rank(b.key));
  const exact = (row: Choice) => Number(row.name.split(" · ")[0].toLowerCase() === q);
  const options: Choice[] = find ? drawingChoices().filter(row => row.name.toLowerCase().includes(q)).sort((a, b) => exact(b) - exact(a))
    : items.map(item => ({
      key: item.key, item, name: item.name, pick() {
        if (!symbol || !item.plan) return;
        const reason = replacePart(symbol, item.plan());
        if (reason) return setError(reason);
        recordRecentKey(item.key);
        close();
      },
    }));
  const active = Math.max(0, Math.min(index, options.length - 1));
  useEffect(() => {
    results.current?.querySelector(".is-current")?.scrollIntoView({block: "nearest"});
  }, [active, query]);
  if (!find && !symbol) return null;
  const mounted = symbol && mountedPart(symbol.id);
  const fixed = mounted && mounted.kind !== "standard-component";
  return (
    <Modal title={find ? "Find on schematic" : "Replace " + symbol?.ref} className="schematic-picker" onClose={close}>
      <div className="modal-body">
        {symbol && <p className="share-note">{fixed ? "Remove this part from the board before changing its footprint."
          : "Keeps the reference and connects pins by number. Check polarity and pin names after replacing."}</p>}
        {!fixed && <input type="text" className="ask-input" aria-label="Search" value={query} autoFocus spellCheck={false}
          placeholder={find ? "Reference, value, net or pin" : "Try 10k resistor, 100nF, red LED or 555"}
          onChange={event => {setQuery(event.target.value); setIndex(0); setError("");}}
          onKeyDown={event => {
            if (event.key === "Enter") options[active]?.pick();
            else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setIndex((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % (options.length || 1));
            }
          }}/>}
        {error && <span role="alert">{error}</span>}
        {!fixed && <div className="schematic-results" ref={results}>
          {!options.length && <p className="nets-empty">{symbol ? "No compatible parts found." : "No results."}</p>}
          {options.map(({item, name, key, pick}, i) => (
            <div key={key} className={i === active ? "is-current" : undefined}>
              <button type="button" onClick={pick}>
                {item ? <CatalogIcon item={item}/> : <Icon name={key.startsWith("net:") ? "nets" : "chip"}/>}
                <span>{name}</span>
                {item && !q && recent.includes(item.key) && <small>Recent</small>}
              </button>
              {item && <FavouriteButton item={item}/>}
            </div>
          ))}
        </div>}
        {!fixed && <small className="share-note">↑ ↓ to choose · Enter to {find ? "locate" : "replace"} · Esc to cancel</small>}
      </div>
    </Modal>
  );
}
