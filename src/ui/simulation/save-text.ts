/** Saves words as a file, as the browser's downloads are. */
export function saveText(text: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], {type}));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
