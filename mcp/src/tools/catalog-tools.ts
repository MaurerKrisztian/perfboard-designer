import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {datasheetAddress, datasheetFor, type PartDatasheet, placedPartPlan, type ProjectFile, projectParts} from "../editor";
import {projectIdInput, projectInput, projectSource, readSource} from "../project-source";
import {closestParts, exampleEntry, findPart, noSuchPart, partsByCategory, placementNotes, searchParts, summarize} from "../parts";
import {failure, reply} from "../reply";

// The parts catalog: list_parts to choose, get_part for what placing one takes.

// The server only describes links. In particular, a project author's URL is not a verified
// manufacturer's PDF.
function documentation(sheet: PartDatasheet | undefined) {
  if (!sheet) return undefined;
  const url = datasheetAddress(sheet);
  if (sheet.own) return {type: "custom", url, host: new URL(url).host};
  if (sheet.drawing) return {type: "footprint", url, source: sheet.from, example: sheet.example};
  return {
    type: sheet.example ? "example" : "exact", url, manufacturer: sheet.from,
    page: sheet.page, example: sheet.example, number: sheet.number, about: sheet.about, pinout: sheet.pinout,
  };
}

// A ref identifies the actual copy, even when two custom parts share a name.
function partByRef(project: ProjectFile, ref: string) {
  const wanted = ref.trim().toUpperCase();
  const matches = (item: {ref: string}) => item.ref.toUpperCase() === wanted;
  for (const placed of projectParts(project).values()) {
    if (matches(placed.entry)) return {ref: placed.entry.ref, part: placedPartPlan(placed)};
  }
  const plan = project.schematic?.symbols.find(matches) ?? project.requirements?.components.find(matches);
  if (plan?.part) return {ref: plan.ref, part: plan.part};
}

export function registerCatalogTools(server: McpServer) {
  server.registerTool("list_parts", {
    title: "List parts",
    description: "Lists the parts a project can place. Without a query: every part, grouped by category, as its id with its name and pin count; call it this way once to see what there is. With a query: the parts whose id, name, category or keywords contain all its words, or the closest ones when none do. Each part's `id` is its definitionId in the project file; use get_part for its pins and how to place it.",
    inputSchema: {
      query: z.string().optional().describe('Words to match, e.g. "capacitor", "555", "header", "relay". Leave it out to list every part.'),
      kind: z.enum(["standard-component", "advanced-component", "ic"]).optional()
        .describe("standard-component: two-lead parts placed between two holes. advanced-component: fixed-footprint parts. ic: dual-row chips and modules."),
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({query, kind}) => {
    if (!query?.trim()) {
      const parts = searchParts(undefined, kind);
      return reply({count: parts.length, byCategory: partsByCategory(parts)});
    }
    const parts = searchParts(query, kind);
    if (parts.length) return reply({count: parts.length, parts: parts.map(summarize)});
    const closest = closestParts(query, kind);
    return reply(closest.length
      ? {count: 0, parts: [], hint: `No part matches every word of "${query}". These match some of them; list_parts with no query lists every part.`, closest: closest.map(summarize)}
      : {count: 0, parts: [], hint: `No part matches "${query}". list_parts with no query lists every part.`});
  });

  server.registerTool("get_part", {
    title: "Get parts",
    description: "Everything needed to place parts: for each, which project file list it goes in, its pins (offsets from pin 1 at rotation 0) and pin labels, polarity, value unit, holes its body covers, the box its body takes (`body`, often past its pins: keep other parts' bodies out of it), on a part with a side that has to face out of the board (a socket's or jack's opening, a screw terminal's wire openings, a shaft) which way it faces at each rotation (`front`), and an example entry. Ask for every part you use in one call with `ids`. Includes a datasheet URL when available. For approximateFootprint, verify dimensions and pin order against the physical part. Type exact covers the named part or its stated chip (about), example is illustrative only, footprint gives dimensions only, custom is an unverified user link. For a project ref, returns its part plan and available documentation instead.",
    inputSchema: {
      ids: z.array(z.string()).optional().describe('Part ids from list_parts, e.g. ["resistor", "ne555", "header-pins"].'),
      id: z.string().optional().describe("One part id, instead of `ids`."),
      value: z.string().optional().describe('With a single id, look up documentation for its value, e.g. id "transistor", value "BC547B". Placement still describes the catalog package.'),
      ref: z.string().trim().min(1).optional().describe('Instead of catalog ids, give a project and a placed or planned part ref, e.g. "Q1".'),
      projectId: projectIdInput,
      project: projectInput,
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({ids, id, value, ref, project, projectId}) => {
    if (ref !== undefined) {
      if (id !== undefined || ids !== undefined || value !== undefined) return failure("Use `ref` with a project, without catalog ids or a value.");
      const source = await projectSource({project, projectId});
      if ("error" in source) return failure(source.error);
      const read = source.held ?? readSource(source.raw);
      if ("error" in read) return failure(read.error);
      const found = partByRef(read.project, ref);
      if (!found) return failure(`No placed or planned part with ref "${ref}" in this project.`);
      const {part} = found;
      const catalog = part.kind === "advanced-component" && !part.custom ? findPart(part.definitionId) : undefined;
      const approximateFootprint = catalog?.kind === "advanced-component" ? catalog.approximateFootprint : undefined;
      return reply({...found, approximateFootprint, datasheet: documentation(datasheetFor(part))});
    }
    if (project !== undefined || projectId !== undefined) return failure("Give a `ref` to look up a project part.");
    if (value !== undefined && (!id || ids)) return failure("Give a single `id` with `value`.");

    const wanted = [...(ids ?? []), ...(id ? [id] : [])];
    if (!wanted.length) return failure("Give `ids`: the part ids from list_parts.");
    const found = [];
    const missing: string[] = [];
    for (const name of wanted) {
      const part = findPart(name);
      if (!part) {
        missing.push(noSuchPart(name));
        continue;
      }
      const sheet = datasheetFor(part.kind === "ic" ? part : {kind: part.kind, definitionId: part.id, value});
      found.push({...part, howToPlace: placementNotes(part), example: exampleEntry(part), datasheet: documentation(sheet)});
    }
    if (!found.length) return failure(`${missing.join(" ")} Use list_parts to find one.`);
    // One part asked for the old way: just that part, as before.
    if (id && !ids && found.length === 1) return reply(found[0]);
    return reply({parts: found, ...(missing.length ? {missing} : {})});
  });
}
