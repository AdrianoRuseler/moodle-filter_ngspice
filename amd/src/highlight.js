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
 * Colours a SPICE netlist while it is edited.
 *
 * @module     filter_ngspice/highlight
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    // What the words after the name of a part are, by the first letter of the name: n node, p other part, m model.
    const PARTS = {r: 'nn', c: 'nn', l: 'nn', v: 'nn', i: 'nn', b: 'nn', e: 'nnnn', g: 'nnnn', f: 'nnp', h: 'nnp', k: 'pp',
        d: 'nnm', q: 'nnnm', j: 'nnnm', z: 'nnnm', m: 'nnnnm', s: 'nnnnm', w: 'nnpm', t: 'nnnn', o: 'nnnnm', u: 'nnnm',
        y: 'nnnnm', p: 'nnnnnnm'};
    // The same for the words after a dot command.
    const COMMANDS = {'.model': 'mk', '.subckt': 'm' + 'n'.repeat(99), '.ends': 'm', '.global': 'n'.repeat(99), '.dc': 'p'};
    const ROLES = {n: 'node', p: 'part', m: 'model', k: 'keyword'};
    const KEYWORDS = /^(ac|dc|tran|op|noise|disto|sp|dec|oct|lin|uic|off|params|poly|table|value|vol|cur|vs)$/i;
    // In a source such as "E1 out 0 POLY(1) ..." these end the nodes.
    const NOT_NODES = /^(params:?|poly|table|value|vol|cur|laplace|freq)$/i;
    // Digital parts of PSpice, as in libraries for 74xx: "U1 NAND(2) DPWR DGND a b y timing io".
    const DIGITAL = new RegExp('^((inv|and|nand|n?x?or|nxor|buf)(3?a|3)?|aoi?|oai?|jkff|dff|srff|dltch|dlyline|pullup|pulldn|' +
        'logicexp|pindly)(\\(|$)', 'i');
    const PROBE = /^((?:v|vm|vp|vr|vi|vdb|i)\()([^()]*)(?=\))/i;
    const NUMBER = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?[a-z\u00b5\u03bc\u03a9%]*(?![\w.])/i;
    const WORD = /^[\w.$@#:!~]+/;

    // Where the comment of a line begins, by the rules of ngspice: ";", "//", or "$" after a space or comma. $D_HI, $G_DPWR and
    // the like are nodes of digital PSpice parts.
    const commentAt = (line) => {
        if (/^\s*[*#$]/.test(line)) {
            return 0;
        }
        let quoted = false;
        for (let i = 0; i < line.length; i++) {
            quoted = line[i] === '"' ? !quoted : quoted;
            if (!quoted && (line[i] === ';' || line.startsWith('//', i) || line[i] === '$' && /[\s,]/.test(line[i - 1]) &&
                    !/^\$(?:d_(?:hi|lo|x|nc)|g_\w+)\b/i.test(line.slice(i)))) {
                return i;
            }
        }
        return line.length;
    };

    // The words of a part before its parameters, also those on the "+" lines below it.
    const wordsFrom = (lines, at) => {
        let text = lines[at].slice(0, commentAt(lines[at]));
        for (let i = at + 1; i < lines.length; i++) {
            const code = lines[i].slice(0, commentAt(lines[i]));
            if (/^\s*\+/.test(code)) {
                text += ' ' + code.replace('+', '');
            } else if (code.trim()) {
                break;
            }
        }
        const words = text.trim().replace(/\s*=\s*/g, '=').split(/\s+/);
        const end = words.findIndex((word) => /[=]|^params:?$/i.test(word));
        return end < 0 ? words : words.slice(0, end);
    };

    const rolesOf = (first, lines, at) => {
        const letter = first[0].toLowerCase();
        if (letter === '.') {
            return COMMANDS[first.toLowerCase()] || '';
        }
        if (letter === 'x') {
            // A subcircuit has any number of nodes; its name is the last word.
            return 'n'.repeat(Math.max(0, wordsFrom(lines, at).length - 2)) + 'm';
        }
        if (letter === 'a') {
            // An XSPICE part: "A1 [in1 in2] out model".
            const words = wordsFrom(lines, at).join(' ').split(/[\s[\]]+/).filter((word) => word);
            return 'n'.repeat(Math.max(0, words.length - 2)) + 'm';
        }
        if (letter === 'u' && DIGITAL.test(wordsFrom(lines, at)[1] || '')) {
            return 'k';
        }
        if (letter === 'q') {
            // The fourth node, the substrate, can be left out. What follows the model is a number or OFF.
            const fifth = wordsFrom(lines, at)[5];
            return fifth && !/^([\d.]|off$)/i.test(fifth) ? 'nnnnm' : PARTS.q;
        }
        return PARTS[letter] || '';
    };

    // Values, functions and expressions. Gives the kind and the text of the next piece.
    const nextPiece = (code) => {
        const plain = /^\s+|^"[^"]*"?/.exec(code);
        if (plain) {
            return [code[0] === '"' ? 'string' : '', plain[0]];
        }
        const number = NUMBER.exec(code);
        if (number) {
            return ['number', number[0]];
        }
        const word = WORD.exec(code);
        if (!word) {
            return ['', code[0]];
        }
        const rest = code.slice(word[0].length);
        if (/^\s*=(?!=)/.test(rest)) {
            return ['param', word[0]];
        }
        if (KEYWORDS.test(word[0])) {
            return ['keyword', word[0]];
        }
        return [/^\s*\(/.test(rest) ? 'function' : '', word[0]];
    };

    /**
     * Splits a netlist into pieces. Together the pieces are the same text again.
     *
     * @param {String} netlist
     * @param {Boolean} titled False for lines without a title above them, such as the extra lines of a board
     * @returns {Array} Pieces [kind, text]. The kind is empty for text without a colour
     */
    const tokens = (netlist, titled = true) => {
        const list = [];
        const add = (kind, text) => text && list.push([kind, text]);
        const lines = netlist.split('\n');
        // The words that follow, also on the next "+" line.
        let roles = '';
        // The nodes of an XSPICE part can be between [ and ].
        let xspice = false;

        const addRest = (text) => {
            let code = text;
            while (code) {
                const word = roles && (xspice ? /^[^\s=(),{}'"[\]]+/ : /^[^\s=(),{}'"]+(?!\s*[=(])(?=[\s,)]|$)/).exec(code);
                const probe = PROBE.exec(code);
                if (word && !NOT_NODES.test(word[0])) {
                    add(ROLES[roles[0]], word[0]);
                    roles = roles.slice(1);
                    code = code.slice(word[0].length);
                } else if (probe) {
                    add('function', probe[1].slice(0, -1));
                    add('', '(');
                    probe[2].split(/(\s*,\s*)/).forEach((name, i) =>
                        add(i % 2 ? '' : /^i/i.test(probe[1]) && 'part' || 'node', name));
                    code = code.slice(probe[0].length);
                } else {
                    const [kind, piece] = nextPiece(code);
                    // Anything but a space or comma ends the list of nodes.
                    roles = /^[\s,]+$/.test(piece) || xspice && /^[[\]]$/.test(piece) ? roles : '';
                    add(kind, piece);
                    code = code.slice(piece.length);
                }
            }
        };

        // The first line is the title. Empty lines above it are left out before a simulation.
        const title = titled ? lines.findIndex((line) => line.trim()) : -1;
        lines.forEach((line, at) => {
            add('', at ? '\n' : '');
            if (at <= title) {
                add('title', line);
                return;
            }
            const end = commentAt(line);
            const [, space, first, rest] = /^(\s*)(\+|[^\s=(),]*)([^]*)$/.exec(line.slice(0, end));
            add('', space);
            if (first === '+') {
                add('keyword', first);
            } else if (first) {
                const command = first[0] === '.' || /^plot$/i.test(first);
                add(command ? 'command' : 'part', first);
                roles = first[0] !== '.' && command ? '' : rolesOf(first, lines, at);
                xspice = /^a/i.test(first);
            }
            addRest(rest);
            add('comment', line.slice(end));
        });
        return list;
    };

    /**
     * Puts colours and line numbers behind a text area. The text area stays the one that is edited, copied and read aloud:
     * only its letters are transparent, over a copy with colours.
     *
     * @param {HTMLTextAreaElement} area
     * @param {Boolean} titled See tokens
     * @returns {Object} {root: the element to put in the page, update: call it after a script changes the text}
     */
    const attach = (area, titled = true) => {
        const root = document.createElement('div');
        root.className = 'filter-ngspice-code mb-2';
        // A netlist is read from left to right in every language.
        root.dir = 'ltr';
        const back = document.createElement('div');
        // The same classes give the copy the same size of letters.
        back.className = `filter-ngspice-code-back ${area.className}`;
        back.setAttribute('aria-hidden', 'true');
        const text = document.createElement('div');
        back.append(text);
        area.classList.add('filter-ngspice-code-area');
        root.append(back, area);
        // A scroll bar makes the lines of the text area shorter, and the copy has to break them at the same places.
        const align = () => {
            back.style.paddingRight = '';
            const bar = area.offsetWidth - area.clientWidth - (back.offsetWidth - back.clientWidth);
            if (bar > 0) {
                back.style.paddingRight = `${parseFloat(getComputedStyle(back).paddingRight) + bar}px`;
            }
            text.style.transform = `translate(${-area.scrollLeft}px, ${-area.scrollTop}px)`;
        };
        const update = () => {
            const lines = [];
            const addLine = () => {
                const line = document.createElement('div');
                line.className = 'filter-ngspice-code-line';
                // The style sheet shows the number, so that it is not part of the text.
                line.dataset.line = lines.push(line);
            };
            addLine();
            tokens(area.value, titled).forEach(([kind, piece]) => {
                const line = lines[lines.length - 1];
                if (piece === '\n') {
                    line.append(piece);
                    addLine();
                } else if (kind) {
                    const span = document.createElement('span');
                    span.className = `filter-ngspice-${kind}`;
                    span.textContent = piece;
                    line.append(span);
                } else {
                    line.append(piece);
                }
            });
            // Gives the last line its height when it is empty.
            lines[lines.length - 1].append('\n');
            text.replaceChildren(...lines);
            root.style.setProperty('--filter-ngspice-digits', Math.max(2, String(lines.length).length));
            align();
        };
        area.addEventListener('input', update);
        area.addEventListener('scroll', align);
        if (window.ResizeObserver) {
            new ResizeObserver(align).observe(area);
        }
        update();
        return {root, update};
    };

    return {tokens, attach};
});
