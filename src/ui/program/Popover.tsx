import {type ReactNode, useRef, useState} from "react";
import {useClickOutside} from "../hooks/use-click-outside";
import {cx} from "../lib/class-names";

// A button that opens a box under it. A click elsewhere or Escape closes it, and so does `close`, which
// what's in it is given.
interface PopoverProps {
  label: ReactNode;
  title?: string;
  className?: string;
  boxClassName?: string;
  children: (close: () => void) => ReactNode;
}

export function Popover({label, title, className, boxClassName, children}: PopoverProps) {
  const [open, setOpen] = useState(false);
  const all = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useClickOutside([all], () => setOpen(false), open);
  const close = () => setOpen(false);
  return (
    <div className="program-popover" ref={all} onKeyDown={e => {
      if (e.key !== "Escape" || !open) return;
      e.stopPropagation();
      close();
      button.current?.focus();
    }}>
      <button type="button" ref={button} className={cx(className)} title={title} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>
      {open && <div className={cx("program-popover-box", boxClassName)}>{children(close)}</div>}
    </div>
  );
}
