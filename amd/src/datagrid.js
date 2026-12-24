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
 * Shows values in a table with Tabulator. The table can be sorted, scrolls, and lets a person copy cells to a spreadsheet.
 *
 * @module     filter_ngspice/datagrid
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['filter_ngspice/csv'], function(Csv) {
    // The version of vendor/tabulator. Browsers keep the old files if it does not change.
    const VERSION = '6.7.1';
    const HEIGHT = 420;

    // Tabulator is loaded for the first table and not with the page.
    let loading = null;
    const load = (folder) => {
        const style = () => new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = `${folder}/tabulator_bootstrap5.min.css?v=${VERSION}`;
            link.onload = resolve;
            link.onerror = () => reject(new Error('Tabulator'));
            document.head.append(link);
        });
        const script = () => new Promise((resolve, reject) => {
            require([`${folder}/tabulator.min.js?v=${VERSION}`], resolve, reject);
        });
        loading = loading || Promise.all([script(), style()]).then((loaded) => loaded[0]).catch((error) => {
            loading = null;
            throw error;
        });
        return loading;
    };

    // The tables on the page, so that a new run can end them.
    const tables = new Set();

    // Ends the tables in a place.
    const clear = (out) => tables.forEach((table) => {
        if (out.contains(table.element)) {
            tables.delete(table);
            table.destroy();
        }
    });

    // Tabulator reads a string as HTML. Names come from the netlist, so they are given as text.
    const plain = (text) => document.createTextNode(text);

    const order = (a, b) => {
        if (a === null || b === null) {
            return (a === null ? 0 : 1) - (b === null ? 0 : 1);
        }
        return typeof a === 'string' ? a.localeCompare(b) : a - b;
    };

    /**
     * Adds a table.
     *
     * @param {String} folder The address of vendor/tabulator
     * @param {Element} out The place for the table
     * @param {Array} columns [{name, values, show}], where show(value, row) gives the text of a value
     * @param {Object} texts The texts in the person's language
     * @param {Boolean} small True for a few results, without the text about copying
     * @returns {Promise} Done when the table can be seen
     */
    const draw = async(folder, out, columns, texts, small) => {
        const Tabulator = await load(folder);
        const frame = document.createElement('div');
        frame.className = 'filter-ngspice-table';
        const place = document.createElement('div');
        place.className = 'table-sm';
        // Tabulator starts to edit a cell on Enter, and fails when the cells cannot be edited.
        frame.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.closest('.tabulator-tableholder')) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
        frame.append(place);
        out.append(frame);
        const wide = columns.length > 2;
        const table = new Tabulator(place, {
            data: columns[0].values.map((first, row) => Object.assign({row},
                ...columns.map((c, i) => ({[`c${i}`]: c.values[row]})))),
            index: 'row',
            layout: wide ? 'fitDataFill' : 'fitColumns',
            // All results of a small table can be seen without scrolling.
            maxHeight: small ? false : HEIGHT,
            columnDefaults: {resizable: false, sorter: order},
            columns: columns.map((c, i) => ({
                title: c.name,
                field: `c${i}`,
                // The time, the frequency or the swept source stays in view.
                frozen: wide && i === 0,
                titleFormatter: () => plain(c.name),
                formatter: (cell) => plain(c.show(cell.getValue(), cell.getData().row)),
                accessorClipboard: (value) => Csv.cell(value, texts.decsep),
            })),
            // Drag over cells, or press a heading for the whole column, then Ctrl+C. The arrows in the heading sort.
            selectableRange: 1,
            selectableRangeColumns: true,
            headerSortClickElement: 'icon',
            clipboard: 'copy',
            clipboardCopyStyled: false,
            clipboardCopyRowRange: 'range',
            clipboardCopyConfig: {columnHeaders: false, rowHeaders: false},
        });
        tables.add(table);
        await new Promise((resolve) => {
            table.on('tableBuilt', resolve);
        });
        if (small) {
            return;
        }
        const hint = document.createElement('p');
        hint.className = 'small text-muted mt-1 mb-2';
        hint.textContent = texts.gridhint;
        frame.append(hint);
    };

    return {draw, clear};
});
