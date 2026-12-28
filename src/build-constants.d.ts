// Filled in by vite.config.ts's `define` when the editor is built or run.

// Optional assistant API base URL. Empty to omit the assistant.
declare const __PERFBOARD_AI_URL__: string;
declare const __PERFBOARD_AI_TRIAL__: boolean;

// PERFBOARD_PROJECTS_URL from the environment, or "" for the public project storage.
declare const __PERFBOARD_PROJECTS_URL__: string;

// The OAuth client id for Sign in with Google: PERFBOARD_GOOGLE_CLIENT_ID from the environment, else
// the public one in a build and "" on the dev server; "" or "off" for an editor without accounts
// (docs/accounts.md).
declare const __PERFBOARD_GOOGLE_CLIENT_ID__: string;

// PERFBOARD_BUILDS_URL from the environment, or "" for the public builds site (docs/build-posts.md).
declare const __PERFBOARD_BUILDS_URL__: string;

// True on the dev server (`npm run start`), false in a build: dev-only code sits behind it, so a
// build leaves it out.
declare const __DEV_SERVER__: boolean;
