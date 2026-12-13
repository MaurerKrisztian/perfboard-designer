import {ReactNode, useEffect, useRef, useState} from "react";
import {SchematicState} from "../../state/SchematicState";
import type {SchematicLabelKind} from "../../project-file/schematic/schematic-file";
import {armLabel, armNetLabel, armPowerPort, pickSchematicTool} from "../../features/schematic/schematic-tools";
import {Icon, IconName} from "../components/Icon";
import {useClickOutside} from "../hooks/use-click-outside";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {armedPick, SCHEMATIC_PICKS} from "./schematic-tool-picks";

const SUPPLIES = ["GND", "+5V", "+3.3V", "VCC", "+9V", "+12V"];

const netNames = () => {
  const seen = new Map<string, string>();
  for (const label of SchematicState.current?.labels ?? []) {
    if (label.kind === "net" && !seen.has(label.name.toUpperCase())) seen.set(label.name.toUpperCase(), label.name);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
};

function labelButton(kind: SchematicLabelKind, name: string, on: boolean) {
  return {
    "aria-pressed": on,
    onClick: () => on ? pickSchematicTool("select") : void armLabel(kind, name),
  };
}

// Read the list only while a menu that shows it is open.
function NetLabels({armedName}: {armedName: string}) {
  const names = useEditor(netNames, shallowEqual);
  return (
    <>
      <button title={SCHEMATIC_PICKS.net.title} onClick={() => void armNetLabel()}>
        <Icon name="net-label"/>New net label…
      </button>
      {names.map(name => (
        <button key={name} {...labelButton("net", name, name === armedName)} title={`Place another ${name} label on the same net`}>
          <Icon name="net-label"/>{name}
        </button>
      ))}
    </>
  );
}

// The same actions appear on the bar or in a dropdown, depending on the pane's width.
export function SymbolPalette() {
  const palette = useRef<HTMLDivElement>(null);
  const [inlineCount, setInlineCount] = useState(0);
  const active = useEditor(armedPick);
  const armedName = useEditor(() => SchematicState.tool.kind === "label" ? SchematicState.tool.name : "");

  // Only measure the space left by the status and view controls. Split view and the sidebars
  // can change it without a window resize. Each supply has just one button, wherever it fits.
  useEffect(() => {
    const element = palette.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const room = entry.contentRect.width / parseFloat(getComputedStyle(document.documentElement).fontSize);
      setInlineCount(room >= 27 ? 4 : room >= 16 ? 2 : 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const supplies = SUPPLIES.map((name, index) => {
    const ground = name === "GND";
    const kind = ground ? "ground" : "power";
    return (
      <button key={name} className={cx(index < inlineCount && "bar-btn", !ground && "palette-power")}
        {...labelButton(kind, name, active === kind && armedName === name)}
        title={ground ? SCHEMATIC_PICKS.ground.title : `Every ${name} port is joined to this supply`}>
        <Icon name={ground ? "ground" : "power-port"}/>{name}
      </button>
    );
  });
  const other = (
    <button title="Choose another supply name (P)" onClick={() => void armPowerPort()}>
      <Icon name="power-port"/>Other…
    </button>
  );
  const nets = <NetLabels armedName={active === "net" ? armedName : ""}/>;
  const marks = (["no-connect", "text"] as const).map(pick => {
    const {icon, title} = SCHEMATIC_PICKS[pick];
    const name = pick === "text" ? "Text" : "Unused pin";
    return (
      <button key={pick} className={inlineCount ? "bar-btn" : undefined} title={title} aria-label={name}
        aria-pressed={active === pick} onClick={() => pickSchematicTool(pick)}>
        <Icon name={icon}/>{!inlineCount && name}
      </button>
    );
  });

  const direct = SUPPLIES.slice(0, inlineCount).includes(armedName);
  return (
    <div ref={palette} className="bar-group symbol-palette" role="group" aria-label="Power and labels">
      {inlineCount ? (
        <>
          {supplies.slice(0, inlineCount)}
          <PaletteMenu icon="power-port" label="Power" active={active === "power" && !direct}>
            {supplies.slice(inlineCount)}
            {other}
          </PaletteMenu>
          <PaletteMenu icon="net-label" label="Net label" active={active === "net"}>
            {nets}
          </PaletteMenu>
          {marks}
        </>
      ) : (
        <PaletteMenu icon="power-port" label="Power and labels" compact
          active={!!armedName || active === "text" || active === "no-connect"}>
          <div className="palette-supplies">{supplies}</div>
          {other}
          <div className="menu-divider"/>
          {marks}
          <div className="menu-divider"/>
          {nets}
        </PaletteMenu>
      )}
    </div>
  );
}

interface PaletteMenuProps {
  icon: IconName;
  label: string;
  active: boolean;
  compact?: boolean;
  children: ReactNode;
}

function PaletteMenu({icon, label, active, compact, children}: PaletteMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useClickOutside([root], () => setOpen(false), open);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className={cx("menu", compact && "palette-compact")} ref={root}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        // The editor also uses Enter, Escape and the arrow keys to edit the drawing.
        if (!open && event.key !== "Enter") return;
        event.stopPropagation();
        if (event.key === "Escape") close();
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".menu-panel button"));
          const index = items.indexOf(event.target as HTMLButtonElement);
          const next = event.key === "ArrowDown" ? index + 1 : (index <= 0 ? items.length : index) - 1;
          items[next % items.length].focus();
        }
      }}>
      <button ref={trigger} className={cx("bar-btn", active && "is-on")} aria-expanded={open} aria-label={label}
        title={label} onClick={() => setOpen(!open)}>
        <Icon name={icon}/><span>{label}</span><Icon name="chevron-down" className="icon palette-chevron"/>
      </button>
      {open && (
        <div className="menu-panel" role="group" aria-label={label} onClick={event => {
          if ((event.target as Element).closest("button")) close();
        }}>
          {children}
        </div>
      )}
    </div>
  );
}
