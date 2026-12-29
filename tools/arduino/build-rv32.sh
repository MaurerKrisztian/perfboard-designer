#!/bin/bash
# Builds GCC 7.3.0 and binutils 2.32 for the 32-bit boards (riscv32), natively, to make the C and C++ libraries
# with, and to WebAssembly. Run by build-compilers.sh, or by itself for one step:
#   WORK=<work folder> tools/arduino/build-rv32.sh [unpack|native|libs|deps|binutils|gcc_|all]
set -euo pipefail
W=$(cd "${WORK:?Say which folder to work in}" && pwd)
S=$W/src; B=$W/build; N=$W/native-rv32; D=$B/deps; OUT=$W/out-rv32
J=${JOBS:-4}
T=riscv32-unknown-elf
ARCH="--with-arch=rv32imfd --with-abi=ilp32d"
HOST=i686-pc-linux-gnu
export MAKEINFO=true SOURCE_DATE_EPOCH=0
mkdir -p "$B" "$N" "$OUT"

unpack() {
  cd "$B"
  rm -rf gcc binutils gmp mpfr mpc newlib
  tar xf "$S/gcc-7.3.0.tar.xz" && mv gcc-7.3.0 gcc &
  tar xf "$S/binutils-2.32.tar.xz" && mv binutils-2.32 binutils &
  tar xf "$S/newlib-3.3.0.tar.gz" && mv newlib-3.3.0 newlib &
  tar xf "$S/gmp-6.1.0.tar.bz2" && mv gmp-6.1.0 gmp
  tar xf "$S/mpfr-3.1.4.tar.bz2" && mv mpfr-3.1.4 mpfr
  tar xf "$S/mpc-1.0.3.tar.gz" && mv mpc-1.0.3 mpc
  wait
}

# The native cross compiler: only to build the target's libraries, and to check the other against.
native() {
  export PATH="$N/bin:$PATH"
  rm -rf "$B/nb" && mkdir "$B/nb" && cd "$B/nb"
  CFLAGS="-w -O1" CXXFLAGS="-w -O1" ../binutils/configure --target=$T --prefix="$N" --disable-nls --disable-werror --disable-gdb --disable-sim \
    --disable-readline --disable-libdecnumber --disable-plugins --disable-gprof > configure.log 2>&1
  make -j$J all-gas all-ld all-binutils > make.log 2>&1
  make install-gas install-ld install-binutils > install.log 2>&1
  # its own arithmetic libraries, built in its tree
  cd "$B/gcc" && for l in gmp mpfr mpc; do ln -sfn ../$l $l; done
  rm -rf "$B/ng" && mkdir "$B/ng" && cd "$B/ng"
  CFLAGS="-w -O1" CXXFLAGS="-w -O1 -std=gnu++98" ../gcc/configure --target=$T --prefix="$N" $ARCH --disable-multilib \
    --enable-languages=c,c++ --with-newlib --with-headers="$B/newlib/newlib/libc/include" --disable-nls --disable-libssp --disable-shared \
    --disable-threads --disable-tls --disable-libquadmath --disable-libgomp --disable-libmudflap --disable-libstdcxx-pch \
    --disable-lto --disable-plugin --disable-bootstrap --with-dwarf2 > configure.log 2>&1
  make -j$J all-gcc > make.log 2>&1
  make install-gcc > install.log 2>&1
}

libs() {
  export PATH="$N/bin:$PATH"
  cd "$B/ng"
  make -j$J all-target-libgcc CFLAGS_FOR_TARGET="-Os -ffunction-sections -fdata-sections" > libgcc.log 2>&1
  make install-target-libgcc >> libgcc.log 2>&1
  rm -rf "$B/nl" && mkdir "$B/nl" && cd "$B/nl"
  CFLAGS_FOR_TARGET="-O2 -ffunction-sections -fdata-sections -w" ../newlib/configure --target=$T --prefix="$N" --disable-multilib \
    --disable-newlib-supplied-syscalls --enable-newlib-reent-small --enable-newlib-nano-malloc --enable-newlib-io-long-long \
    --disable-newlib-wide-orient --disable-newlib-fvwrite-in-streamio --disable-nls --disable-libgloss > configure.log 2>&1
  make -j$J > make.log 2>&1
  make install > install.log 2>&1
  cd "$B/ng"
  make -j$J all-target-libstdc++-v3 CXXFLAGS_FOR_TARGET="-Os -ffunction-sections -fdata-sections -fno-unwind-tables -fno-asynchronous-unwind-tables" > libstdcxx.log 2>&1
  make install-target-libstdc++-v3 >> libstdcxx.log 2>&1
  # Headers from before newlib was configured, which the compiler would read in place of the installed ones:
  # with them <string>, <vector> and most of C++ don't compile.
  rm -rf "$N/$T/sys-include"
}

