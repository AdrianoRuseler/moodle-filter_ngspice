# Samples

Circuits to copy into a Moodle page, for every simulation and every extra SPICE line that works with the ngspice 45.2 of this plugin.

1. Copy a block, from `<pre` to `</pre>`.
2. In Moodle, edit a page and open its HTML source (in TinyMCE: Tools > Source code).
3. Paste, save, and click "Run simulation" on the page.

Blocks with `ngspice-netlist` show a netlist. Blocks with `ngspice-draw` show a drawing board; their `spice` lines are what is in the field
"Extra SPICE lines" under the board, where the word `spice` is not needed.

The test `tests/js/samples.test.mjs` runs every block in this folder.

## Simulations

| Sample | Command | Shows | In Moodle |
|---|---|---|---|
| [operating-point](simulations/operating-point.md) | `.op` | voltages and currents at rest | full |
| [dc-sweep](simulations/dc-sweep.md) | `.dc` | source, two sources, resistor, temperature | full |
| [transient](simulations/transient.md) | `.tran` | time, with every kind of source signal | full |
| [ac-sweep](simulations/ac-sweep.md) | `.ac` | frequency: `dec`, `oct`, `lin` | full |
| [noise](simulations/noise.md) | `.noise` | noise spectrum | partly |
| [transfer-function](simulations/transfer-function.md) | `.tf` | gain and resistances | partly |
| [sensitivity](simulations/sensitivity.md) | `.sens` | effect of each value | partly |
| [pole-zero](simulations/pole-zero.md) | `.pz` | poles and zeros | partly |
| [distortion](simulations/distortion.md) | `.disto` | harmonics | partly |
| [s-parameters](simulations/s-parameters.md) | `.sp` | two-port parameters | partly |

"Partly": ngspice calculates it, but the plugin was made for the first four. The sample says what to look out for.

Use one analysis in each circuit. With several, only the last result is shown.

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

A line that begins with `*` is a comment, and one that begins with `+` continues the line before. Extra lines never count for the
grade of a quiz.

## What does not work

| Line | What happens |
|---|---|
| `.step`, `.pss` | not in this ngspice. For steps use a `.dc` sweep with two sources, a resistor or the temperature |
| `.op`, `.tran`, `.ac`, `.dc`, `.noise`, `.tf`, `.pz`, `.disto`, `.sens`, `.sp` as an extra line | refused: choose the analysis in the fields of the board. "Other" takes any of them |
| `.include`, `.inc`, `.lib`, `.endl` | refused on boards: there are no files. Paste the `.model` or `.subckt` lines instead |
| `.control`, `.endc`, `.end`, `.title` | refused on boards |
| `.print`, `.four`, `.width`, `.csparam` | accepted, but nothing is shown |
| `.meas ... DERIV` | not in this ngspice. Use `plot deriv(v(out))` |
