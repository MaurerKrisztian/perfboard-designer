#!/bin/bash
# Builds everything make-packs.mjs needs, from the sources sources.json lists: an hour or so of work for a computer,
# so it's done by hand, and only when the compiler itself changes.
#
#   tools/arduino/build-compilers.sh <work folder>
#
# It needs a C and C++ compiler, make, patch, curl, node and Emscripten 3.1.74, in <work folder>/emsdk:
#   git clone https://github.com/emscripten-core/emsdk && emsdk/emsdk install 3.1.74 && emsdk/emsdk activate 3.1.74
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "${1:?Say which folder to work in}/src"
WORK=$(cd "$1" && pwd); export WORK
node -e 'for (const {url, sha256} of JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))) console.log(`${sha256} ${url}`)' "$HERE/sources.json" | while read -r sum url; do
  file=$WORK/src/$(basename "$url")
  [ -s "$file" ] || curl -fsSL --retry 3 -o "$file" "$url"
  echo "$sum  $file" | sha256sum -c -
done
# The 32-bit one first: the other uses the arithmetic libraries it unpacks and builds.
"$HERE/build-rv32.sh" all
"$HERE/build-avr.sh" all
echo "Now: node tools/arduino/make-packs.mjs $WORK"
