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
 * Writes data points as a CSV file for a spreadsheet.
 *
 * @module     filter_ngspice/csv
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    // A spreadsheet takes a text such as -i(v1) for a formula, but not (-i(v1)).
    const safe = (text) => (/^[-+=@]/.test(text) ? `(${text})` : text);

    const heading = ({name, unit}) => (!unit || name.endsWith(`(${unit})`) ? safe(name) : `${safe(name)} (${unit})`);

    /**
     * One value, as a spreadsheet of the person's language reads it.
     *
     * @param {Number|String|null} v The value
     * @param {String} decimal The decimal separator
     * @returns {String}
     */
    const cell = (v, decimal) => {
        if (v === null) {
            return '';
        }
        // Twelve digits: all that ngspice knows, without the noise of binary numbers.
        return typeof v === 'number' ? String(Number(v.toPrecision(12))).replace('.', decimal) : safe(v);
    };

    /**
     * The text of the file.
     *
     * @param {Array} columns [{name, unit, values}], where the values are numbers, texts, or null for no value
     * @param {String} decimal The decimal separator of the person's language
     * @param {String} separator The list separator of the person's language
     * @returns {String}
     */
    const write = (columns, decimal, separator) => {
        const between = !separator || separator === decimal ? ';' : separator;
        const quote = (text) => (/["\r\n]/.test(text) || text.includes(between) ? `"${text.replace(/"/g, '""')}"` : text);
        const lines = [columns.map((c) => quote(heading(c))).join(between)];
        columns[0].values.forEach((first, i) => lines.push(columns.map((c) => quote(cell(c.values[i], decimal))).join(between)));
        return lines.join('\r\n') + '\r\n';
    };

    const download = (text, name, type) => {
        const link = document.createElement('a');
        // The mark at the start tells Excel and Notepad that the file is UTF-8. Programs that read JSON stop at it.
        const mark = type && !type.startsWith('text/') ? '' : '\ufeff';
        link.href = URL.createObjectURL(new Blob([mark, text], {type: `${type || 'text/csv'};charset=utf-8`}));
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    };

    return {cell, write, download};
});
