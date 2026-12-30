import {Component, type CSSProperties, type KeyboardEvent, lazy, type PointerEvent, type ReactNode, Suspense, useEffect, useLayoutEffect, useRef, useState} from "react";
import {microcontrollers} from "../../features/programs";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {useStore} from "../lib/store";
import {closeProgram, keepPanelSizes, NARROWEST, programStore, setPanelWidth} from "./program-store";
import "./program-dock.css";

// Where the program editor shows: a panel between the board and the right panel, as wide as it's dragged
// to, and on a phone the whole screen. The editor itself (ProgramPanel.tsx, with the code editor and the
// compiler's worker) is loaded when it's first opened. Nothing typed in it reaches the board's shortcuts.

// Another each time, as one that failed to load never tries again.
const load = () => ({Panel: lazy(() => import("./ProgramPanel"))});

// How long it waits before it closes for want of a microcontroller: opening another project empties the
// board for a moment.
const GONE = 400;

export function ProgramDock() {
  const open = useStore(programStore, ({open}) => open);
  const width = useStore(programStore, ({width}) => width);
  const some = useEditor(() => open && microcontrollers().length > 0);
  const phone = usePhoneLayout();
  const panel = useRef<HTMLElement>(null);
  useKeyboardRoom(panel, open && phone);
  useStillPage(open && phone);

  useEffect(() => {
    if (!open || some) return;
    const timer = setTimeout(closeProgram, GONE);
    return () => clearTimeout(timer);
  }, [open, some]);

  if (!open) return null;
  return (
    <aside id="programPanel" ref={panel} aria-label="Program" style={{"--program-width": `${width}px`} as CSSProperties} onKeyDown={e => e.stopPropagation()}>
      {!phone && <WidthHandle panel={panel} width={width}/>}
      <PanelLoader/>
    </aside>
  );
}

let loaded = load();

function PanelLoader() {
  const [{Panel}, setLoaded] = useState(loaded);
  const again = () => {
    loaded = load();
    setLoaded(loaded);
  };
  return <PanelBoundary again={again}><Suspense fallback={<Waiting/>}><Panel/></Suspense></PanelBoundary>;
}

function Waiting() {
  return (
    <div className="program-waiting">
      <p role="status">Opening the program editor…</p>
      <CloseButton/>
    </div>
  );
}

export function CloseButton() {
  return <button type="button" className="btn-quiet program-close" title="Close" aria-label="Close the program editor" onClick={closeProgram}><Icon name="x"/></button>;
}

// A part of it that couldn't be loaded, or broke, takes nothing else of the editor with it.
class PanelBoundary extends Component<{again: () => void; children: ReactNode}> {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="program-waiting" role="alert">
        <p>The program editor couldn’t be loaded. Your sketch is still in the project.</p>
        <button type="button" onClick={() => {
          this.props.again();
          this.setState({failed: false});
        }}>Try again</button>
        <CloseButton/>
      </div>
    );
  }
}

// --- Its width ---

// What's left of the window for the board beside it.
const LEFT_OF_WINDOW = 420;
const STEP = 40;
const widest = () => Math.max(NARROWEST, window.innerWidth - LEFT_OF_WINDOW);

/** Its left edge, dragged or moved with the arrow keys. */
function WidthHandle({panel, width}: {panel: {current: HTMLElement | null}; width: number}) {
  const drag = useRef<{x: number; width: number} | undefined>(undefined);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !panel.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {x: e.clientX, width: panel.current.offsetWidth};
  };
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const {x, width} = drag.current ?? {x: 0, width: 0};
    return Math.min(widest(), Math.max(NARROWEST, width + x - e.clientX));
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    // On the page at once; kept once it's let go.
    if (drag.current) panel.current?.style.setProperty("--program-width", `${at(e)}px`);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setPanelWidth(at(e));
    keepPanelSizes();
    drag.current = undefined;
  };
  const key = (e: KeyboardEvent) => {
    const steps = {ArrowLeft: 1, ArrowRight: -1}[e.key];
    if (!steps) return;
    e.preventDefault();
    setPanelWidth(Math.min(widest(), width + steps * STEP));
    keepPanelSizes();
  };
  return (
    <div className="program-edge" role="separator" aria-orientation="vertical" aria-label="Width of the program editor" aria-valuenow={width} aria-valuemin={NARROWEST} tabIndex={0}
      title="Drag to make it wider or narrower" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}/>
  );
}

// --- On a phone ---

/** Keeps an iPhone from zooming in on the code when it's touched, as it does on any text smaller than its
 *  own. It zooms with two fingers all the same there; other phones don't zoom by themselves, and would
 *  stop doing so when asked. */
function useStillPage(on: boolean) {
  useLayoutEffect(() => {
    const page = document.querySelector<HTMLMetaElement>("meta[name=viewport]");
    if (!on || !page || !/iP(?:hone|od|ad)/.test(navigator.userAgent)) return;
    const {content} = page;
    page.content = `${content}, maximum-scale=1`;
    return () => {
      page.content = content;
    };
  }, [on]);
}

/** Keeps it above the phone's keyboard, which covers the page rather than shrinking it. */
function useKeyboardRoom(panel: {current: HTMLElement | null}, on: boolean) {
  useLayoutEffect(() => {
    const seen = window.visualViewport;
    if (!on || !seen) return;
    const fit = () => {
      panel.current?.style.setProperty("--program-top", `${seen.offsetTop}px`);
      panel.current?.style.setProperty("--program-height", `${seen.height}px`);
    };
    fit();
    seen.addEventListener("resize", fit);
    seen.addEventListener("scroll", fit);
    return () => {
      seen.removeEventListener("resize", fit);
      seen.removeEventListener("scroll", fit);
    };
  }, [on, panel]);
}
