// The shared board's page's icons: line drawings in the text's colour, drawn as the editor's are
// (src/ui/components/Icon.tsx, which this page can't import). Fixed strings, never anything from a
// link, so they're safe to parse.

const ICONS = {
  "pencil": `<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M14.5 5.5l3 3"/>`,
  "pdf": `<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15l3 3 3-3"/>`,
  "cube": `<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>`,
  "expand": `<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>`,
  "zoom-in": `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>`,
  "zoom-out": `<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>`,
  "fit": `<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><rect x="8" y="8" width="8" height="8" rx="1"/>`,
  "x": `<path d="M18 6 6 18M6 6l12 12"/>`,
  "board": `<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="12" cy="16" r="1"/><circle cx="16" cy="16" r="1"/>`,
  "chip": `<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>`,
  "nets": `<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>`,
  "wire": `<circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="M6.8 17.2 17.2 6.8"/>`,
  "solder": `<path d="M3 20h18"/><path d="M7 20v-3a5 5 0 0 1 10 0v3"/><path d="M12 12V3M9 6l3-3 3 3"/>`,
  "ruler": `<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>`,
  "note": `<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5z"/><path d="M15 3v6h6M7 13h6M7 17h9"/>`,
  "ground": `<path d="M12 3v9M5 12h14M8 16h8M10.5 20h3"/>`,
  "bolt": `<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>`,
  // A soldering iron, its tip dripping: the build guide.
  "iron": `<path d="M4 20l5-5" stroke-width="4"/><path d="M9 15l6.5-6.5L20 4"/><path d="m13.8 6.8 3.4 3.4"/><path d="M20.5 8.5v2.5"/>`,
  "check": `<path d="M4 12.5l5 5L20 6.5"/>`,
  // An open book: a part's datasheet.
  "datasheet": `<path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z"/><path d="M12 6.5v14"/>`,
  "cut": `<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>`,
  "solder-path": `<path d="M5 5v14h14" stroke-width="4" opacity=".5"/><circle cx="5" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/>`,
  "chevron-left": `<path d="m15 18-6-6 6-6"/>`,
  "chevron-right": `<path d="m9 18 6-6-6-6"/>`,
  "undo": `<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
  "play": `<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>`,
  "pause": `<path d="M8.5 5v14M15.5 5v14" stroke-width="3.4"/>`,
  "restart": `<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.4"/><path d="M3.5 3.5v5h5"/>`,
  // A trace on a scope, and its probe.
  "wave": `<path d="M2 12c2-8 5-8 7 0s5 8 7 0c1-4 2.5-6 4-6"/>`,
  "probe": `<path d="m3 21 4.5-4.5"/><path d="m7 13.5 3.5 3.5 8.8-8.8a2.5 2.5 0 0 0-3.5-3.5z"/><path d="m13 7.5 3.5 3.5"/>`,
  "code": `<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>`,
  "copy": `<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>`,
  "download": `<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/>`,
  "to-bottom": `<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16" stroke-width="3.5" opacity=".5"/>`,
  "sparkle": `<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>`,
} as const;

export type IconName = keyof typeof ICONS;

export function icon(name: IconName, className = "view-icon"): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = ICONS[name];
  return svg;
}
