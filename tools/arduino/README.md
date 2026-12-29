# Compiling sketches in the page

The program editor compiles a sketch in the visitor's own browser, with the compiler the Arduino software
uses: GCC, its assembler and its linker, built to WebAssembly. No server is involved. What the page
downloads for that is in `assets/arduino/`, made here; `src/arduino/` is the code that runs it.

| Here | What it is |
| --- | --- |
| `sources.json` | What everything is built from: where it is, its SHA-256 and its licence. |
| `build-compilers.sh` | Downloads that and builds the compilers (`build-rv32.sh`, `build-avr.sh`) in a work folder. |
| `make-packs.mjs` | Makes `assets/arduino/` and `src/arduino/packs.json` from the work folder: the compiler, the core built for each board, the AVR's four core libraries, pinned ZIP metadata, and the list of Arduino's library registry. |
| `libraries.json` | The libraries fetched directly from Arduino: version, address, SHA-256, licence, what's left out. |
| `avr/core.patch`, `avr/core/`, `avr/variants/` | What we add to Arduino's AVR core: the serial monitor of boards with USB of their own, `Serial` on the ATtiny chips, the bare chips' pin tables. |
| `rv32/chip/` | The simulated 32-bit chip's side: its calls (`chip.h`, the same numbers as `src/emulator/rv32/calls.ts`), start-up code and linker script. |
| `rv32/esp32/` | The Arduino core for the ESP32 boards on that chip: `core/`, its `libraries/` (WiFi, WebServer, Preferences…, listed in `libraries.json`) and each board's pins in `variants/`. |

```bash
tools/arduino/build-compilers.sh <work folder>            # an hour or so: only when the compiler itself changes
node tools/arduino/make-packs.mjs <work folder>           # or with some of: avr rv32 libraries index source
```

After a change under `rv32/`, `make-packs.mjs <work folder> rv32` is enough (about 15 seconds), after one to
`libraries.json`, `make-packs.mjs <work folder> libraries` is enough; `index` takes the
registry's newest list. Files are named after what's in them, so browsers keep them for good and a changed
one is a new one.

From the repository root, run `npm ci` with Node 22. The compiler tests fetch missing pinned
ZIPs from Arduino into `node_modules/.cache/arduino/downloads/` and verify their SHA-256 on
every read. The browser checks the same pins before extracting an archive, including cached copies.
Only the AVR's EEPROM, SPI, SoftwareSerial and Wire and what's in the ESP32's core ship locally. The rest
need internet on first use. A library's `boards` in `libraries.json` say which kind it's for (`avr`, `esp32`).

The web copy of the modified AVR source is `assets/arduino/avr-source.tar.gz`. Refresh it with
`node tools/arduino/make-packs.mjs <work folder> source` on Linux with GNU tar. It also refreshes
when rebuilding the core or library catalog. The ESP32 core's is `esp32-source.tar.gz`, made with `source` or `rv32`. The archive includes the build inputs and scripts.
Extract into an empty directory, run `npm ci --ignore-scripts`, then follow the build commands above.
To produce the AVR packs alone, pass `avr libraries` to make-packs after building the compilers, and `rv32` for the ESP32's.
The files under `cores/`, `variants/` and `libraries/` show the resulting source before compilation.
See `assets/arduino/README.txt` for upstream source URLs and license notices.

Check the compiler without rebuilding GCC:

```bash
node --test tests/sketches.test.mjs    # pack integrity, targets, cache, errors and example builds
node --test tests/sketch-matrix.mjs    # every offered board/example pair, every catalog library on an Uno and an ESP32
```

The second command is a separate, longer check, some 4 minutes. `MATRIX=avr` or `MATRIX=esp32` before it checks one kind
of board, and the two can run side by side. These tests use the same WebAssembly tools as the page.
The circuit tests in `npm test` also run compiled firmware against simulated components.

The compilers are GPL-3.0-or-later. Whoever is given them must be able to get their sources:
`assets/arduino/README.txt`, served beside them, says where they are. Change it with `sources.json`.

**The ESP32 boards.** Their sketches aren't compiled for the ESP32's own processor but for the simulator's 32-bit chip
(`src/emulator/rv32/`), a RISC-V one, whichever ESP32 the board has. The core in `rv32/esp32/` offers what
Espressif's does, versions 2 and 3 both, and asks the chip for everything through one instruction. So a program made here
runs only in the simulator; the same sketch compiles for the real board in the Arduino IDE. What a sketch asks of
the core and doesn't find is a compiler error in its Problems tab: add it to `core/` or `libraries/`, make
the `rv32` step, and give it a test in `tests/esp32.test.mjs`. A new board is a folder in `variants/`, a line in
`ESP32_CORES` of `make-packs.mjs` and one in `src/arduino/boards.ts`. The other 32-bit boards (Pico, SAMD,
nRF52, STM32, Teensy, ESP8266) have no core yet. See ARCHITECTURE.md, Programs.
