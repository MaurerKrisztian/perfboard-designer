// The one place the editor reaches into mcp/: the assistant runs the MCP server's tools on a copy of
// the project, in a browser worker. Only a build with the assistant loads this (vite.config.ts leaves
// the chat out of every other one), so the editor itself runs and builds without mcp/.
// eslint-disable-next-line no-restricted-imports
export {default} from "../../../mcp/src/editor-worker?worker";
