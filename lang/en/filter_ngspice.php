<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * English strings.
 *
 * @package    filter_ngspice
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['acamplitude'] = 'AC amplitude';
$string['amplitude'] = 'Amplitude';
$string['analysis'] = 'Analysis';
$string['axisfrequency'] = 'frequency';
$string['axistime'] = 'time';
$string['badmodel'] = 'The model values of % must look like IS=1e-14 N=1.';
$string['badname'] = 'The name "%" cannot be used, or is used twice.';
$string['badplot'] = 'This plot command cannot be read: "%". Example: plot v(in)-v(out) i(v1)';
$string['badvalue'] = '% needs a value, for example 1k, 10u or 100n.';
$string['board'] = 'Circuit drawing board';
$string['chip'] = 'Model';
$string['commandanalysis'] = 'Extra SPICE lines: choose the analysis in the fields above instead of writing "%".';
$string['commanddot'] = 'Extra SPICE lines: only plot and commands that begin with a dot can be used here, not "%".';
$string['commandforbidden'] = 'Extra SPICE lines: "%" cannot be used.';
$string['commands'] = 'Extra SPICE lines (.meas, plot, .ic, .temp, .options...)';
$string['commandsungraded'] = 'Only for the simulation here. These lines are not used for the grade.';
$string['copied'] = 'Copied';
$string['copy'] = 'Copy';
$string['copyfailed'] = 'Could not copy';
$string['copynetlist'] = 'Copy SPICE netlist';
$string['copypagecode'] = 'Copy code for a Moodle page';
$string['current'] = 'Current';
$string['cut'] = 'Cut';
$string['delete'] = 'Delete';
$string['details'] = 'Details';
$string['downloadcsv'] = 'Download CSV';
$string['downloadlog'] = 'Download log';
$string['edit'] = 'Edit';
$string['exitfullscreen'] = 'Exit full screen';
$string['filtername'] = 'ngspice circuits';
$string['frequency'] = 'Frequency (Hz)';
$string['from'] = 'From';
$string['fromfrequency'] = 'From (Hz)';
$string['fullscreen'] = 'Full screen';
$string['gain'] = 'Current gain (BF)';
$string['gate'] = 'Gate';
$string['givenpart'] = '% is part of the task: you can move it, but not change or delete it.';
$string['gridhint'] = 'To copy to a spreadsheet, drag over cells or click a heading, then press Ctrl+C. The arrows in a heading sort the table.';
$string['hidelog'] = 'Hide log';
$string['hidepoints'] = 'Hide data points';
$string['high'] = 'High level';
$string['hint'] = 'Drag from a pin to draw a wire. Select a part to change it; to select several, drag over them or use Shift+click. Keys: R rotate, M mirror, Delete, W wire, Esc, Ctrl+C copy, Ctrl+X cut, Ctrl+V paste, Ctrl+A select all, Ctrl+Z undo. Ctrl+mouse wheel zooms.';
$string['hintempty'] = 'Pick a part above, then click the board to place it. Drag from pin to pin to wire. Every circuit needs a ground.';
$string['hintplace'] = 'Click the board to place the part. Esc cancels.';
$string['hintsim'] = 'Click a part to change its values, then run the simulation. The circuit itself cannot be changed. Ctrl+mouse wheel zooms.';
$string['hintwire'] = 'Release or click on a pin or wire to connect. Click an empty spot for a corner. Esc cancels.';
$string['imaginarypart'] = 'Imaginary part';
$string['inputnoise'] = 'Noise referred to the input';
$string['inputresistance'] = 'Input resistance';
$string['kindac'] = 'AC (for a frequency sweep)';
$string['kindacsweep'] = 'Frequency sweep (AC)';
$string['kindcustom'] = 'SPICE text';
$string['kinddc'] = 'Constant (DC)';
$string['kinddcsweep'] = 'DC sweep';
$string['kindop'] = 'Operating point (DC)';
$string['kindpulse'] = 'Square wave';
$string['kindsine'] = 'Sine';
$string['kindtran'] = 'Over time (transient)';
$string['level'] = 'DC level';
$string['low'] = 'Low level';
$string['measurements'] = 'Measurements';
$string['mirror'] = 'Mirror';
$string['model'] = 'Model values';
$string['modelexample'] = 'Example: %';
$string['moveview'] = 'Move view';
$string['netlist'] = 'SPICE netlist';
$string['noacsource'] = 'A frequency sweep needs a source of the shape "AC". Select your source and change its shape.';
$string['nodata'] = 'The simulation gave no result. Check the netlist and its analysis line (.op, .dc, .ac or .tran).';
$string['nodename'] = 'Node name';
$string['nodistortion'] = 'There is no distortion to show. The input source needs DISTOF1 and an amplitude, and the circuit a part such as a diode or a transistor.';
$string['noground'] = 'The circuit has no ground. Add the ground symbol and connect it.';
$string['noparts'] = 'The board is empty. Pick a part above and place it.';
$string['nopoles'] = 'This circuit has no poles or zeros that ngspice can find.';
$string['nosweepsource'] = 'The DC sweep needs a source in the circuit. Choose one in the analysis settings.';
$string['nothingtopaste'] = 'There is no circuit to paste. Select parts and copy them first.';
$string['offset'] = 'Offset';
$string['ontime'] = 'Time high (s)';
$string['openpin'] = '% has a pin that is not connected.';
$string['outputnoise'] = 'Noise at the output';
$string['outputresistance'] = 'Output resistance';
$string['partam'] = 'Ammeter';
$string['partc'] = 'Capacitor';
$string['partd'] = 'Diode';
$string['partgnd'] = 'Ground';
$string['parti'] = 'Current source';
$string['partic'] = 'Digital chip (74HC, 74LS)';
$string['partl'] = 'Inductor';
$string['partlabel'] = 'Node name';
$string['partled'] = 'LED';
$string['partname'] = 'Name';
$string['partnmos'] = 'NMOS transistor';
$string['partnpn'] = 'NPN transistor';
$string['partopamp'] = 'Op-amp';
$string['partpmos'] = 'PMOS transistor';
$string['partpnp'] = 'PNP transistor';
$string['partr'] = 'Resistor';
$string['parts'] = 'Parts';
$string['partv'] = 'Voltage source';
$string['partzener'] = 'Zener diode';
$string['paste'] = 'Paste';
$string['pasteskipped'] = '% parts were not pasted, because this task does not allow them.';
$string['period'] = 'Period (s)';
$string['pins'] = 'Pins';
$string['plotfailed'] = 'Not plotted: %. Check the names of the nodes and sources.';
$string['pluginname'] = 'ngspice circuits';
$string['privacy:metadata'] = 'The ngspice filter stores no personal data on the server. Circuits run in the browser, and a copy of a student\'s own drawing is kept in that browser.';
$string['realpart'] = 'Real part';
$string['redo'] = 'Redo';
$string['reset'] = 'Reset';
$string['rotate'] = 'Rotate';
$string['run'] = 'Run simulation';
$string['running'] = 'Running...';
$string['secondharmonic'] = 'Second harmonic';
$string['select'] = 'Select';
$string['selectedcount'] = '% items selected';
$string['sensitivity'] = 'Sensitivity';
$string['shape'] = 'Shape';
$string['showlog'] = 'Show log';
$string['showpoints'] = 'Show data points';
$string['signal'] = 'Signal';
$string['source'] = 'Source';
$string['sparameters'] = 'S-parameters';
$string['spicetext'] = 'SPICE text';
$string['startempty'] = 'Start with empty capacitors';
$string['step'] = 'Step';
$string['stoptime'] = 'Stop time (s)';
$string['supply'] = 'Output limit (V)';
$string['thirdharmonic'] = 'Third harmonic';
$string['timeout'] = 'The simulation took too long and was stopped.';
$string['to'] = 'To';
$string['tofrequency'] = 'To (Hz)';
$string['totalnoise'] = 'Total noise (RMS)';
$string['undo'] = 'Undo';
$string['unit'] = 'Unit';
$string['value'] = 'Value';
$string['voltage'] = 'Voltage';
$string['wire'] = 'Wire';
$string['zenervoltage'] = 'Zener voltage (V)';
$string['zoom'] = 'Zoom';
$string['zoomfit'] = 'Fit circuit';
$string['zoomin'] = 'Zoom in';
$string['zoomout'] = 'Zoom out';
$string['zoomwhole'] = 'Show the whole board';
