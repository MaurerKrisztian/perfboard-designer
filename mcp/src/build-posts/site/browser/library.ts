interface Library {
  signedIn: boolean;
  unread: number;
  asOf: number;
  collections: string[];
  following: string[];
  saved: Record<string, string>;
  panel: string;
}

export function startLibrary(post: string | undefined, tell: (action: string, body: object) => Promise<Library>,
  signIn: () => void, toast: (message: string) => void, onBack: (() => void)[]) {
  const panel = document.querySelector<HTMLElement>("[data-library-panel]");
  const link = document.querySelector<HTMLElement>("[data-library]");
  const follow = document.querySelector<HTMLButtonElement>("[data-follow-post], [data-follow-author]");
  const save = document.querySelector<HTMLButtonElement>("[data-save-post]");
  const target = post ?? follow?.dataset.followAuthor;
  const kind = post ? "post" : "author";
  const label = post ? "Follow build" : "Follow builder";
  let state: Library | undefined;
  let afterLogin: (() => void) | undefined;
  let sequence = 0;

  async function refresh(action = "library", body = {}, notice = "") {
    const current = ++sequence;
    try {
      const data = await tell(action, {...body, compact: !panel});
      if (current !== sequence) return;
      state = data.signedIn ? data : undefined;
      if (link) link.textContent = data.unread ? "Library • " + data.unread : "Library";
      if (panel) {
        // Only the server-rendered, escaped HTML from our own library endpoint.
        if (state) panel.innerHTML = state.panel;
        else panel.innerHTML = '<button class="button primary" data-login>Sign in to see your library</button>';
      }
      if (follow) {
        const on = !!state?.following.includes(kind + ":" + target);
        follow.setAttribute("aria-pressed", String(on));
        follow.textContent = on ? "Following ✓" : label;
        follow.title = on ? "Unfollow" : post ? "Get version and author updates in Library" : "Get new builds in Library";
      }
      if (save && post) save.textContent = state?.saved[post] ? "Saved ✓" : "Save";
      if (notice) toast(notice);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Couldn’t load your library.";
      if (panel && !state) panel.textContent = message;
      if (panel || action !== "library") toast(message);
    }
  }

  function signedIn(action: () => void) {
    if (state) return action();
    afterLogin = action;
    signIn();
  }
  onBack.push(async () => {
    await refresh();
    const run = afterLogin;
    afterLogin = undefined;
    if (state) run?.();
  });
  function collect(id: string) {
    if (!state) return;
    const dialog = document.createElement("dialog");
    dialog.className = "report collection";
    dialog.setAttribute("aria-label", "Save to collection");
    dialog.innerHTML = `<form>
      <h2>Save to collection</h2>
      <label>Private collection<input name="collection" list="collections" maxlength="40" placeholder="Saved" autofocus></label>
      <datalist id="collections"></datalist>
      <div class="report-actions"><button type="button" class="text-button" data-remove>Remove</button>
        <button type="button" class="button" data-cancel>Cancel</button><button class="button primary">Save</button></div>
    </form>`;
    const input = dialog.querySelector("input")!;
    input.value = state.saved[id] ?? "";
    for (const name of state.collections) dialog.querySelector("datalist")!.append(new Option(name));
    dialog.querySelector("[data-cancel]")!.addEventListener("click", () => dialog.close());
    const remove = dialog.querySelector<HTMLButtonElement>("[data-remove]")!;
    remove.hidden = !state.saved[id];
    remove.onclick = () => {
      void refresh("bookmark", {target: id, on: false}, "Removed from Library");
      dialog.close();
    };
    dialog.querySelector("form")!.onsubmit = event => {
      event.preventDefault();
      void refresh("bookmark", {target: id, collection: input.value, on: true}, "Saved in Library");
      dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    input.select();
  }
  save?.addEventListener("click", () => signedIn(() => collect(post!)));
  follow?.addEventListener("click", () => signedIn(() => {
    const on = follow.getAttribute("aria-pressed") !== "true";
    void refresh("follow", {kind, target, on}, on ? "Following · See updates in Library" : "Unfollowed");
  }));
  panel?.addEventListener("click", event => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    const {unfollow, target, editSave, read, login} = event.target.dataset;
    if (login !== undefined) signIn();
    if (editSave) collect(editSave);
    if (unfollow) void refresh("follow", {kind: unfollow, target, on: false});
    if (read !== undefined) void refresh("mark-read", {asOf: state?.asOf});
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) void refresh();
  });
  void refresh();
}
