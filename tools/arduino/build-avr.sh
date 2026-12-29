#!/bin/bash
# Builds GCC 7.3.0 and binutils 2.32 for the AVR boards, natively, to make avr-libc with, and to WebAssembly.
# It uses the arithmetic libraries build-rv32.sh unpacked and built. Run by build-compilers.sh, or by itself for one step:
#   WORK=<work folder> tools/arduino/build-avr.sh [unpack|native|libs|binutils|gcc_|all]
set -euo pipefail
W=$(cd "${WORK:?Say which folder to work in}" && pwd)
S=$W/src; B=$W/build-avr; N=$W/native-avr; D=$W/build/deps; OUT=$W/out-avr
J=${JOBS:-4}
T=avr
HOST=i686-pc-linux-gnu
export MAKEINFO=true SOURCE_DATE_EPOCH=0
mkdir -p "$B" "$N" "$OUT"
OPTS="--disable-nls --disable-libssp --disable-shared --disable-threads --disable-tls --disable-libgomp --disable-lto --disable-plugin --with-dwarf2 --with-avrlibc=yes --enable-fixed-point --enable-languages=c,c++"

unpack() {
  cd "$B"; rm -rf gcc binutils avr-libc
  tar xf "$S/gcc-7.3.0.tar.xz" && mv gcc-7.3.0 gcc &
  tar xf "$S/binutils-2.32.tar.xz" && mv binutils-2.32 binutils &
  tar xf "$S/avr-libc-2.0.0.tar.bz2" && mv avr-libc-2.0.0 avr-libc
  wait
}
native() {
  export PATH="$N/bin:$PATH"
  rm -rf "$B/nb" && mkdir "$B/nb" && cd "$B/nb"
  CFLAGS="-w -O1" CXXFLAGS="-w -O1" ../binutils/configure --target=$T --prefix="$N" --disable-nls --disable-werror --disable-gdb --disable-sim \
    --disable-readline --disable-libdecnumber --disable-plugins --disable-gprof > configure.log 2>&1
  make -j$J all-gas all-ld all-binutils > make.log 2>&1
  make install-gas install-ld install-binutils > install.log 2>&1
  cd "$B/gcc" && for l in gmp mpfr mpc; do ln -sfn "$W/build/$l" $l; done
  rm -rf "$B/ng" && mkdir "$B/ng" && cd "$B/ng"
  CFLAGS="-w -O1" CXXFLAGS="-w -O1 -std=gnu++98" ../gcc/configure --target=$T --prefix="$N" $OPTS --disable-bootstrap > configure.log 2>&1
  make -j$J all-gcc > make.log 2>&1
  make install-gcc > install.log 2>&1
}
libs() {
  export PATH="$N/bin:$PATH"
  cd "$B/ng" && make -j$J all-target-libgcc > libgcc.log 2>&1 && make install-target-libgcc >> libgcc.log 2>&1
  rm -rf "$B/nl" && mkdir "$B/nl" && cd "$B/nl"
  ../avr-libc/configure --build="$(../avr-libc/config.guess)" --host=avr --prefix="$N" CC=avr-gcc > configure.log 2>&1
  make -j$J > make.log 2>&1 && make install > install.log 2>&1
}
wasm_env() {
  export EM_CACHE=$W/build/emcache
  source "$W/emsdk/emsdk_env.sh" > /dev/null 2>&1; command -v emconfigure > /dev/null || { echo "run: emsdk/emsdk activate 3.1.74"; exit 1; }
  export ac_cv_func_psignal=yes ac_cv_func_strsignal=yes
  WEBLD="-sALLOW_MEMORY_GROWTH=1 -sEXIT_RUNTIME=1 -sSTACK_SIZE=4MB -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker,node -sINVOKE_RUN=0 -sFORCE_FILESYSTEM=1 -sEXPORTED_RUNTIME_METHODS=FS,callMain"
}
binutils() {
  wasm_env
  rm -rf "$B/binutils-b" && mkdir "$B/binutils-b" && cd "$B/binutils-b"
  CFLAGS="-w -Os" CXXFLAGS="-w -Os" LDFLAGS="$WEBLD -Os -sEMULATE_FUNCTION_POINTER_CASTS=1" CC_FOR_BUILD=gcc CXX_FOR_BUILD=g++ \
  emconfigure ../binutils/configure --host=$HOST --build=x86_64-pc-linux-gnu --target=$T --disable-nls --disable-werror --disable-gdb \
    --disable-readline --disable-sim --disable-libdecnumber --disable-plugins --disable-shared --disable-gprof > configure.log 2>&1
  emmake make -j$J all-gas all-ld > make.log 2>&1
  cp gas/as-new "$OUT/as.mjs"; cp gas/as-new.wasm "$OUT/as.wasm"
  cp ld/ld-new "$OUT/ld.mjs"; cp ld/ld-new.wasm "$OUT/ld.wasm"
}
gcc_() {
  wasm_env
  export PATH="$PATH:$N/bin"
  rm -f "$B/gcc/gmp" "$B/gcc/mpfr" "$B/gcc/mpc"
  rm -rf "$B/gcc-b" && mkdir "$B/gcc-b" && cd "$B/gcc-b"
  CFLAGS="-w -O2" CXXFLAGS="-w -O2 -std=gnu++98" LDFLAGS="$WEBLD -O2" CC_FOR_BUILD=gcc CXX_FOR_BUILD=g++ \
  CFLAGS_FOR_BUILD="-O1 -w" CXXFLAGS_FOR_BUILD="-O1 -w -std=gnu++98" \
  emconfigure ../gcc/configure --host=$HOST --build=x86_64-pc-linux-gnu --target=$T $OPTS --with-gmp="$D" --with-mpfr="$D" --with-mpc="$D" \
    --with-as="$N/bin/$T-as" --with-ld="$N/bin/$T-ld" > configure.log 2>&1
  emmake make -k -j$J all-gcc > make.log 2>&1 || true
  test -f gcc/cc1.wasm && test -f gcc/cc1plus.wasm
  cp gcc/cc1 "$OUT/cc1.mjs"; cp gcc/cc1.wasm "$OUT/"
  cp gcc/cc1plus "$OUT/cc1plus.mjs"; cp gcc/cc1plus.wasm "$OUT/"
}
step() { echo "$(date +%T) $1"; "$1"; echo "$(date +%T) $1 done"; }
case "${1:-all}" in
  all) for s in unpack native libs binutils gcc_; do step $s; done;;
  *) step "$1";;
esac
