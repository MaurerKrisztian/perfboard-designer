interface Comparison {
  pictures: {svg: string; overlay: string}[];
  list: string;
}

export function startComparison(post: string, versions: number[], tell: (action: string, body: object) => Promise<Comparison>) {
  if (versions.length < 2) return;
  document.querySelector("[data-compare]")?.addEventListener("click", () => {
    const dialog = document.createElement("dialog");
    dialog.className = "comparison";
    dialog.setAttribute("aria-label", "Compare versions");
    dialog.innerHTML = `<header><h2>Compare versions</h2><button class="button small">Close</button></header>
      <div class="compare-options"><select aria-label="Earlier version"></select> to <select aria-label="Later version"></select></div>
      <div aria-live="polite" class="compare-result"></div>`;
    const [left, right] = dialog.querySelectorAll("select");
    const result = dialog.querySelector<HTMLElement>(".compare-result")!;
    for (const version of versions) {
      for (const select of [left, right]) select.add(new Option("Version " + version, String(version)));
    }
    left.selectedIndex = 1;
    let request = 0;
    const urls: string[] = [];
    function release() {
      urls.splice(0).forEach(url => URL.revokeObjectURL(url));
    }
    async function update() {
      const current = ++request;
      release();
      const from = Number(left.value), to = Number(right.value);
      for (const option of left.options) option.disabled = Number(option.value) >= to;
      for (const option of right.options) option.disabled = Number(option.value) <= from;
      result.textContent = "Comparing layouts…";
      try {
        const data = await tell("compare", {post, from, to});
        if (!dialog.open || request !== current) return;
        // Only insert the server's escaped summary and markers. Layout artwork is isolated in images.
        result.innerHTML = '<div class="compare-pair"></div>' + data.list;
        data.pictures.forEach(({svg, overlay}, i) => {
          const figure = document.createElement("figure");
          const heading = document.createElement("figcaption");
          heading.textContent = "Version " + (i ? to : from);
          const frame = document.createElement("div");
          const img = new Image();
          img.alt = "Layout for " + heading.textContent;
          img.src = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
          urls.push(img.src);
          frame.innerHTML = overlay;
          frame.prepend(img);
          figure.append(heading, frame);
          result.firstElementChild!.append(figure);
        });
      } catch (error) {
        if (request === current) result.textContent = error instanceof Error ? error.message : "Comparison unavailable.";
      }
    }
    dialog.onchange = () => void update();
    dialog.querySelector("button")!.onclick = () => dialog.close();
    dialog.onclose = () => {
      release();
      dialog.remove();
    };
    document.body.append(dialog);
    dialog.showModal();
    void update();
  });
}
