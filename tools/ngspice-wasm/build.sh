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
if [ ! -d "$SRC" ]; then
    git clone --depth 1 --branch "ngspice-$VERSION" "$REPO" "$SRC"
    # The patch is for ngspice 47. Another version can need another one. It
    # - corrects "Error in netlist line no. 4, new internal line no. 3", which gives the two numbers in the wrong order;
    # - gives digital nodes the time points of the analog results, so that they can be plotted and measured like the others;
    # - ignores a parameter that a model does not have, with a warning, as on other systems. Here strtod() reports a text that
    #   is not a number as an error, and ngspice ended itself;
    # - leaves out the connections to Verilog and VHDL programs, which need shared libraries.
    git -C "$SRC" apply "$HERE/ngspice.patch" || { rm -rf "$SRC"; exit 1; }
fi
cd "$SRC"
[ -x configure ] || ./autogen.sh
mkdir -p build-wasm
cd build-wasm

# low_latency: ngspice hands over its messages directly and not from a second thread. There are no threads here.
# dlopen and the others: ngspice loads the XSPICE models with them, and codemodels.c answers.
# OSDI loads compiled files while running, which this build can not do.
emconfigure ../configure --host=wasm32-unknown-emscripten \
    --with-ngshared --enable-static --disable-shared \
    --disable-debug --disable-openmp --enable-xspice --disable-osdi \
    --without-x --with-readline=no \
    CFLAGS="-O2 $JUMP -Dlow_latency -Ddlopen=cm_dlopen -Ddlsym=cm_dlsym -Ddlerror=cm_dlerror" CXXFLAGS="-O2 $JUMP"

# cmpp writes the C code of the XSPICE models, so it has to run here: compile it again for this computer.
CMPP=src/xspice/cmpp
emmake make -C "$CMPP"
mkdir -p "$CMPP/build"
"${CC_FOR_BUILD:-cc}" -O1 -w -I"../$CMPP" -I"$CMPP" -I../src/include -o "$CMPP/build/cmpp" \
    ../"$CMPP"/{main,file_buffer,util,pp_ifs,pp_lst,pp_mod,read_ifs,writ_ifs}.c "$CMPP"/{ifs_lex,ifs_yacc,mod_lex,mod_yacc}.c

# ngspice asks libtool for a shared library, which emcc can not make. A static one is all the last step needs.
emmake make -j"$JOBS" STATIC=-static libngspice_la_CFLAGS=-static libngspice_la_LDFLAGS= \
    cmpp=../cmpp/build/cmpp CMPP=../cmpp/build/cmpp

ICM=src/xspice/icm
sed -n '/^bool cm_getvar(/,/^}/p; /^#define DFLT_BUF_SIZE/,$p' "../$ICM/dlmain.c" > "$ICM/helpers.h"

mkdir -p "$OUT"
emcc -O2 $JUMP -I../src/include -Isrc/include -I"$ICM" "$HERE/bridge.c" "$HERE/codemodels.c" \
    "$ICM"/*/*/{cfunc,ifspec}.o "$ICM"/*/*/udnfunc.o "$ICM"/{msline,tline}_common.o src/.libs/libngspice.a -lstdc++ \
    -o "$OUT/ngspice.js" \
    -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker,node \
    -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=2GB -sSTACK_SIZE=1MB \
    -sINCOMING_MODULE_JS_API=locateFile,print,printErr \
    -sEXPORTED_RUNTIME_METHODS=FS,ccall
cp ../COPYING "$OUT/COPYING"
ls -l "$OUT"
