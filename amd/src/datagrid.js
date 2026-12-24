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
 * Shows values in a table with Grid.js, which can be sorted and has pages.
 *
 * @module     filter_ngspice/datagrid
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    // The version of vendor/gridjs. Browsers keep the old files if it does not change.
    const VERSION = '6.2.0';
    const PAGE = 20;

    // Grid.js is loaded for the first table and not with the page.
    let loading = null;
    const load = (folder) => {
        const style = () => new Promise((resolve, reject) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = `${folder}/mermaid.min.css?v=${VERSION}`;
            link.onload = resolve;
            link.onerror = () => reject(new Error('Grid.js'));
            document.head.append(link);
        });
        const script = () => new Promise((resolve, reject) => {
            require([`${folder}/gridjs.umd.js?v=${VERSION}`], resolve, reject);
        });
        loading = loading || Promise.all([script(), style()]).then((loaded) => loaded[0]).catch((error) => {
            loading = null;
            throw error;
        });
        return loading;
    };

    /**
     * Adds a table.
     *
     * @param {String} folder The address of vendor/gridjs
     * @param {Element} out The place for the table
     * @param {Array} columns [{name, values, show}], where show(value) gives the text of a value
     * @param {Object} texts The texts in the person's language
     * @returns {Promise} Done when Grid.js has the table
     */
    const draw = async(folder, out, columns, texts) => {
        const {Grid} = await load(folder);
        const place = document.createElement('div');
        // The buttons of Grid.js have no type, so inside a quiz they would send the form.
        const tame = () => place.querySelectorAll('button:not([type])').forEach((button) => {
            button.type = 'button';
        });
        new MutationObserver(tame).observe(place, {childList: true, subtree: true});
        out.append(place);
        const length = columns[0].values.length;
        const grid = new Grid({
            columns: columns.map((c, i) => ({
                id: `c${i}`,
                name: c.name,
                formatter: (v) => c.show(v),
                // Room for the name beside the sort arrows.
                minWidth: `${Math.min(c.name.length * 9 + 48, 320)}px`,
            })),
            data: Array.from({length}, (row, i) => columns.map((c) => c.values[i])),
            sort: true,
            pagination: length > PAGE ? {limit: PAGE} : false,
            style: {
                th: {padding: '6px 12px', color: '#444'},
                td: {padding: '4px 12px', whiteSpace: 'nowrap'},
                footer: {padding: '6px 12px'},
            },
            language: {
                sort: {sortAsc: texts.gridascending, sortDesc: texts.griddescending},
                pagination: {
                    previous: texts.gridprevious,
                    next: texts.gridnext,
                    firstPage: texts.gridfirst,
                    lastPage: texts.gridlast,
                    navigate: (page, pages) => `${texts.gridpage} ${page} / ${pages}`,
                    page: (page) => `${texts.gridpage} ${page}`,
                    showing: texts.gridrows,
                    to: '\u2013',
                    of: '/',
                    // Grid.js would put an English word in the place of an empty text.
                    results: '\u00a0',
                },
            },
        });
        grid.render(place);
        tame();
    };

    return {draw};
});
