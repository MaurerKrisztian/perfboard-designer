/** Saves words, or a file's bytes, as the browser's downloads are. */
export function saveText(data: string | Uint8Array, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([data as BlobPart], {type}));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
