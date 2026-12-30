// The linker's answer, an ELF file: the bytes that go into the chip, and how much room they and the
// program's variables take.

export interface Linked {
  image: Uint8Array;
  // How much of its RAM its variables take, in bytes: those with a value to start from, and all of them.
  data: number;
  ram: number;
}

/** What's in an ELF file of 32 bits with its low bytes first, of a program that begins at `start`. */
export function readElf(elf: Uint8Array, start = 0): Linked {
  const view = new DataView(elf.buffer, elf.byteOffset, elf.length);
  if (view.getUint32(0, false) !== 0x7f454c46) throw new Error("The linker made no program.");
  const [table, size, count, names] = [view.getUint32(32, true), view.getUint16(46, true), view.getUint16(48, true), view.getUint16(50, true)];
  const sections = Array.from({length: count}, (_, i) => {
    const at = table + i * size;
    return {name: view.getUint32(at, true), type: view.getUint32(at + 4, true), flags: view.getUint32(at + 8, true), address: view.getUint32(at + 12, true), from: view.getUint32(at + 16, true), length: view.getUint32(at + 20, true)};
  });
  const titles = sections[names].from;
  const name = (at: number) => {
    let text = "";
    for (let i = titles + at; elf[i]; i++) text += String.fromCharCode(elf[i]);
    return text;
  };
  // Where each piece is loaded, which for the variables' first values isn't where they are when it runs.
  const [heads, headSize, headCount] = [view.getUint32(28, true), view.getUint16(42, true), view.getUint16(44, true)];
  const pieces = Array.from({length: headCount}, (_, i) => heads + i * headSize)
    .filter(at => view.getUint32(at, true) === 1 && view.getUint32(at + 16, true))
    .map(at => ({from: view.getUint32(at + 4, true), to: view.getUint32(at + 12, true) - start, length: view.getUint32(at + 16, true)}))
    // An AVR's EEPROM and fuses are further up, and not part of the program.
    .filter(({to}) => to < 0x800000);
  const image = new Uint8Array(Math.max(0, ...pieces.map(({to, length}) => to + length)));
  for (const {from, to, length} of pieces) image.set(elf.subarray(from, from + length), to);
  const sum = (wanted: RegExp) => sections.filter(({name: at, flags}) => flags & 2 && wanted.test(name(at))).reduce((all, {length}) => all + length, 0);
  const data = sum(/^\.data/);
  return {image, data, ram: data + sum(/^\.(?:bss|noinit)/)};
}