wasm_env() {
  export EM_CACHE=$B/emcache
  # shellcheck disable=SC1091
  source "$W/emsdk/emsdk_env.sh" > /dev/null 2>&1; command -v emconfigure > /dev/null || { echo "run: emsdk/emsdk activate 3.1.74"; exit 1; }
  export ac_cv_func_psignal=yes ac_cv_func_strsignal=yes
  WEBLD="-sALLOW_MEMORY_GROWTH=1 -sEXIT_RUNTIME=1 -sSTACK_SIZE=4MB -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker,node -sINVOKE_RUN=0 -sFORCE_FILESYSTEM=1 -sEXPORTED_RUNTIME_METHODS=FS,callMain"
}

deps() {
  wasm_env
  rm -rf "$B/gmp-b" && mkdir "$B/gmp-b" && cd "$B/gmp-b"
  emconfigure ../gmp/configure --host=none --build=x86_64-pc-linux-gnu --disable-assembly --disable-shared --prefix="$D" CC_FOR_BUILD=gcc > configure.log 2>&1
  emmake make -j$J > make.log 2>&1 && emmake make install > install.log 2>&1
  rm -rf "$B/mpfr-b" && mkdir "$B/mpfr-b" && cd "$B/mpfr-b"
  emconfigure ../mpfr/configure --host=$HOST --build=x86_64-pc-linux-gnu --disable-shared --with-gmp="$D" --prefix="$D" > configure.log 2>&1
  emmake make -j$J > make.log 2>&1 && emmake make install > install.log 2>&1
  rm -rf "$B/mpc-b" && mkdir "$B/mpc-b" && cd "$B/mpc-b"
  emconfigure ../mpc/configure --host=$HOST --build=x86_64-pc-linux-gnu --disable-shared --with-gmp="$D" --with-mpfr="$D" --prefix="$D" > configure.log 2>&1
  emmake make -j$J > make.log 2>&1 && emmake make install > install.log 2>&1
}

binutils() {
  wasm_env
  rm -rf "$B/binutils-b" && mkdir "$B/binutils-b" && cd "$B/binutils-b"
  CFLAGS="-w -Os" CXXFLAGS="-w -Os" LDFLAGS="$WEBLD -Os -sEMULATE_FUNCTION_POINTER_CASTS=1" CC_FOR_BUILD=gcc CXX_FOR_BUILD=g++ \
  emconfigure ../binutils/configure --host=$HOST --build=x86_64-pc-linux-gnu --target=$T --disable-nls --disable-werror --disable-gdb \
    --disable-readline --disable-sim --disable-libdecnumber --disable-plugins --disable-shared --disable-gprof > configure.log 2>&1
  emmake make -j$J all-gas all-ld all-binutils > make.log 2>&1
  cp gas/as-new "$OUT/as.mjs"; cp gas/as-new.wasm "$OUT/as.wasm"
  cp ld/ld-new "$OUT/ld.mjs"; cp ld/ld-new.wasm "$OUT/ld.wasm"
}

gcc_() {
  wasm_env
  export PATH="$PATH:$N/bin"
  # not the native build's arithmetic libraries
  rm -f "$B/gcc/gmp" "$B/gcc/mpfr" "$B/gcc/mpc"
  rm -rf "$B/gcc-b" && mkdir "$B/gcc-b" && cd "$B/gcc-b"
  CFLAGS="-w -O2" CXXFLAGS="-w -O2 -std=gnu++98" LDFLAGS="$WEBLD -O2" CC_FOR_BUILD=gcc CXX_FOR_BUILD=g++ \
  CFLAGS_FOR_BUILD="-O1 -w" CXXFLAGS_FOR_BUILD="-O1 -w -std=gnu++98" \
  emconfigure ../gcc/configure --host=$HOST --build=x86_64-pc-linux-gnu --target=$T $ARCH --disable-multilib --enable-languages=c,c++ \
    --with-newlib --with-headers="$B/newlib/newlib/libc/include" --disable-nls --disable-libssp --disable-shared --disable-threads --disable-tls \
    --disable-lto --disable-plugin --with-dwarf2 --with-gmp="$D" --with-mpfr="$D" --with-mpc="$D" --with-as="$N/bin/$T-as" --with-ld="$N/bin/$T-ld" > configure.log 2>&1
  emmake make -k -j$J all-gcc > make.log 2>&1 || true
  test -f gcc/cc1.wasm && test -f gcc/cc1plus.wasm
  cp gcc/cc1 "$OUT/cc1.mjs"; cp gcc/cc1.wasm "$OUT/"
  cp gcc/cc1plus "$OUT/cc1plus.mjs"; cp gcc/cc1plus.wasm "$OUT/"
}

step() { echo "$(date +%T) $1"; "$1"; echo "$(date +%T) $1 done"; }
case "${1:-all}" in
  all) for s in unpack native libs deps binutils gcc_; do step $s; done;;
  gcc) step gcc_;;
  *) step "$1";;
esac
