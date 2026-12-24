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
 * Reads the results of .noise, .tf, .sens, .pz, .disto and .sp, which ngspice gives with names and types of their own.
 * No page code here.
 *
 * @module     filter_ngspice/special
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    const UNITS = {v: 'V', i: 'A', r: '\u03a9', c: 'F', l: 'H'};
    const PER_HERTZ = {'voltage-density': 'V/\u221aHz', 'current-density': 'A/\u221aHz'};

    // The words of an analysis line, without the first. Null when the netlist does not have it.
    const line = (netlist, name) => {
        const m = new RegExp(`^[ \\t]*\\.${name}[ \\t]+(.+)$`, 'im').exec(netlist);
        return m ? m[1].replace(/[;$].*$/, '').trim().replace(/\s*([(,])\s*/g, '$1').replace(/\s+\)/g, ')').split(/\s+/) : null;
    };

    const kindOf = (netlist) => ['noise', 'tf', 'pz', 'disto', 'sens', 'sp'].find((name) => line(netlist, name)) || '';

    // The unit of one quantity divided by another.
    const ratio = (over, under) => {
        if (over === under) {
            return '';
        }
        return {'V/A': '\u03a9', 'A/V': 'S'}[`${over}/${under}`] || (over && under ? `${over}/${under}` : '');
    };

    // The name in v(r1) is r1.
    const bare = (name) => name.replace(/^[vi]\((.*)\)$/i, '$1');

    // What else ngspice has to calculate. The total noise is in a set of results of its own.
    const totals = (netlist) => (kindOf(netlist) === 'noise' ? ['noise2.onoise_total', 'noise2.inoise_total'] : []);

    // The products of a .disto analysis: harmonics, or with a second signal the sums and differences of the frequencies.
    const products = (netlist) => ((line(netlist, 'disto') || []).length > 4 ? ['F1 + F2', 'F1 \u2212 F2', '2 F1 \u2212 F2'] :
        ['secondharmonic', 'thirdharmonic']);

    // Each product has a set of results, and ngspice gives only the last one. The others need the names of the nodes.
    const harmonics = (netlist, data) => {
        const nodes = data.filter((d) => d.type === 'voltage' && !/[#.]|ngplot\d/.test(d.name)).map((d) => d.name);
        return products(netlist).map((title, i) => ({
            title,
            signals: nodes.map((name) => ({name, expression: `disto${i + 1}.${name}`})),
        }));
    };

    // Rows of .tf: {key or name, value, unit}. A key is a text in the person's language.
    const transfer = (netlist, data) => {
        const [output, source] = line(netlist, 'tf');
        const [over, under] = [output, source].map((name) => UNITS[name[0].toLowerCase()] || '');
        const find = (pattern) => (data.find((d) => pattern.test(d.name)) || {values: [NaN]}).values[0];
        return [
            {name: `${output}/${source}`, value: find(/transfer_function/i), unit: ratio(over, under)},
            {key: 'inputresistance', value: find(/input_impedance/i), unit: '\u03a9'},
            {key: 'outputresistance', value: find(/output_impedance/i), unit: '\u03a9'},
        ];
    };

    // Signals of .sens: the parts, and the values of their models that have an effect. Multipliers and the like are left out.
    const sensitivities = (netlist, data) => {
        const output = UNITS[line(netlist, 'sens')[0][0].toLowerCase()] || '';
        const size = (v) => (typeof v === 'object' ? Math.hypot(v.real, v.img) : Math.abs(v));
        return data.filter((d) => d.type !== 'frequency').map((d) => {
            const name = bare(d.name);
            const main = !/[:_]/.test(name);
            return {name, main, values: d.values, unit: main ? ratio(output, UNITS[name[0].toLowerCase()]) : '',
                effect: Array.from(d.values).some((v) => size(v) > 0)};
        }).filter((s) => s.main || s.effect && !/_(m|scale|d?temp|acmag|acphase)$|:tnom$/.test(s.name))
            .sort((a, b) => b.main - a.main || (a.name < b.name ? -1 : 1));
    };

    // Rows of .pz: {name, real, imag, hertz}.
    const poles = (data) => data.filter((d) => /^v\((pole|zero)\(\d+\)\)$/i.test(d.name)).map((d) => {
        const v = d.values[0];
        const [real, imag] = typeof v === 'object' ? [v.real, v.img] : [v, 0];
        return {name: bare(d.name), real, imag, hertz: Math.hypot(real, imag) / 2 / Math.PI};
    });

    return {PER_HERTZ, kindOf, totals, harmonics, transfer, sensitivities, poles};
});
