# Samples

[Português](pt_br/README.md)

Circuits to copy into a Moodle page, for every simulation and every extra SPICE line that works with the ngspice 47 of this plugin.

1. Copy a block, from `<pre` to `</pre>`.
2. In Moodle, edit a page and open its HTML source (in TinyMCE: Tools > Source code).
3. Paste, save, and click "Run simulation" on the page.

Blocks with `ngspice-netlist` show a netlist. Blocks with `ngspice-draw` show a drawing board; their `spice` lines are what is in the field
"Extra SPICE lines" under the board, where the word `spice` is not needed. For an analysis other than `.op`, `.tran`, `.ac` and `.dc` on a
board, choose "SPICE text" as the analysis.

The test `tests/js/samples.test.mjs` runs every block in this folder.

## Simulations

| Sample | Command | Shows |
|---|---|---|
| [operating-point](simulations/operating-point.md) | `.op` | voltages and currents at rest |
| [dc-sweep](simulations/dc-sweep.md) | `.dc` | source, two sources, resistor, temperature |
| [transient](simulations/transient.md) | `.tran` | time, with every kind of source signal |
| [ac-sweep](simulations/ac-sweep.md) | `.ac` | frequency: `dec`, `oct`, `lin` |
| [noise](simulations/noise.md) | `.noise` | noise spectrum |
| [transfer-function](simulations/transfer-function.md) | `.tf` | gain and resistances |
| [sensitivity](simulations/sensitivity.md) | `.sens` | effect of each value |
| [pole-zero](simulations/pole-zero.md) | `.pz` | poles and zeros |
| [distortion](simulations/distortion.md) | `.disto` | harmonics |
| [s-parameters](simulations/s-parameters.md) | `.sp` | two-port parameters |

Use one analysis in each circuit. With several, only the last result is shown.

## Parts of the board

| Sample | Parts |
|---|---|
| [transistors](parts/transistors.md) | JFET, MESFET, MOSFET with substrate, power MOSFET, and the models BSIM, HiSIM, VBIC, HICUM |
| [switches-and-sources](parts/switches-and-sources.md) | switches, controlled sources, sources with a formula |
| [op-amps](parts/op-amps.md) | custom op-amp, LM324, LM358, TL072, TL082, OPA171 |
| [diodes-and-transistors](parts/diodes-and-transistors.md) | 95 real parts: 1N4007, 1N5819, BC847B, 2N7002 and others |
| [leds-and-zeners](parts/leds-and-zeners.md) | 8 LEDs and 28 Zener diodes: curves, resistor, regulator, clipper |
| [power-mosfets](parts/power-mosfets.md) | 16 power MOSFETs: logic level, gate resistor, motor with PWM, high-side switch |
| [jfets](parts/jfets.md) | 29 JFETs with part numbers: curves, amplifier, switch, constant current |
| [pwm-controllers](parts/pwm-controllers.md) | TL494 and SG3525A: outputs, converter from 12 V to 5 V, motor speed |
| [timer-555](parts/timer-555.md) | oscillator, one pulse, blinking LED, pulse width modulation, Schmitt trigger |
| [transformers-and-lines](parts/transformers-and-lines.md) | transformer, transmission lines |
| [xspice-blocks](parts/xspice-blocks.md) | 68 analog and digital blocks |

These parts are under "More parts" on a board. They work in quizzes too, when the question allows them.

## Extra SPICE lines

| Sample | Lines | Boards in quizzes, and students on `ngspice-sim` |
|---|---|---|
| [measurements](extra-lines/measurements.md) | `.meas`, `.measure` | yes |
| [plots](extra-lines/plots.md) | `plot`, `.plot` | yes |
| [starting-values](extra-lines/starting-values.md) | `.ic`, `.nodeset` | yes |
| [temperature-and-options](extra-lines/temperature-and-options.md) | `.temp`, `.options`, `.option` | yes |
| [parameters](extra-lines/parameters.md) | `.param`, `.func`, `.if`, `.elseif`, `.else`, `.endif` | yes, without lines for parts |
| [choose-signals](extra-lines/choose-signals.md) | `.save`, `.probe` | yes |
| [models-and-subcircuits](extra-lines/models-and-subcircuits.md) | `.model`, `.subckt`, `.ends`, `.global` | no: they need lines for parts |
| [parts](extra-lines/parts.md) | `K`, `B`, `E`, `F`, `G`, `H`, `T`, `X` and other parts | no |
| [digital](extra-lines/digital.md) | `A` and `U` parts, 74xx | no |

A line that begins with `*` is a comment, and one that begins with `+` continues the line before. Extra lines never count for the
grade of a quiz.

## What does not work

| Line | What happens |
|---|---|
| `NMOS(LEVEL=60)` in a netlist with fewer than six nodes | ends ngspice. Write `M1 drain gate source backgate body heat model`; a board does it by itself |
| `PMF(LEVEL=5)`, `PMF(LEVEL=6)`, `PMOS(LEVEL=60)` in a netlist | are N types without `PHFET=1` or `PSOI=1`; a board adds it |
| `.step`, `.pss` | not in this ngspice. For steps use a `.dc` sweep with two sources, a resistor or the temperature |
| `.op`, `.tran`, `.ac`, `.dc`, `.noise`, `.tf`, `.pz`, `.disto`, `.sens`, `.sp` as an extra line | refused: choose the analysis in the fields of the board. "SPICE text" takes any of them |
| `.include`, `.inc`, `.lib`, `.endl` | refused on boards: there are no files. Paste the `.model` or `.subckt` lines instead |
| `.control`, `.endc`, `.end`, `.title` | refused on boards |
| `.print`, `.four`, `.width`, `.csparam` | accepted, but nothing is shown |
| `.meas ... DERIV` | not in this ngspice. Use `plot deriv(v(out))` |
