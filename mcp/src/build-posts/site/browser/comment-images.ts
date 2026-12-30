import {compressed, decode, scaled} from "../../../../../src/features/build-posts/image-compression";

async function preview(file: File, side: number, bytes: number): Promise<string> {
  const image = await decode(file);
  const blob = await compressed(scaled(image, image.naturalWidth, image.naturalHeight, side), bytes);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Couldn't read that image."));
    reader.readAsDataURL(blob);
  });
}

// Keep only the resized previews. A failed submission leaves them in the form for another try.
export function attachImages(form: HTMLFormElement): () => string[] {
  const input = form.querySelector<HTMLInputElement>("[data-images]")!;
  const pick = form.querySelector<HTMLButtonElement>("[data-attach]")!;
  const list = form.querySelector<HTMLElement>("[data-previews]")!;
  const problem = form.querySelector<HTMLElement>(".comment-problem")!;
  const send = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  const limit = Number(input.dataset.limit);
  pick.onclick = () => input.click();

  async function add(files: File[]) {
    if (send.disabled || !files.length) return;
    if (list.childElementCount + files.length > limit) {
      problem.textContent = `Choose up to ${limit} images in total.`;
      return;
    }
    send.disabled = pick.disabled = true;
    problem.textContent = "";
    try {
      for (const file of files) {
        const image = new Image();
        image.src = await preview(file, Number(input.dataset.side), Number(input.dataset.bytes));
        image.alt = file.name;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "text-button";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", `Remove ${file.name}`);
        const item = document.createElement("div");
        remove.onclick = () => {
          if (!form.dataset.sending) item.remove();
        };
        item.append(image, remove);
        list.append(item);
      }
    } catch (error) {
      problem.textContent = error instanceof Error ? error.message : "Couldn't add that image.";
    } finally {
      send.disabled = pick.disabled = false;
    }
  }

  input.onchange = () => {
    void add(Array.from(input.files ?? []));
    input.value = "";
  };
  form.onpaste = event => {
    const files = Array.from(event.clipboardData?.files ?? []).filter(file => file.type.startsWith("image/"));
    if (!files.length) return;
    event.preventDefault();
    void add(files);
  };
  form.ondragover = event => {
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
  };
  form.ondrop = event => {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    void add(Array.from(event.dataTransfer.files));
  };
  return () => Array.from(list.querySelectorAll("img"), image => image.src.split(",")[1]);
}
