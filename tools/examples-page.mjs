// Fills the site's examples/ page (examples/index.html) with the example projects, as a Vite plugin: a card for
// each project file in examples/, in the order and words of its index.json, with a picture of it drawn by the
// editor's own renderer. So a new example is on the page once its file is in the folder, and nothing it's made
// from can go stale. On the dev server the same is made afresh at each request.
import {readFileSync} from "node:fs";
import {createServer} from "vite";

const PAGE = "/examples/index.html";
const PICTURES = "images/examples/";
const SITE = "https://perfboarddesigner.com/";
const ICONS = new URL("../assets/icons/components/", import.meta.url);

const escaped = text => text.replace(/[&<>"]/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"})[char]);
const slug = text => text.toLowerCase().replace(/\s+/g, "-");

// The editor's TypeScript, through the dev server or one of its own while it's needed.
async function withEditor(server, use) {
  const vite = server ?? await createServer({
    configFile: false, logLevel: "error", optimizeDeps: {disabled: true},
    root: new URL("..", import.meta.url).pathname, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}},
  });
  try {
    return await use(await vite.ssrLoadModule("/src/features/project/example-projects.ts"), await vite.ssrLoadModule("/src/board-render/index.ts"),
      await vite.ssrLoadModule("/src/project-file/layouts.ts"));
  } finally {
    if (!server) await vite.close();
  }
}

/** The page's cards by group, the list search engines read, and each example's picture by its id. */
export const makeExamples = server => withEditor(server, ({EXAMPLE_GROUPS, exampleContents, exampleId, exampleProjects}, render, {hasLayoutItems}) => {
  const icons = file => readFileSync(new URL(file, ICONS), "utf8").replace(/<metadata>[\s\S]*?<\/metadata>/g, "");
  const pictures = Object.fromEntries(exampleProjects.map(example => [exampleId(example), hasLayoutItems(example.project) || !example.project.schematic
    ? render.renderBoardSvg(example.project, {icons}) : render.renderSchematicSvg(example.project.schematic, {view: {theme: "dark"}, margin: 2})]));
  const card = example => {
    const id = exampleId(example), name = escaped(example.name);
    const shows = hasLayoutItems(example.project) ? `laid out on ${example.project.board.type}` : "drawn as a schematic";
    return `
        <li class="example-card" id="${id}">
          <a class="example-open" href="../app/#example=${id}">
            <img src="../${PICTURES}${id}.svg" width="640" height="400" loading="lazy" decoding="async" alt="${name}, ${shows}" />
            <h3>${name}</h3>
            <p>${escaped(example.about)}</p>
            <p class="example-contents">${escaped(exampleContents(example))}</p>
          </a>
          <div class="example-actions">
            <a class="button button-small" href="../app/#example=${id}" aria-label="Open ${name} in the designer">Open</a>
            <a class="button button-small button-ghost" href="../app/#example=${id}&amp;run=1" aria-label="Run ${name} in the simulator">▶ Run it</a>
          </div>
        </li>`;
  };
  const cards = EXAMPLE_GROUPS.map(group => [group, exampleProjects.filter(example => example.group === group)]).filter(([, inGroup]) => inGroup.length)
    .map(([group, inGroup]) => `
      <h2 id="${slug(group)}">${group}</h2>
      <ul class="example-grid">${inGroup.map(card).join("")}
      </ul>`).join("");
  const list = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Example circuits for perfboard, stripboard and breadboard",
    itemListElement: exampleProjects.map((example, i) => ({
      "@type": "ListItem", position: i + 1, name: example.name, description: example.about, url: `${SITE}examples/#${exampleId(example)}`,
    })),
  };
  return {cards, list: JSON.stringify(list).replace(/</g, "\\u003c"), count: exampleProjects.length, pictures};
});

/** @returns {import("vite").Plugin} */
export function examplesPage() {
  let server, made;
  // Built once; on the dev server made again each time, as the examples change under it.
  const examples = () => server ? makeExamples(server) : made ??= makeExamples();
  return {
    name: "examples-page",
    configureServer(dev) {
      server = dev;
      dev.middlewares.use(async (request, response, next) => {
        const id = new RegExp(`^/${PICTURES}([\\w-]+)\\.svg(\\?|$)`).exec(request.url ?? "")?.[1];
        if (!id) return next();
        try {
          const picture = (await examples()).pictures[id];
          if (!picture) return next();
          response.setHeader("Content-Type", "image/svg+xml");
          response.end(picture);
        } catch (err) {
          next(err);
        }
      });
    },
    async transformIndexHtml(html, {path}) {
      if (path !== PAGE) return html;
      const {cards, list, count} = await examples();
      const filled = {cards, list: `<script type="application/ld+json">${list}</script>`, count: String(count)};
      return html.replace(/<!-- examples:(\w+) -->/g, (marker, what) => filled[what] ?? marker);
    },
    async generateBundle() {
      for (const [id, source] of Object.entries((await examples()).pictures)) this.emitFile({type: "asset", fileName: `${PICTURES}${id}.svg`, source});
    },
  };
}
