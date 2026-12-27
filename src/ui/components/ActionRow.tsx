import {ReactNode, useCallback, useEffect, useRef, useState} from "react";
import {Icon} from "./Icon";

// A selection bar's actions. On a phone they're one row that scrolls sideways when they don't fit,
// and an arrow at its end says there's more: a tap goes on, and back to the start from the end.
// Wider screens show them all, as part of the bar (`.selection-bar-actions`).
export function ActionRow({children}: {children: ReactNode}) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<"on" | "back">();

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const hidden = el.scrollWidth - el.clientWidth;
    setMore(hidden <= 1 ? undefined : el.scrollLeft < hidden - 4 ? "on" : "back");
  }, []);

  useEffect(measure);
  useEffect(() => {
    const el = row.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const scroll = () => {
    const el = row.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({left: more === "on" ? el.scrollLeft + el.clientWidth * 0.75 : 0, behavior: smooth ? "smooth" : "auto"});
  };

  return (
    <div className="selection-bar-actions" data-more={more}>
      <div className="selection-bar-row" ref={row} onScroll={measure}>{children}</div>
      <button type="button" className="selection-bar-more" title="More actions" onClick={scroll}
        aria-label={more === "back" ? "Back to the first actions" : "More actions"}>
        <Icon name={more === "back" ? "chevron-left" : "chevron-right"}/>
      </button>
    </div>
  );
}
