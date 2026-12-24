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
 * Shows what ngspice wrote during a simulation.
 *
 * @module     filter_ngspice/log
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['filter_ngspice/csv'], function(Csv) {
    // Lines about how the plugin works with ngspice, not about the circuit.
    const INTERNAL = /ngplot\d|^binary raw file|^Note: No compatibility mode|y\/n \?\s*$/;

    /**
     * The log without the prompts of ngspice and the lines about the plugin itself.
     *
     * @param {String} info What ngspice wrote
     * @param {String} version The version of ngspice
     * @returns {String}
     */
    const tidy = (info, version) => {
        const lines = info.split(/\r?\n/).map((line) => line.replace(/^(ngspice \d+ -> ?)+/, '').trimEnd())
            .filter((line) => !INTERNAL.test(line));
        return `${version || 'ngspice'}\n\n${lines.join('\n')}`.replace(/\n{3,}/g, '\n\n').trim() + '\n';
    };

    const makeButton = (text, action) => {
        const button = document.createElement('button');
        button.className = 'btn btn-secondary btn-sm me-2 mr-2 mb-2';
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', action);
        return button;
    };

    /**
     * Adds a button that shows the log and one that downloads it.
     *
     * @param {Element} out The place for the buttons and the log
     * @param {String} text The log
     * @param {Object} view Its property log tells whether the log can be seen. It is kept for the next run
     * @param {Object} texts The texts in the person's language
     */
    const draw = (out, text, view, texts) => {
        const box = document.createElement('pre');
        box.className = 'filter-ngspice-log border rounded p-2 mb-2 small';
        box.style.cssText = 'max-height:420px;overflow:auto';
        box.textContent = text;
        // Can be scrolled with the keyboard. A screen reader does not read it all after each run.
        box.tabIndex = 0;
        const place = document.createElement('div');
        place.className = 'mt-2';
        place.setAttribute('aria-live', 'off');
        const update = () => {
            toggle.textContent = view.log ? texts.hidelog : texts.showlog;
            toggle.setAttribute('aria-expanded', String(view.log));
            box.hidden = !view.log;
        };
        const toggle = makeButton('', () => {
            view.log = !view.log;
            update();
        });
        update();
        place.append(toggle, makeButton(texts.downloadlog, () => Csv.download(text, 'ngspice-log.txt', 'text/plain')), box);
        out.append(place);
    };

    return {tidy, draw};
});
