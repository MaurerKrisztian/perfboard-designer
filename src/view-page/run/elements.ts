import {icon, type IconName} from "../view-icons";

// Making the running circuit's panel, in plain elements: everything a link brings goes in as text.

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text?: string): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  if (className) made.className = className;
  if (text !== undefined) made.textContent = text;
  return made;
}

export function button(className: string, title: string, onClick: () => void, content: {icon?: IconName; text?: string}): HTMLButtonElement {
  const made = element("button", className);
  made.type = "button";
  made.title = title;
  if (content.icon) made.append(icon(content.icon));
  if (content.text) made.append(content.text);
  else made.setAttribute("aria-label", title);
  made.addEventListener("click", onClick);
  return made;
}

/** Changes what an element says, when it's something else. */
export function say(node: HTMLElement, text: string) {
  if (node.textContent !== text) node.textContent = text;
}
