/* The XSPICE models as a part of ngspice. ngspice loads them from files with dlopen(), which is not possible here.
   build.sh renames the calls to the functions below, so that they do not mix with those of Emscripten. */
#include <stdarg.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ngspice/config.h"
#include "ngspice/devdefs.h"
#include "ngspice/evtudn.h"
#include "ngspice/dllitf.h"
#include "ngspice/cpextern.h"
#include "ngspice/dstring.h"
#include "ngspice/inertial.h"
#include "spice2poly/cmextrn.h"
#include "analog/cmextrn.h"
#include "digital/cmextrn.h"
#include "xtradev/cmextrn.h"
#include "xtraevt/cmextrn.h"
#include "table/cmextrn.h"
#include "tlines/cmextrn.h"
#include "xtraevt/udnextrn.h"

static SPICEdev *models[] = {
#include "spice2poly/cminfo.h"
#include "analog/cminfo.h"
#include "digital/cminfo.h"
#include "xtradev/cminfo.h"
#include "xtraevt/cminfo.h"
#include "table/cminfo.h"
#include "tlines/cminfo.h"
    NULL
};
static int model_count = sizeof(models) / sizeof(models[0]) - 1;

static Evt_Udn_Info_t *nodes[] = {
#include "xtraevt/udninfo.h"
    NULL
};
static int node_count = sizeof(nodes) / sizeof(nodes[0]) - 1;

struct coreInfo_t *coreitf;

static void *get_models(void) { return models; }
static void *get_model_count(void) { return &model_count; }
static void *get_nodes(void) { return nodes; }
static void *get_node_count(void) { return &node_count; }
static void *get_core(void) { return &coreitf; }

void *cm_dlopen(const char *name, int mode) { (void) name; (void) mode; return models; }
char *cm_dlerror(void) { return "not part of this ngspice"; }
void *cm_dlsym(void *restrict lib, const char *restrict name) {
    (void) lib;
    return !strcmp(name, "CMdevs") ? (void *) get_models : !strcmp(name, "CMdevNum") ? (void *) get_model_count :
        !strcmp(name, "CMudns") ? (void *) get_nodes : !strcmp(name, "CMudnNum") ? (void *) get_node_count :
        !strcmp(name, "CMgetCoreItfPtr") ? (void *) get_core : NULL;
}

/* Functions that ngspice adds to every file of models: build.sh takes them from its dlmain.c. */
#include "helpers.h"
