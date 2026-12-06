import {ReactNode, useState} from "react";
import {Icon, IconName} from "../components/Icon";
import {cx} from "../lib/class-names";
import {readStored, writeStored} from "../lib/local-storage";

// A collapsible section of the left panel: a title row that folds its body away. It keeps its own
// state unless the parent controls it (`collapsed` and `onToggle`); with `remember` (and an `id`)
// it stays folded between visits, so a section rarely used can be put away for good.
interface SidebarSectionProps {
  id?: string;
  bodyId: string;
  icon: IconName;
  title: string;
  // Shown in the title row, before the chevron.
  extra?: ReactNode;
  bodyClassName?: string;
  collapsed?: boolean;
  onToggle?: () => void;
  remember?: boolean;
  children: ReactNode;
}

// The ids of the sections folded away, remembered.
const FOLDED_KEY = "sidebar_folded";

function foldedSections(): string[] {
  const stored = readStored<unknown>(FOLDED_KEY, []);
  return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
}

function rememberFolded(id: string, folded: boolean) {
  const others = foldedSections().filter(other => other !== id);
  writeStored(FOLDED_KEY, folded ? [...others, id] : others);
}

export function SidebarSection({id, bodyId, icon, title, extra, bodyClassName, collapsed, onToggle, remember, children}: SidebarSectionProps) {
  const kept = remember && id ? id : undefined;
  const [ownCollapsed, setOwnCollapsed] = useState(() => kept !== undefined && foldedSections().includes(kept));
  const isCollapsed = collapsed ?? ownCollapsed;
  const toggle = onToggle ?? (() => {
    const next = !ownCollapsed;
    setOwnCollapsed(next);
    if (kept) rememberFolded(kept, next);
  });
  return (
    <section className={cx("sidebar-section", isCollapsed && "is-collapsed")} id={id}>
      <button type="button" className="section-title" aria-expanded={!isCollapsed} aria-controls={bodyId} onClick={toggle}>
        <Icon name={icon} className="section-icon"/>
        <span>{title}</span>
        {extra}
        <span className="collapse-chevron" aria-hidden="true">▾</span>
      </button>
      <div className={cx("section-body", bodyClassName)} id={bodyId} hidden={isCollapsed}>
        {children}
      </div>
    </section>
  );
}
