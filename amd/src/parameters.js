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
 * Finds the table of parameters that belongs to the model of a part. The tables are in vendor/ngspice/parameters, written by
 * tools/ngspice-wasm/parameters.mjs.
 *
 * @module     filter_ngspice/parameters
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['filter_ngspice/devices', 'filter_ngspice/schematic', 'filter_ngspice/models'], function(Devices, S, Models) {
    // Raise it when the tables change: browsers keep the old files.
    const VERSION = '1';
    // The tables of the transistor models, by the key of Devices.levels.
    const MOS = {'1': 'mos1', '2': 'mos2', '3': 'mos3', '6': 'mos6', '9': 'mos9', '4': 'bsim1', '5': 'bsim2',
        '8': 'bsim3', '8 3.2': 'bsim3v32', '8 3.1': 'bsim3v1', '8 3.0': 'bsim3v0',
        '14': 'bsim4', '14 4.7': 'bsim4v7', '14 4.6': 'bsim4v6', '14 4.5': 'bsim4v5',
        '10': 'b4soi', '55': 'b3soifd', '56': 'b3soidd', '57': 'b3soipd', '60': 'soi3', '68': 'hisim2',
        '73': 'hisimhv2', '73 1.24': 'hisimhv1'};
    const BJT = {'1': 'bjt', '4': 'vbic', '8': 'hicum2'};
    const JFET = {'1': 'jfet', '2': 'jfet2'};
    const MESFET = {'1': 'mes', '2': 'mesa', '3': 'mesa', '4': 'mesa', '5': 'hfet1', '6': 'hfet2'};
    const LEVELS = {NMOS: MOS, PMOS: MOS, NMOS4: MOS, PMOS4: MOS, NPN: BJT, PNP: BJT, NJF: JFET, PJF: JFET, NMF: MESFET,
        PMF: MESFET};
    const SINGLE = {D: 'd', LED: 'd', ZENER: 'd', NVDMOS: 'vdmos', PVDMOS: 'vdmos'};
    ['R', 'C', 'L', 'OPAMP', 'SW', 'CSW', 'K', 'T', 'LTRA', 'TXL', 'CPL', 'URC'].forEach((type) => {
        SINGLE[type] = type.toLowerCase();
    });

    /**
     * What to show for a part.
     *
     * @param {Object} part A part of the drawing
     * @returns {Object|null} {file, block, title, ptype, start}: start has the values that the board writes by itself
     */
    const find = (part) => {
        if (S.realOpamp(part) || (Models.find(part.type, part.value) || {}).lines) {
            // Its model is a whole circuit without values to change.
            return null;
        }
        if (part.type === 'XS') {
            const found = S.boxed(part);
            return found && {file: 'blocks', block: found.block.name, title: found.block.name, ptype: false,
                start: found.block.values};
        }
        const ptype = part.type[0] === 'P';
        if (!(part.type in LEVELS)) {
            const start = Devices.VALUES[part.type] || (part.type === 'ZENER' ? {BV: S.split(part).value} : {});
            return part.type in SINGLE ? {file: SINGLE[part.type], title: '', ptype, start} : null;
        }
        const {value, model} = S.split(part);
        const key = Devices.levelKey(part.type, S.readModel(model) || {});
        if (!key) {
            return null;
        }
        const simple = part.type.includes('MOS') ? {LAMBDA: '0.01'} : LEVELS[part.type] === BJT && {BF: value} || {};
        return {file: LEVELS[part.type][key], title: Devices.levels(part.type).find((l) => l.key === key).name, ptype,
            start: key === '1' ? simple : {}};
    };

    const loaded = {};
    const read = (folder, file) => {
        loaded[file] = loaded[file] || fetch(`${folder}/ngspice/parameters/${file}.json?v=${VERSION}`).then((answer) => {
            if (!answer.ok) {
                throw new Error(`${file}: ${answer.status}`);
            }
            return answer.json();
        }).catch((error) => {
            delete loaded[file];
            throw error;
        });
        return loaded[file];
    };

    /**
     * The rows of a table for the person's language.
     *
     * @param {Object} found What find() gave
     * @param {Object} content The content of the file
     * @param {String} language en, pt_br...
     * @returns {Array} [{name, text, unit, value, example, english}]: english is true for a text without translation
     */
    const rows = (found, content, language) => {
        const portuguese = /^pt/.test(language);
        return (found.block ? content[found.block] : content).map(([names, en, pt, unit, value, example]) => {
            const [first, ...others] = names.split(' ');
            const start = found.start[first];
            return {name: others.length ? `${first} (${others.join(', ')})` : first, text: portuguese && pt || en, unit,
                value: start === undefined ? [].concat(value)[found.ptype ? 1 : 0] || [].concat(value)[0] : start,
                example, english: portuguese && Boolean(en) && !pt};
        });
    };

    return {LEVELS, SINGLE, find, read, rows};
});
