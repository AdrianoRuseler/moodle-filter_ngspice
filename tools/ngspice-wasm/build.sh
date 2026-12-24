#!/usr/bin/env bash
# Compiles ngspice to WebAssembly and puts ngspice.js and ngspice.wasm in vendor/ngspice.
# Needs: emcc on the PATH, git, make, autoconf, automake, libtool, bison, flex.
# Use:   tools/ngspice-wasm/build.sh [version]
set -euo pipefail

VERSION="${1:-47}"
REPO="${NGSPICE_REPO:-https://git.code.sf.net/p/ngspice/ngspice}"
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../vendor/ngspice"
WORK="${WORK:-$(mktemp -d)}"
JOBS="$(getconf _NPROCESSORS_ONLN)"

# ngspice leaves failed calculations with longjmp. The WebAssembly way is faster than the JavaScript one,
# but every file must be compiled with the same choice.
JUMP="-fwasm-exceptions -sSUPPORT_LONGJMP=wasm"

SRC="$WORK/ngspice-$VERSION"
[ -d "$SRC" ] || git clone --depth 1 --branch "ngspice-$VERSION" "$REPO" "$SRC"
cd "$SRC"
# ngspice 47 does not compile without XSPICE: a warning uses a constant that only XSPICE defines. Leave the warning out.
sed -i '/^#else$/{N;/case OPT_ENH_RSHUNT:/{N;N;d}}' src/spicelib/analysis/cktsopt.c
# ngspice 47 exchanges the two numbers of "Error in netlist line no. 4, new internal line no. 3": the line of the person is 3.
sed -i 's/dico->srcline, dico->oldline/dico->oldline, dico->srcline/' src/frontend/numparam/xpressn.c
[ -x configure ] || ./autogen.sh
mkdir -p build-wasm
cd build-wasm

# low_latency: ngspice hands over its messages directly and not from a second thread. There are no threads here.
# XSPICE and OSDI load compiled files while running, which this build can not do.
emconfigure ../configure --host=wasm32-unknown-emscripten \
    --with-ngshared --enable-static --disable-shared \
    --disable-debug --disable-openmp --disable-xspice --disable-osdi \
    --without-x --with-readline=no \
    CFLAGS="-O2 $JUMP -Dlow_latency" CXXFLAGS="-O2 $JUMP"
# ngspice asks libtool for a shared library, which emcc can not make. A static one is all the last step needs.
emmake make -j"$JOBS" STATIC=-static libngspice_la_CFLAGS=-static libngspice_la_LDFLAGS=

mkdir -p "$OUT"
emcc -O2 $JUMP -I../src/include -Isrc/include "$HERE/bridge.c" src/.libs/libngspice.a -lstdc++ \
    -o "$OUT/ngspice.js" \
    -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker,node \
    -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=2GB -sSTACK_SIZE=1MB \
    -sINCOMING_MODULE_JS_API=locateFile,print,printErr \
    -sEXPORTED_RUNTIME_METHODS=FS,ccall
cp ../COPYING "$OUT/COPYING"
ls -l "$OUT"
