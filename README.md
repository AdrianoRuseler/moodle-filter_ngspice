# filter_ngspice

[![Moodle Plugin CI](https://github.com/AdrianoRuseler/moodle-filter_ngspice/actions/workflows/moodle-ci.yml/badge.svg)](https://github.com/AdrianoRuseler/moodle-filter_ngspice/actions/workflows/moodle-ci.yml)

Runs SPICE netlists in Moodle pages with ngspice compiled to WebAssembly (ngspice 47 with XSPICE, for digital parts such as 74xx).
Everything runs in the student's browser. It does not grade. A student's own drawing is kept only in
that student's browser.

Tested on Moodle 4.5 with Chrome.

## Install
Site administration > Plugins > Install plugins: upload the zip. Then set "ngspice circuits" to On under
Plugins > Filters > Manage filters.

## Use
In the HTML source of a page:

    <pre class="ngspice-netlist">RC step response
    V1 in 0 PULSE(0 5 0 1n 1n 10m 20m)
    R1 in out 1k
    C1 out 0 1u
    .tran 10u 5m
    .end</pre>

The first line is always the title. Include one analysis: .op, .dc, .ac, .tran, .noise, .tf, .sens,
.pz, .disto or .sp. The folder [samples](samples/README.md) has
circuits to copy for every analysis and every extra SPICE line, also [in Portuguese](samples/pt_br/README.md).

80 chips of the families 74HC and 74LS are included. A drawing board has them as one part, whose model and gate are chosen from a
list and whose pins have the numbers of the real chip. A netlist uses them by name: `X1 a b y 74HC00`. See
[digital](samples/extra-lines/digital.md).

The netlist is coloured while it is edited: the title, comments, part names, nodes, values, models and dot commands each have
their own colour. No setting is needed. The lines are numbered as ngspice counts them, so "Error on line 5" is line 5 of the box.
The extra SPICE lines of a drawing board have the same colours, and numbers of their own that begin at 1.

Tick the boxes under a plot to show or hide signals. Point at a curve to read its values. The plots use the Chart.js that comes with Moodle. "Show data points" lists the
numbers behind the plots in a table (Tabulator) that can be sorted and copied to a spreadsheet; an .op analysis gives such a table at once.
"Download CSV" saves the same numbers with twelve digits, and with the separators of the person's language, for a spreadsheet.
"Download SVG" under a plot saves it as a picture for a report, and "Download Vega-Lite" as a
[Vega-Lite](https://vega.github.io/vega-lite/) file (.vl.json) with its data, which can be changed in the
[Vega editor](https://vega.github.io/editor/). Both have only the signals that are ticked. The SVG is drawn by Vega-Lite in the browser.
"Show log" and "Download log" give what ngspice wrote, also when a simulation fails. A nested sweep draws one labelled curve per value:
`.dc VDS 0 5 0.05 VGS 2 4 1`.

## Drawing mode

    <pre class="ngspice-draw">.tran 10u 5m</pre>

shows an empty board; the plugin writes the netlist. To give students a starting circuit, draw it, click "Copy code
for a Moodle page", and paste that code into the HTML source of a page. Only people who can edit activities
(moodle/course:manageactivities) see that button.

"Download circuit (SVG)" saves the drawing as a picture for a report: only the circuit, as large as it is, on white.

"Help" under the board shows how to draw and which keys there are.

Drag over an area, or use Shift+click, to select several parts. Ctrl+C, Ctrl+X and Ctrl+V work between boards and pages,
and the code of a drawing can be pasted into a board. In quizzes, copies stay inside the page.

Zoom with the buttons under the board, Ctrl+mouse wheel, two fingers, or the keys + - 0. Zoomed in, move the view with
"Move view", the middle mouse button, or Space and drag.

## Extra SPICE lines

The field under a drawing takes lines such as

    .meas tran vmax MAX v(out)
    .temp 50
    plot v(in)-v(out)
    plot v(out) vs v(in) title "Transfer curve" xlimit 0 5
    K1 L1 L2 0.99

Each plot command adds a plot below the voltage and current plots. In netlists write plot or .plot. The results of .meas are in a table above the plots, also on netlist pages. On ngspice-sim boards for students and in quizzes only
dot commands are accepted. The grading service never uses these lines.

## Simulation mode

    <pre class="ngspice-sim">...code of a drawing...</pre>

is the same board for teachers. Students can only change the values of the parts and the analysis, and run the simulation.
A teacher is anyone with the capability moodle/course:viewhiddenactivities.

"More parts" has MOSFETs with a substrate pin, power MOSFETs, JFETs, MESFETs, switches, controlled sources, a source with a formula,
transformers, transmission lines and 68 XSPICE blocks. "Model" of a transistor chooses its LEVEL, such as BSIM4 or VBIC. Parts of
ngspice that read files are not there.

The "Model" menu of a JFET also has 29 real transistors, such as J201, 2N3819 and J175. "Model values" shows their values; a change
makes a transistor with values of its own. They come from JFET.LIB of Spectrum Software, which has one model for each manufacturing
process: see `samples/parts/jfets.md`.

A diode, NPN, PNP or NMOS has real parts in its "Model" menu too, 95 of them, such as 1N4007, 1N5819, BC847B and 2N7002: see
`samples/parts/diodes-and-transistors.md`. They are models of Diodes Incorporated. Their texts are in `amd/src/models.js` with the
notices of the manufacturer, whose terms apply to them, not the licence of this plugin.

An LED has 8 models by colour and a Zener diode has 28 part numbers, such as 1N4733A and BZX55C5V1: see `samples/parts/leds-and-zeners.md`.
They are typical values from general lists, not models of the manufacturers. So are the 16 power MOSFETs, such as IRF540N, IRLZ44N and
IRF9540, in the menus of NMOS and PMOS: see `samples/parts/power-mosfets.md`.

The 555 timer (UA555) has its eight pins. RESET, VCC, GND, TRIG and THRES must be connected.

The PWM controller is a TL494 or an SG3525A with its 16 pins, whose numbers are those of the chip.

The op-amp has a "Model" menu: "Custom" with values of its own (gain, GBW, SR...), or the models of LM324, LM358, TL072, TL082 and
OPA171 from their manufacturers. These have pins for the supply. Their texts are in `amd/src/opamps.js` with the notices of the
manufacturers, whose terms apply to them, not the licence of this plugin.

The ⓘ button beside "Model values" shows a table with all parameters of that model: name, meaning, unit, default and an example.
Names, defaults and the texts of the large models (BSIM, HiSIM, VBIC, HICUM...) come from ngspice itself, in English; the others are
also in Portuguese. `tools/ngspice-wasm/parameters.mjs` writes these tables. A resistor, capacitor or inductor without a value takes
it from the model values, for example `RSH=50 L=10u W=1u`.

Transistors, diodes, LEDs and op-amps start as generic teaching models. "Model values" of a part takes SPICE parameters
such as IS=2.5n N=1.75; empty goes back to the generic model. Op-amps know GAIN, GBW, SR, RIN, ROUT and VOS.

## For quizzes

The question type qtype_ngspice uses this plugin for its drawing board and grades on the server.

## Change the code

Edit the files in amd/src, then build them inside a Moodle 4.5 checkout with the plugin in filter/ngspice:

    npm ci
    cd filter/ngspice && npx grunt amd

Commit amd/build too: the workflow fails when it does not match amd/src. Raise WORKER_VERSION in amd/src/viewer.js when
vendor/worker.js changes, and the same number in vendor/worker.js when ngspice or vendor/ngspice/engine.js changes.

ngspice itself (vendor/ngspice/ngspice.js and ngspice.wasm) is compiled with Emscripten:

    tools/ngspice-wasm/build.sh 47

Or without installing anything: Actions > Build ngspice > Run workflow. Put the files of its artifact in vendor/ngspice, raise the
two numbers above and change the version in thirdpartylibs.xml and at the top of this file. The same workflow also runs on pull
requests that change the build.

Tests:

    node --test tests/js/*.test.mjs                      # drawings, plot commands and ngspice, without Moodle
    vendor/bin/phpunit -c filter/ngspice                 # in Moodle, after setting up its PHPUnit site
    vendor/bin/behat --tags=@filter_ngspice              # in Moodle, after setting up its Behat site

.github/workflows/moodle-ci.yml runs all of them, and Moodle's code style checks, on every push and pull request with
Moodle 5.3, PHP 8.4 and PostgreSQL. To test every supported Moodle, from 4.5 to 5.3, start it by hand: Actions > Moodle Plugin
CI > Run workflow. Do this before a release.
