/* Bridge between vendor/ngspice/engine.js and the shared library interface of ngspice (sharedspice.h). */
#include <stdbool.h>
#include <emscripten.h>
#include "ngspice/sharedspice.h"

/* ngspice puts "stdout " or "stderr " before each line. */
EM_JS(void, js_line, (const char *line), {
    Module["onLine"](UTF8ToString(line));
});

/* After this call ngspice can not be used again, so leave the C code at once. */
EM_JS(void, js_exit, (int status), {
    throw new Error("ngspice stopped with status " + status);
});

static int on_line(char *line, int id, void *user) {
    (void) id; (void) user;
    js_line(line);
    return 0;
}

static int on_exit_wanted(int status, bool now, bool quit, int id, void *user) {
    (void) now; (void) quit; (void) id; (void) user;
    js_exit(status);
    return 0;
}

EMSCRIPTEN_KEEPALIVE int engine_init(void) {
    int failed = ngSpice_Init(on_line, 0, on_exit_wanted, 0, 0, 0, 0);
    /* All XSPICE models are linked in: see codemodels.c. The name is not used. */
    return failed ? failed : ngSpice_Command("codemodel xspice");
}

EMSCRIPTEN_KEEPALIVE int engine_command(const char *command) {
    return ngSpice_Command((char *) command);
}
