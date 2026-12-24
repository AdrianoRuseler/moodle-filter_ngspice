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
 * Writes numbers with SI prefixes, in the way of the person's language.
 *
 * @module     filter_ngspice/numbers
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    const PREFIXES = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\u00b5'], [1e-9, 'n'], [1e-12, 'p'],
        [1e-15, 'f']];

    // The decimal separator of the person's language: 1.5 or 1,5.
    let decimal = '.';

    // The SI prefix that suits a value: 0.002 gives [1e-3, 'm'].
    const prefix = (v) => {
        const size = Math.abs(v) * (1 + 1e-9);
        return PREFIXES.find((p) => size >= p[0]) || [1, ''];
    };

    const round = (v, digits) => Number(v.toPrecision(digits || 4)).toString().replace('.', decimal);

    const withUnit = (v, unit, digits) => {
        const p = prefix(v);
        return `${round(v / p[0], digits)} ${p[1]}${unit}`.trim();
    };

    // The same, but dB, degrees and numbers without a unit get no prefix.
    const full = (v, unit, digits) => (unit === 'dB' || unit === '\u00b0' || !unit ? `${round(v, digits)} ${unit}`.trim() :
        withUnit(v, unit, digits));

    return {
        prefix,
        round,
        withUnit,
        full,
        setDecimal: (separator) => {
            decimal = separator || '.';
        },
    };
});
