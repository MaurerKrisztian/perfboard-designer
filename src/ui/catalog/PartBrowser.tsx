import {useEffect, useMemo, useRef, useState} from "react";
import {getRecentKeys} from "../../features/catalog/recent-components";
import {getCategoryPath, getChildCategories} from "../../parts/catalog-categories";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {CatalogIcon} from "./CatalogIcon";
import {CatalogItemActions} from "./CatalogItemRow";
import {CatalogItem, catalogItems} from "./catalog-items";
import {searchCatalog} from "./catalog-search";
import {FavouriteButton, favouriteKeys} from "./Favourites";
import {searchSchematicParts} from "./schematic-search";
import "./part-browser.css";

// Give a new user a mix of parts before the many sizes of each. Personal picks come first.
const COMMON = ["standard:resistor", "standard:led", "standard:ceramic-capacitor", "ic:ne555",
  "standard:diode", "advanced:push-button", "advanced:screw-terminal-2"];
const FILTERS = ["All", "Recent", "Favourites"] as const;
type Filter = typeof FILTERS[number];

function categories(item: CatalogItem) {
  return item.categoryId ? getCategoryPath(item.categoryId) : [];
}

function matchingParts(items: CatalogItem[], query: string, schematic: boolean) {
  if (!query) return items;
  const hits = (schematic ? searchSchematicParts : searchCatalog)(query, items);
  // Keep the search ranking and any value or colour the schematic search attached.
  // A category match also offers its parts, without duplicating direct matches.
  const parts = hits.flatMap(hit => hit.type === "item" ? [hit.item] : []);
  const seen = new Set(parts.map(item => item.key));
  const groups = new Set(hits.flatMap(hit => hit.type === "category" && hit.score >= 40 ? [hit.category.id] : []));
  return parts.concat(items.filter(item => !seen.has(item.key) && categories(item).some(c => groups.has(c.id))));
}

// The board's floating catalog and the schematic's Add dialog share search and browsing.
// Each side still decides how to place a part.
export function PartBrowser({schematic, onPick, onCustom}: {
  schematic: boolean; onPick: (item: CatalogItem) => void; onCustom?: () => void;
}) {
  const catalog = useEditor(catalogItems);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [category, setCategory] = useState("");
  const [index, setIndex] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const recent = getRecentKeys();
  // Starring a row should not move it under the pointer until the picker reopens.
  const [priority] = useState(() => new Set([...favouriteKeys, ...recent, ...COMMON]));
  const roots = useMemo(() => {
    const available = new Set(catalog.filter(item => !schematic || item.plan).map(item => categories(item)[0]?.id));
    return getChildCategories().filter(c => available.has(c.id));
  }, [catalog, schematic]);
  const pool = useMemo(() => {
    const items = catalog.filter(item => !item.isAction && (!schematic || item.plan));
    const byKey = new Map(items.map(item => [item.key, item]));
    const inOrder = (keys: Iterable<string>) => Array.from(keys).flatMap(key => byKey.get(key) ?? []);
    if (filter === "Recent") return inOrder(recent);
    if (filter === "Favourites") return inOrder(favouriteKeys);
    return [...inOrder(priority), ...items.filter(item => !priority.has(item.key))];
  }, [catalog, schematic, filter, recent, priority]);
  const matches = useMemo(() => {
    const subset = category ? pool.filter(item => categories(item)[0]?.id === category) : pool;
    return matchingParts(subset, query.trim(), schematic);
  }, [pool, category, query, schematic]);
  const active = Math.max(0, Math.min(index, matches.length - 1));

  useEffect(() => {
    list.current?.querySelector(".is-current")?.scrollIntoView({block: "nearest"});
  }, [active, query, filter, category]);

  const resetSelection = () => {
    setIndex(0);
    search.current?.focus();
  };
  const emptyList = !pool.length && filter !== "All";
  return (
    <div className="part-browser" onKeyDown={event => {
      // Keep Enter on a focused button from also acting on the drawing.
      if (event.key !== "Escape") event.stopPropagation();
    }}>
      <div className="part-search">
        <Icon name="search"/>
        <input ref={search} id={onCustom ? "catalogSearch" : undefined} type="search" autoFocus autoComplete="off" spellCheck={false}
          aria-label="Search parts" placeholder={schematic ? "Try 10k resistor, 100nF or red LED" : "Search parts, e.g. LED or NE555"}
          value={query} onChange={event => {setQuery(event.target.value); setIndex(0);}}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || !matches.length) return;
            if (event.key === "Enter") {
              event.preventDefault();
              onPick(matches[active]);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setIndex((active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
            }
          }}/>
      </div>
      <div className="part-filters">
        {FILTERS.map(label => <button key={label} type="button" aria-pressed={filter === label}
          onClick={() => {setFilter(label); resetSelection();}}>{label}</button>)}
        <select aria-label="Part category" value={category} onChange={event => {
          setCategory(event.target.value);
          resetSelection();
        }}>
          <option value="">All categories</option>
          {roots.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="part-matches" ref={list}>
        {!matches.length && <div className="part-empty">
          {emptyList ? (filter === "Recent" ? "Parts you place will appear here." : "Star a part to save it here.") : "No parts match this search."}
          <button type="button" onClick={() => {setQuery(""); setFilter("All"); setCategory(""); resetSelection();}}>Show all parts</button>
        </div>}
        {matches.map((item, i) => <div key={item.key} className={i === active ? "is-current" : undefined}>
          <button type="button" className="part-choice" onClick={() => onPick(item)} title={item.name}>
            <CatalogIcon item={item}/>
            <span>{item.name}<small>{categories(item).map(c => c.name).join(" › ")}</small></span>
          </button>
          {onCustom ? <CatalogItemActions item={item}/> : <FavouriteButton item={item}/>}
        </div>)}
      </div>
      <div className="part-browser-foot">
        {onCustom && <button type="button" onClick={onCustom}><Icon name="plus"/>Custom part</button>}
        <span role="status">{matches.length} {matches.length === 1 ? "part" : "parts"}
          {matches[active] && <span className="sr-only">, {matches[active].name} selected</span>}
        </span>
        <span className="part-keys">
          <kbd>↑</kbd><kbd>↓</kbd> Choose <kbd>Enter</kbd> Pick{!onCustom && <> <kbd>Esc</kbd> Close</>}
        </span>
      </div>
    </div>
  );
}
