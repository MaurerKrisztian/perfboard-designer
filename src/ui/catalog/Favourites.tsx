import type {CatalogItem} from "./catalog-items";
import {notifyCatalogChanged} from "../../features/catalog/catalog-events";
import {readStored, writeStored} from "../lib/local-storage";

const KEY = "catalog_favourites";
const stored = readStored<unknown>(KEY, []);
export const favouriteKeys = new Set<string>(Array.isArray(stored) ? stored.filter(key => typeof key === "string") : []);

export function FavouriteButton({item}: {item: CatalogItem}) {
  const saved = favouriteKeys.has(item.key);
  const title = saved ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`;
  return (
    <button type="button" className="catalog-star" aria-label={title} aria-pressed={saved} title={title}
      onClick={() => {
        if (saved) favouriteKeys.delete(item.key);
        else favouriteKeys.add(item.key);
        writeStored(KEY, Array.from(favouriteKeys));
        notifyCatalogChanged();
      }}>{saved ? "★" : "☆"}</button>
  );
}
