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
 * Reads plot commands: plot v(in)-v(out) i(v1) vs v(in) title "Input" xlimit 0 1m ylimit 0 5
 *
 * @module     filter_ngspice/plots
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    const WORDS = {title: 1, xlabel: 1, ylabel: 1, xlimit: 2, xl: 2, ylimit: 2, yl: 2};
    const JOINS = /^(gt|lt|ge|le|eq|ne|and|or|mod)$/i;

    // Text for ngspice, which knows only plain letters: a title such as "Divisor de tens\u00e3o" would stop it for ever.
    const plain = (text) => text.replace(/[\u00b5\u03bc]/g, 'u').replace(/[\u03a9\u2126]/g, 'ohm').normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').replace(/[^\t\r\n -~]/g, '_');

    // Splits at spaces, but not inside brackets or quotes. Null when a bracket or quote is not closed.
    const split = (text) => {
        const list = [];
        let word = '';
        let depth = 0;
        let quote = '';
        for (const c of text) {
            if (quote) {
                quote = c === quote ? '' : quote;
            } else if (c === '"' || c === "'") {
                quote = c;
            } else if (c === '(' || c === '[') {
                depth++;
            } else if (c === ')' || c === ']') {
                depth--;
            }
            if (/\s/.test(c) && !quote && depth === 0) {
                if (word) {
                    list.push(word);
                }
                word = '';
            } else {
                word += c;
            }
            if (depth < 0) {
                return null;
            }
        }
        return depth || quote ? null : list.concat(word || []);
    };

    // The unit of an expression, where it is clear. Empty otherwise.
    // eslint-disable-next-line complexity
    const unitOf = (expression) => {
        const e = expression.toLowerCase().replace(/\s+/g, '');
        if (/\b(gt|lt|ge|le|eq|ne|and|or|not|mod)\b/i.test(expression)) {
            return '';
        }
        if (/^(db\(.*\)|[vi]db\([\w,]+\))$/.test(e)) {
            return 'dB';
        }
        if (/^-?(c?ph|phase|[vi]p)\(.*\)$/.test(e)) {
            return '\u00b0';
        }
        if (e === 'onoise_spectrum') {
            return 'V/\u221aHz';
        }
        if (/^(time|frequency)$/.test(e)) {
            return e === 'time' ? 's' : 'Hz';
        }
        if (/\b(?!abs|mag|real|imag|re|im|mean|avg|v|i|vm|im)[a-z_]\w*\(|\^/.test(e)) {
            return '';
        }
        const volts = (e.match(/\bvm?\(/g) || []).length;
        const amps = (e.match(/\bi\(|@\w+\[i\w?\]/g) || []).length;
        const [times, over] = [e.includes('*'), e.includes('/')];
        if (volts && !amps) {
            return volts > 1 && (times || over) || /\/.*v\(/.test(e) ? '' : 'V';
        }
        if (amps && !volts) {
            return amps > 1 && (times || over) || /\/.*(i\(|@)/.test(e) ? '' : 'A';
        }
        if (volts === 1 && amps === 1) {
            if (times && !over) {
                return 'W';
            }
            if (over && !times) {
                return /v\(.*\/.*(i\(|@)/.test(e) ? '\u03a9' : 'S';
            }
        }
        return '';
    };

    // eslint-disable-next-line complexity
    const readPlot = (text) => {
        // The program ngspice takes > and < for files, but knows the words gt and lt.
        const swap = {'>=': ' ge ', '<=': ' le ', '<>': ' ne ', '>': ' gt ', '<': ' lt '};
        const words = split(text.replace(/("[^"]*"|'[^']*')|>=|<=|<>|>|</g, (m, quoted) => quoted || swap[m])
            .replace(/("[^"]*"|'[^']*')|[^"']+/g, (m, quoted) => quoted || plain(m)));
        if (!words) {
            return null;
        }
        if (/^(tran|ac|dc|op|noise)$/i.test(words[0] || '')) {
            words.shift();
        }
        const plot = {expressions: [], vs: ''};
        const lists = [[], []];
        let side = 0;
        while (words.length) {
            const word = words.shift();
            const key = word.toLowerCase();
            if (WORDS[key]) {
                const values = words.splice(0, WORDS[key]).map((v) => v.replace(/^["']|["']$/g, ''));
                if (values.length < WORDS[key]) {
                    return null;
                }
                plot[{xl: 'xlimit', yl: 'ylimit'}[key] || key] = WORDS[key] === 2 ? values : values[0];
            } else if (key === 'vs') {
                side = 1;
            } else if (!/^\([-+\d.,e\s]*\)$/i.test(word) || JOINS.test(lists[side].slice(-1)[0] || '')) {
                // "v(a) - v(b)" is one expression, as in ngspice.
                const list = lists[side];
                const last = list[list.length - 1];
                if (last !== undefined && (/[-+*/^,]$/.test(last) || /^[-+*/^,]/.test(word) || JOINS.test(word) ||
                        JOINS.test(last.split(' ').pop()))) {
                    list[list.length - 1] = `${last} ${word}`;
                } else {
                    list.push(word);
                }
            }
        }
        plot.expressions = lists[0];
        plot.vs = lists[1][0] || '';
        // Only what an expression needs: each one becomes part of a command of ngspice.
        const good = lists[0].concat(lists[1]).every((e) => /^[\w\s.()+\-*/^,@#[\]]+$/.test(e));
        return good && lists[0].length && lists[0].length <= 12 && lists[1].length === side ? plot : null;
    };

    // Takes the plot commands out of a netlist. The first line of a netlist is its title.
    const read = (netlist) => {
        const plots = [];
        const wrong = [];
        // An empty comment takes the place of a plot command, so that ngspice counts the lines as the person sees them.
        const rest = netlist.split(/\r?\n/).map((line, i) => {
            const m = i ? /^\s*\.?plot(?:\s+(.*))?$/i.exec(line) : null;
            if (m) {
                const plot = readPlot((m[1] || '').trim());
                if (plot && plots.length < 10) {
                    plots.push(plot);
                } else {
                    wrong.push(line.trim());
                }
            }
            return m ? '*' : line;
        });
        return {netlist: plain(rest.join('\n')), plots, wrong};
    };

    return {read, unitOf};
});
