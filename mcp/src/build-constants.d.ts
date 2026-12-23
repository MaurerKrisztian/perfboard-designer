// Filled in by build.mjs at bundle time.

// docs/share-links.md
declare const SHARE_LINKS_DOC: string;
// src/project-file/project-file.ts, whose types and comments document the project file format.
declare const PROJECT_FILE_SOURCE: string;
// This package's version, from package.json.
declare const SERVER_VERSION: string;
// Example projects from ../examples, by id: their JSON text.
declare const EXAMPLE_PROJECTS: Record<string, string>;
// The part icons from ../assets/icons/components, by file name: their SVG text.
declare const COMPONENT_ICONS: Record<string, string>;
// The fonts in fonts/ that PNG pictures draw text with: each TTF file, base64.
declare const PNG_FONTS: string[];
// board-view/view.html with board-view/view.ts bundled into it: show_board's page.
declare const BOARD_VIEW_HTML: string;
// The builds site's own files (build-posts/site/), by name: a fingerprint of each, and its text, or base64 for one that
// isn't text.
declare const SITE_ASSETS: Record<string, {hash: string; type: string; text?: string; base64?: string}>;
