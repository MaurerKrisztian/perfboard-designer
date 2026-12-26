import {datasheetAddress, datasheetLabel, datasheetTitle} from "../../parts/datasheets";
import {Icon} from "../components/Icon";
import type {CatalogItem} from "./catalog-items";

// A part's datasheet, from its row in the parts list: a PDF, in a tab of its own.
export function DatasheetLink({item: {name, datasheet}}: {item: CatalogItem}) {
  if (!datasheet) return null;
  const title = datasheetTitle(datasheet);
  return (
    <a className="catalog-datasheet" href={datasheetAddress(datasheet)} target="_blank" rel="noopener noreferrer"
      title={title} aria-label={`${name}: ${title}`}>
      <Icon name="datasheet"/>
      {(datasheet.example || datasheet.drawing) && <span>{datasheetLabel(datasheet)}</span>}
    </a>
  );
}
