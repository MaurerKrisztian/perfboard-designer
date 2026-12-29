# Compiling sketches in the page

The program editor compiles a sketch in the visitor's own browser, with the compiler the Arduino software
uses: GCC, its assembler and its linker, built to WebAssembly. No server is involved. What the page
downloads for that is in `assets/arduino/`, made here; `src/arduino/` is the code that runs it.

| Here | What it is |
| --- | --- |
| `sources.json` | What everything is built from: where it is, its SHA-256 and its licence. |
| `build-compilers.sh` | Downloads that and builds the compilers (`build-rv32.sh`, `build-avr.sh`) in a work folder. |
| `make-packs.mjs` | Makes `assets/arduino/` and `src/arduino/packs.json` from the work folder: the compiler, the core built for each board, four core libraries, pinned ZIP metadata, and the list of Arduino's library registry. |
| `libraries.json` | The libraries fetched directly from Arduino: version, address, SHA-256, licence, what's left out. |
| `avr/core.patch`, `avr/core/`, `avr/variants/` | What we add to Arduino's AVR core: the serial monitor of boards with USB of their own, `Serial` on the ATtiny chips, the bare chips' pin tables. |

```bash
tools/arduino/build-compilers.sh <work folder>            # an hour or so: only when the compiler itself changes
node tools/arduino/make-packs.mjs <work folder>           # or with some of: avr libraries index source
```

After a change to `libraries.json`, `make-packs.mjs <work folder> libraries` is enough; `index` takes the
registry's newest list. Files are named after what's in them, so browsers keep them for good and a changed
one is a new one.

From the repository root, run `npm ci` with Node 22. The compiler tests fetch missing pinned
ZIPs from Arduino into `node_modules/.cache/arduino/downloads/` and verify their SHA-256 on
every read. The browser checks the same pins before extracting an archive, including cached copies.
Only EEPROM, SPI, SoftwareSerial and Wire ship locally. The rest need internet on first use.

The web copy of the modified AVR source is `assets/arduino/avr-source.tar.gz`. Refresh it with
`node tools/arduino/make-packs.mjs <work folder> source` on Linux with GNU tar. It also refreshes
when rebuilding the core or library catalog. The archive includes the build inputs and scripts.
Extract into an empty directory, run `npm ci --ignore-scripts`, then follow the build commands above.
To produce the AVR packs alone, pass `avr libraries` to make-packs after building the compilers.
The files under `cores/`, `variants/` and `libraries/` show the resulting source before compilation.
See `assets/arduino/README.txt` for upstream source URLs and license notices.

Check the compiler without rebuilding GCC:

```bash
node --test tests/sketches.test.mjs    # pack integrity, targets, cache, errors and example builds
node --test tests/sketch-matrix.mjs    # every offered board/example pair and every catalog library on Uno
```

The second command is a separate, longer check. These tests use the same WebAssembly tools as the page.
The circuit tests in `npm test` also run compiled firmware against simulated components.

The compilers are GPL-3.0-or-later. Whoever is given them must be able to get their sources:
`assets/arduino/README.txt`, served beside them, says where they are. Change it with `sources.json`.

**The 32-bit boards** are begun but don't compile anything yet: `build-rv32.sh` builds their compiler, but
there is no `rv32` step in `make-packs.mjs`, and no core for them. See ARCHITECTURE.md, Programs.
