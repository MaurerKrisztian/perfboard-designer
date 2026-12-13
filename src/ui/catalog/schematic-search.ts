import {getComponentDefinition, LED_COLORS} from "../../parts/component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {armSymbol} from "../../features/schematic/schematic-tools";
import {CatalogSearchResult, searchCatalog} from "./catalog-search";
import type {CatalogItem} from "./catalog-items";

// Recognize value-first and part-first queries. An IC number on its own still searches the catalogue.
export function searchSchematicParts(query: string, items: CatalogItem[]): CatalogSearchResult[] {
  const plain = searchCatalog(query, items);
  const words = query.trim().split(/\s+/);
  const color = LED_COLORS.find(c => words.some(word => word.toLowerCase() === c.id));
  const value = words.find(word => /^\d/.test(word));
  if (!color && !value) return plain;
  const type = words.filter(word => word !== value && word.toLowerCase() !== color?.id).join(" ");
  const id = color && /^led$/i.test(type) ? "led"
    : /^(resistor|resistance|r)$/i.test(type) || (!type && /(?:[kMΩ]|ohms?)$/i.test(value ?? "")) ? "resistor"
    : /^(cap|capacitor|ceramic capacitor|c)$/i.test(type) || (!type && /(?:[pnuµμ]f?|f)$/i.test(value ?? "")) ? "ceramic-capacitor"
    : undefined;
  if (!id) return plain;
  const entry = items.find(item => item.key === "standard:" + id);
  const def = getComponentDefinition(id);
  if (!entry || !def) return plain;
  const parsed = value && def.unit ? parseComponentValue(value, def.unit) : undefined;
  const formatted = parsed !== undefined && def.unit ? formatComponentValue(parsed, def.unit) : undefined;
  if (!formatted && !def.led) return plain;
  const plan = () => ({kind: "standard-component" as const, definitionId: id,
    ...(formatted ? {value: formatted} : {}), ...(color && def.led ? {color: color.id} : {})});
  const item: CatalogItem = {...entry, plan, name: `${entry.name} · ${formatted ?? color?.label}`,
    activate: () => void armSymbol(plan(), undefined, entry.key)};
  return [{type: "item", item, score: 110}, ...plain.filter(r => r.type !== "item" || r.item.key !== entry.key)];
}
