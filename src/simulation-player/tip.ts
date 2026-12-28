// What's said of a thing on the picture, kept beside the pointer that's on it.

export interface PointerPlace {
  clientX: number;
  clientY: number;
  // A finger: what's said stands clear above it.
  touch: boolean;
}

/** Puts it on the side of the pointer with room, inside the box it's placed in. */
export function placeBeside(tip: HTMLElement, {clientX, clientY, touch}: PointerPlace) {
  const box = (tip.offsetParent ?? document.body).getBoundingClientRect();
  const {offsetWidth: width, offsetHeight: height} = tip;
  const x = clientX - box.left, y = clientY - box.top;
  const off = touch ? 34 : 16;
  const left = x + off + width > box.width ? x - off - width : x + off;
  const top = touch || y + off + height > box.height ? y - off - height : y + off;
  tip.style.transform = `translate(${Math.round(Math.max(4, left))}px, ${Math.round(Math.max(4, top))}px)`;
}
