Perfboard Designer • AVR compiler and library sources
https://perfboarddesigner.com/arduino/

The .gz files here are used to compile sketches in your browser. The project's
own license does not replace the licenses of these components. They are provided
without warranty. The complete license texts are in licenses/ beside this file.

Source and build instructions
-----------------------------
Download https://perfboarddesigner.com/arduino/avr-source.tar.gz or open the
adjacent avr-source.tar.gz. This contains the modified Arduino AVR core and pin
tables, sources of the four supplied libraries, local changes, build scripts,
compiler settings and upstream URLs with SHA-256 checksums. See tools/arduino/
README.md inside. The project is at
https://github.com/MaurerKrisztian/perfboard-designer/tree/main/tools/arduino

avr-tools and avr-c
-------------------
GCC 7.3.0 and GNU Binutils 2.32 for AVR, Copyright Free Software Foundation, Inc.
and contributors. GNU GPL version 3 or later (licenses/GPL-3.txt).
Unmodified GNU sources for the compiler and its linked arithmetic libraries:
https://ftp.gnu.org/gnu/gcc/gcc-7.3.0/gcc-7.3.0.tar.xz
https://ftp.gnu.org/gnu/binutils/binutils-2.32.tar.xz
https://ftp.gnu.org/gnu/gmp/gmp-6.1.0.tar.bz2
https://ftp.gnu.org/gnu/mpfr/mpfr-3.1.4.tar.bz2
https://ftp.gnu.org/gnu/mpc/mpc-1.0.3.tar.gz

GMP 6.1.0, GNU MPFR 3.1.4 and GNU MPC 1.0.3 are used under LGPL version 3 or
later (licenses/LGPL-3.txt and licenses/GPL-3.txt). Use the supplied build
scripts with these sources to rebuild with modified libraries.
Generated JavaScript and WebAssembly use Emscripten 3.1.74. See
licenses/emscripten.txt and https://github.com/emscripten-core/emscripten/tree/3.1.74
Perfboard Designer adapted the generated JavaScript for workers and Node in
December 2026. See anywhere() in tools/arduino/make-packs.mjs.

avr-files and libraries/
------------------------
Arduino AVR Boards 1.8.6, including EEPROM, SPI, SoftwareSerial and Wire.
See licenses/LGPL-2.1.txt and individual source notices in avr-source.tar.gz.
Original: https://downloads.arduino.cc/cores/staging/avr-1.8.6.tar.bz2
Perfboard Designer changes (December 2026): simulator idle calls, serial and
timer support, AVR variants, and replacement of USB-specific code. See
tools/arduino/avr/ and avrCore() in tools/arduino/make-packs.mjs.
avr-libc 2.0.0: modified BSD, copyright notices in licenses/avr-libc.txt.
https://download.savannah.gnu.org/releases/avr-libc/avr-libc-2.0.0.tar.bz2
libgcc: GNU GPL version 3 with GCC Runtime Library Exception 3.1, from GCC
above. See licenses/GPL-3.txt and licenses/GCC-exception.txt.

Other libraries
---------------
library-index is a search index derived from Arduino's public library registry
https://downloads.arduino.cc/libraries/library_index.json.gz
Other libraries are fetched directly from Arduino when needed. Their authors'
licenses apply. For the pinned versions see tools/arduino/libraries.json.
