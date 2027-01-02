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
 * The drawing board for circuits.
 *
 * @module     filter_ngspice/editor
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['filter_ngspice/schematic', 'filter_ngspice/logic', 'filter_ngspice/devices', 'filter_ngspice/opamps',
    'filter_ngspice/models', 'filter_ngspice/highlight', 'filter_ngspice/parameters', 'filter_ngspice/csv'],
function(S, Logic, Devices, Opamps, Models, Highlight, Parameters, Csv) {
    const GRID = 20;
    // How many boxes for extra lines there are in the page: each needs its own id.
    let areas = 0;
    // The same for the help texts and the tables of parameters.
    let boards = 0;
    let tables = 0;
    const NS = 'http://www.w3.org/2000/svg';
    const INK = '#1f2937';
    const PICK = '#0f6cbf';
    const PALETTE = ['R', 'C', 'L', 'V', 'I', 'GND', 'LABEL', 'AM', 'D', 'LED', 'ZENER', 'NPN', 'PNP', 'NMOS', 'PMOS', 'OPAMP',
        'TIMER', 'PWM', 'IC'];
    // The button "More parts" shows these.
    const MORE = [['NMOS4', 'PMOS4', 'NVDMOS', 'PVDMOS', 'NJF', 'PJF', 'NMF', 'PMF'], ['SW', 'CSW', 'E', 'G', 'F', 'H', 'B'],
        ['K', 'T', 'LTRA', 'TXL', 'CPL', 'URC'], ['XS']];

    // Source shapes: how to read the value, its fields with first values, and how to write it.
    const SOURCES = {
        dc: {match: /^(?:dc\s+)?([^\s(]+)$/i, fields: [['level', '5']], write: (f) => f[0]},
        sine: {match: /^sin\s*\(\s*(\S+)\s+(\S+)\s+(\S+?)\s*\)$/i,
            fields: [['offset', '0'], ['amplitude', '5'], ['frequency', '1k']],
            write: (f) => `SIN(${f.join(' ')})`},
        pulse: {match: /^pulse\s*\(\s*(\S+)\s+(\S+)\s+0\s+\S+\s+\S+\s+(\S+)\s+(\S+?)\s*\)$/i,
            fields: [['low', '0'], ['high', '5'], ['ontime', '5m'], ['period', '10m']],
            write: (f) => {
                const edge = (S.spiceNumber(f[3]) / 1e5 || 1e-9).toExponential(0);
                return `PULSE(${f[0]} ${f[1]} 0 ${edge} ${edge} ${f[2]} ${f[3]})`;
            }},
        ac: {match: /^dc\s+(\S+)\s+ac\s+(\S+)$/i, fields: [['level', '0'], ['acamplitude', '1']],
            write: (f) => `DC ${f[0]} AC ${f[1]}`},
        custom: {match: /^(.*)$/, fields: [['spicetext', '']], write: (f) => f[0]},
    };

    const stepOf = (stop, count) => ((S.spiceNumber(stop) || 1e-3) / count).toExponential(2);
    const ANALYSES = {
        op: {match: /^\.op$/i, fields: [], write: () => '.op'},
        tran: {match: /^\.tran\s+\S+\s+(\S+)(?:\s+0\s+\S+)?(\s+uic)?$/i,
            fields: [['stoptime', '5m'], ['startempty', ' uic', 'check']],
            write: (f) => `.tran ${stepOf(f[0], 500)} ${f[0]} 0 ${stepOf(f[0], 500)}${f[1] ? ' uic' : ''}`},
        acsweep: {match: /^\.ac\s+dec\s+\d+\s+(\S+)\s+(\S+)$/i, fields: [['fromfrequency', '1'], ['tofrequency', '100k']],
            write: (f) => `.ac dec 40 ${f[0]} ${f[1]}`},
        dcsweep: {match: /^\.dc\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)$/i,
            fields: [['source', 'V1', 'source'], ['from', '0'], ['to', '5'], ['step', '0.05']], write: (f) => `.dc ${f.join(' ')}`},
        custom: {match: /^(.*)$/, fields: [['spicetext', '.op']], write: (f) => (f[0].trim()[0] === '.' ? f[0].trim() : '.op')},
    };

    const recognise = (forms, text) => {
        const key = Object.keys(forms).find((k) => forms[k].match.test(text.trim()));
        return [key, forms[key].match.exec(text.trim()).slice(1)];
    };

    const svgEl = (tag, attrs, text) => {
        const node = document.createElementNS(NS, tag);
        Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    };

    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        node.className = className || '';
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    };

    const symbol = (part, colour) => {
        const t = S.shapeOf(part);
        const g = svgEl('g', {fill: 'none', stroke: colour, 'stroke-width': 2,
            'stroke-linejoin': 'round', 'stroke-linecap': 'round'});
        g.append(svgEl('path', {d: t.path}));
        if (t.fill) {
            g.append(svgEl('path', {d: t.fill, fill: colour, 'stroke-width': 1}));
        }
        return g;
    };

    // The value as shown beside the part.
    const caption = (part) => {
        if (part.type === 'V' || part.type === 'I') {
            const [key, f] = recognise(SOURCES, part.value);
            const unit = part.type === 'V' ? 'V' : 'A';
            return {dc: () => f[0] + unit, sine: () => `${f[1]}${unit} ${f[2]}Hz`, pulse: () => `${f[0]}\u2192${f[1]}${unit}`,
                ac: () => `AC ${f[1]}${unit}`, custom: () => part.value.slice(0, 18)}[key]();
        }
        if ('EFGH'.includes(part.type)) {
            return S.cleanNumber(part.value).replace('meg', 'M') + ({G: 'S', H: '\u03a9'}[part.type] || '');
        }
        if (part.type === 'B' || part.type === 'K' || part.type === 'T') {
            const values = Object.assign({}, Devices.VALUES[part.type], Devices.readPairs(part.value, true));
            const text = {B: part.value.slice(0, 22), K: `${values.L1}:${values.L2}`, T: `${values.Z0}\u03a9 ${values.TD}s`};
            return text[part.type];
        }
        const real = Models.find(part.type, part.value);
        if (real) {
            return real.name;
        }
        const unit = {R: '\u03a9', C: 'F', L: 'H', ZENER: 'V'}[part.type] || '';
        return unit ? S.cleanNumber(S.split(part).value).replace('meg', 'M') + unit : '';
    };

    // What was copied last. Boards that share it also use the clipboard of the computer; others keep it in this page.
    const CLIPBOARD = 'filter_ngspice:clipboard';
    let memory = '';

    // Puts text on the clipboard of the computer. Sites without https have only the old way.
    const copyText = async(text, near) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            const active = document.activeElement;
            const area = el('textarea');
            area.value = text;
            area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
            (near || document.body).append(area);
            area.select();
            let done = false;
            try {
                done = document.execCommand('copy');
            } catch (error) {
                done = false;
            }
            area.remove();
            if (active) {
                active.focus({preventScroll: true});
            }
            return done;
        }
    };

    // Reads a drawing from text, also from the code for a Moodle page. Null when there is none.
    const readDrawing = (text) => {
        const plain = String(text || '').slice(0, 100000).replace(/<[^>]*>/g, '\n').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
        const drawing = S.parse(plain);
        drawing.hasAnalysis = /^\s*\.\w/m.test(plain);
        return drawing.parts.length + drawing.wires.length ? drawing : null;
    };

    // Moves or turns a group. map() gives the new place of a point. Wires that leave the group stretch.
    const transform = (circuit, parts, wires, map, orient, swap) => {
        const moving = [].concat(...parts.map(S.pinsOf), ...wires.map((w) => [w.a, w.b]));
        const isMoving = (p) => moving.some((q) => S.same(p, q));
        const still = [].concat(...circuit.parts.filter((p) => !parts.includes(p)).map(S.pinsOf));
        // Pins that touched without a wire stay connected.
        const links = still.filter((p, i) => isMoving(p) && still.findIndex((q) => S.same(p, q)) === i)
            .map((p) => ({a: p, b: map(p), first: 'h'}));
        const loose = [];
        circuit.wires.forEach((w) => {
            const [i, j] = [isMoving(w.a), isMoving(w.b)];
            w.a = i ? map(w.a) : w.a;
            w.b = j ? map(w.b) : w.b;
            if (i && j) {
                w.first = swap ? {h: 'v', v: 'h'}[w.first] : w.first;
            } else if (i || j) {
                loose.push(w);
            }
        });
        parts.forEach((p) => {
            [p.x, p.y] = map([p.x, p.y]);
            Object.assign(p, orient ? orient(p) : {});
        });
        circuit.wires.push(...links);
        loose.concat(links).forEach((w) => S.chooseCorner(circuit, w));
    };

    // Left, top, right and bottom of a group.
    const bounds = (parts, wires) => {
        const points = [].concat(...parts.map((p) => [[p.x, p.y], ...S.pinsOf(p)]), ...wires.map(S.wirePath));
        const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
        return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };

    // The nearest step to the wanted one that keeps the group on the board.
    const fit = ([l, t, r, b], dx, dy) => [Math.max(-l, Math.min(S.WIDTH - r, dx)), Math.max(-t, Math.min(S.HEIGHT - b, dy))];

    /**
     * Builds the board.
     *
     * @param {string} original The drawing to start from
     * @param {string} saved The student's own copy, or an empty string
     * @param {Object} texts Language strings
     * @param {Function} onChange Called with the text of the drawing after each change
     * @param {Object} options {readonly, lock: keep the parts of original, allowed: types that can be added, or null,
     *     page: part of a page and not of a question, share: use the clipboard of the computer, fixed: only the values
     *     of the parts and the analysis can change}
     * @returns {Object} {root, palette, reset, circuit}
     */
    const create = (original, saved, texts, onChange, options) => {
        options = options || {};
        let circuit = S.parse(saved || original);
        let tool = 'select';
        let selected = {parts: [], wires: []};
        let draft = null;
        let drag = null;
        let ghost = null;
        let marquee = null;
        let pointer = null;
        let notice = '';
        let pasted = {text: '', count: 0};
        let history = [S.serialize(circuit)];
        let at = 0;

        const root = el('div');
        const palette = el('div', 'd-flex flex-wrap mb-2');
        palette.style.gap = '4px';
        palette.setAttribute('role', 'group');
        palette.setAttribute('aria-label', texts.parts);
        const svg = svgEl('svg', {viewBox: `0 0 ${S.WIDTH * GRID} ${S.HEIGHT * GRID}`, width: '100%', tabindex: 0,
            role: 'application',
            'aria-label': texts.board, style: 'background:#fff;border:1px solid #cbd5e1;border-radius:6px;touch-action:none;' +
            'user-select:none;font:12px sans-serif;display:block'});
        const patternId = 'ngspice-grid-' + Math.random().toString(36).slice(2);
        const pattern = svgEl('pattern', {id: patternId, width: GRID, height: GRID, patternUnits: 'userSpaceOnUse',
            x: -GRID / 2, y: -GRID / 2});
        pattern.append(svgEl('circle', {cx: GRID / 2, cy: GRID / 2, r: 1, fill: '#cbd5e1'}));
        const defs = svgEl('defs', {});
        defs.append(pattern);
        const layer = svgEl('g', {});
        svg.append(defs, svgEl('rect', {width: S.WIDTH * GRID, height: S.HEIGHT * GRID, fill: `url(#${patternId})`}), layer);
        const hint = el('div', 'small text-muted my-1');
        const inspector = el('div', 'd-flex flex-wrap align-items-start my-2');
        const analysis = el('div', 'd-flex flex-wrap align-items-end my-2');
        inspector.style.gap = analysis.style.gap = '8px';

        // The part of the board in view, and how it is being moved.
        const FULL = S.WIDTH * GRID;
        const RATIO = S.HEIGHT / S.WIDTH;
        const MAX_ZOOM = 5;
        let view = {x: 0, y: 0, w: FULL};
        let panMode = false;
        let space = false;
        let hold = null;
        const touches = new Map();
        const zoomed = () => view.w < FULL - 0.5;
        const drawingCursor = () => {
            if (panMode) {
                return 'grab';
            }
            return tool === 'select' ? 'default' : 'crosshair';
        };
        const hintText = () => {
            if (options.fixed || notice) {
                return options.fixed ? texts.hintsim : notice;
            }
            if (S.TYPES[tool] || draft) {
                return S.TYPES[tool] ? texts.hintplace : texts.hintwire;
            }
            return circuit.parts.length ? '' : texts.hintempty;
        };

        const setView = (x, y, w) => {
            const width = Math.max(FULL / MAX_ZOOM, Math.min(FULL, w));
            const place = (v, size, all) => Math.max(0, Math.min(all - size, v));
            view = {x: place(x, width, FULL), y: place(y, width * RATIO, FULL * RATIO), w: width};
            svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.w * RATIO}`);
            panMode = panMode && zoomed();
            wholeButton.textContent = `${Math.round(FULL / view.w * 100)}%`;
            zoomOutButton.disabled = !zoomed();
            zoomInButton.disabled = view.w <= FULL / MAX_ZOOM + 0.5;
            moveButton.disabled = !zoomed();
            moveButton.setAttribute('aria-pressed', String(panMode));
            moveButton.style.background = panMode ? '#dbeafe' : '';
            if (options.fixed || options.readonly) {
                // At full size a finger scrolls the page; zoomed in, it moves the circuit.
                svg.style.touchAction = zoomed() ? 'none' : 'pan-x pan-y';
                svg.style.cursor = zoomed() ? 'grab' : 'default';
            } else {
                svg.style.cursor = drawingCursor();
            }
        };
        // Zooms and keeps one point, in drawing units, where it is on the screen.
        const zoomAt = (factor, point) => {
            const w = Math.max(FULL / MAX_ZOOM, Math.min(FULL, view.w / factor));
            const [px, py] = point || [view.x + view.w / 2, view.y + view.w * RATIO / 2];
            setView(px - (px - view.x) * w / view.w, py - (py - view.y) * w / view.w, w);
        };
        const whole = () => setView(0, 0, FULL);
        const fitCircuit = () => {
            if (!circuit.parts.length && !circuit.wires.length) {
                whole();
                return;
            }
            const [l, t, r, b] = bounds(circuit.parts, circuit.wires).map((v) => v * GRID);
            const space = 3 * GRID;
            const w = Math.max(r - l + 2 * space, (b - t + 2 * space) / RATIO, FULL / 3);
            setView((l + r - w) / 2, (t + b - w * RATIO) / 2, w);
        };
        const place = (x, y) => {
            const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
            return [p.x, p.y];
        };

        // Given parts can be moved and turned, but not changed or deleted.
        const given = options.lock ? S.parse(original).parts : [];
        const alike = (list, part) => list.filter((p) =>
            p.type === part.type && p.name === part.name && p.value === part.value).length;
        const isGiven = (part) => {
            const n = alike(given, part);
            return n > 0 && alike(circuit.parts, part) <= n;
        };
        const canAdd = (type) => !options.allowed || ['GND', 'LABEL', 'AM'].includes(type) || options.allowed.includes(type);

        const pick = (parts, wires) => {
            selected = {parts: parts || [], wires: wires || []};
        };
        const count = () => selected.parts.length + selected.wires.length;
        const selectedPart = () => (count() === 1 && selected.parts[0] || null);

        // The numbers of the pins of a chip, inside its box, with the names of the signals as tooltips.
        const drawPinNumbers = (part, outer, colour) => {
            const chip = Logic.find(part.value);
            if (!chip) {
                return;
            }
            S.pinsOf(part).forEach(([x, y], i) => {
                const [dx, dy] = [part.x - x, part.y - y];
                // From the pin into the box: along the row, whichever way the part is turned.
                const lying = part.turn % 2 === 0;
                const text = svgEl('text', {x: (x + (lying ? Math.sign(dx) * 1.18 : 0)) * GRID,
                    y: (y + (lying ? 0 : Math.sign(dy) * 1.18)) * GRID + 3.5,
                    'text-anchor': 'middle', 'font-size': 10, fill: colour},
                chip.pins[i].number);
                text.append(svgEl('title', {}, chip.pins[i].name));
                outer.append(text);
            });
        };

        // The names of the pins of a block, inside its box.
        const drawPinNames = (part, outer, colour) => {
            const found = Devices.find(part.value);
            S.pinsOf(part).forEach(([x, y], i) => {
                const [dx, dy] = [part.x - x, part.y - y];
                const lying = part.turn % 2 === 0;
                const right = lying ? dx < 0 : dy < 0;
                const place = lying ? {x: (x + Math.sign(dx) * 0.95) * GRID, y: y * GRID + 3} :
                    {x: 0, y: 0, transform: `translate(${x * GRID + 3} ${(y + Math.sign(dy) * 0.95) * GRID}) rotate(-90)`};
                // Turned text reads upwards, so its beginning is at the bottom.
                const anchor = right === lying ? 'end' : 'start';
                outer.append(svgEl('text', Object.assign(place, {'text-anchor': anchor, 'font-size': 9, fill: colour}),
                    found.pins[i].name));
            });
        };

        // The names of the pins of a timer inside its box, their numbers outside, and its own name in the middle.
        const drawTimer = (part, outer, colour) => {
            const [cx, cy] = [part.x * GRID, part.y * GRID];
            const put = (x, y, anchor, size, text) => outer.append(svgEl('text', {x, y, 'text-anchor': anchor, 'font-size': size,
                fill: colour}, text));
            const {pins, whole} = S.boxed(part);
            S.pinsOf(part).forEach(([px, py], i) => {
                const [x, y] = [px * GRID, py * GRID];
                const [right, down] = [Math.sign(x - cx), Math.sign(y - cy)];
                if (Math.abs(px - part.x) === 4) {
                    put(cx + right * 56, y + 3, right < 0 ? 'start' : 'end', 9, pins[i].name);
                    put(cx + right * 66, y - 4, 'middle', 9, pins[i].number);
                } else {
                    put(x, cy + (down < 0 ? -48 : 55), 'middle', 9, pins[i].name);
                    put(x + 4, cy + (down < 0 ? -65 : 72), 'start', 9, pins[i].number);
                }
            });
            put(cx + 4, cy - 14, 'middle', 12, part.name);
            put(cx + 4, cy + 22, 'middle', 12, whole);
        };

        // The same for a PWM controller, whose pins are so close that the names of a turned one have to stand.
        const drawController = (part, outer, colour) => {
            const [cx, cy] = [part.x * GRID, part.y * GRID];
            const {pins, whole} = S.boxed(part);
            const standing = part.turn % 2 === 1;
            const put = (x, y, anchor, text) => outer.append(svgEl('text', {'text-anchor': anchor, 'font-size': 9, fill: colour,
                transform: `translate(${x} ${y})${standing ? ' rotate(-90)' : ''}`}, text));
            S.pinsOf(part).forEach(([px, py], i) => {
                const [x, y] = [px * GRID, py * GRID];
                if (standing) {
                    const up = py < part.y;
                    put(x + 3, cy + (up ? -76 : 76), up ? 'end' : 'start', pins[i].name);
                    put(x - 3, cy + (up ? -90 : 90), 'middle', pins[i].number);
                } else {
                    const left = px < part.x;
                    put(cx + (left ? -76 : 76), y + 3, left ? 'start' : 'end', pins[i].name);
                    put(cx + (left ? -90 : 90), y - 3, 'middle', pins[i].number);
                }
            });
            [[-14, part.name], [6, whole]].forEach(([down, text]) =>
                outer.append(svgEl('text', {x: cx, y: cy + down, 'text-anchor': 'middle', 'font-size': 12, fill: colour}, text)));
        };

        // eslint-disable-next-line complexity
        const drawPart = (part, faint, plain) => {
            const colour = selected.parts.includes(part) && !plain ? PICK : INK;
            const outer = svgEl('g', {opacity: faint ? 0.4 : 1, 'data-part': part.name});
            const g = symbol(part, colour);
            g.setAttribute('transform', `translate(${part.x * GRID} ${part.y * GRID}) rotate(${part.turn * 90})` +
                (part.mirror ? ' scale(-1 1)' : ''));
            outer.append(g);
            const write = (x, y, text, anchor) => outer.append(svgEl('text', {x, y, 'text-anchor': anchor, fill: colour,
                stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke'}, text));
            const [cx, cy] = [part.x * GRID, part.y * GRID];
            if (part.type === 'LABEL') {
                write(cx + 7, cy - 8, part.value, 'start');
            } else if (S.realOpamp(part)) {
                const lying = part.turn % 2 === 0;
                // The texts stand beside the tip, where nothing else is.
                const [tipX, tipY] = S.pinsOf(part)[2];
                const [side, high] = [tipX < part.x ? -1 : 1, tipY < part.y];
                const lines = lying ? [-17, 27] : [high ? -32 : 26, high ? -18 : 40];
                [part.name, S.realOpamp(part).name].forEach((text, i) =>
                    write(cx + side * (lying ? 22 : 17), cy + lines[i], text, side < 0 ? 'end' : 'start'));
                S.pinsOf(part).slice(3).forEach(([x, y], i) => {
                    const place = lying ? {x: cx - 5, y: y * GRID + (y * GRID > cy ? -4 : 11), 'text-anchor': 'end'} :
                        {x: (x * GRID * 4 + cx) / 5, y: cy - 5, 'text-anchor': 'middle'};
                    outer.append(svgEl('text', Object.assign(place, {'font-size': 9, fill: colour}), i ? 'V\u2212' : 'V+'));
                });
            } else if (part.type === 'OPAMP') {
                write(cx, cy + 40, part.name, 'middle');
            } else if (part.type === 'PWM' && S.boxed(part)) {
                drawController(part, outer, colour);
            } else if (part.type === 'TIMER' && S.boxed(part)) {
                drawTimer(part, outer, colour);
            } else if (S.boxed(part)) {
                if (part.type === 'IC') {
                    drawPinNumbers(part, outer, colour);
                } else {
                    drawPinNames(part, outer, colour);
                }
                const [l, t, r, b] = S.boxOf(part).map((v) => v * GRID);
                const {chip, gate, block} = S.boxed(part);
                const value = chip ? chip.name + (gate ? ` (${gate + 1})` : '') : block.name;
                if (part.turn % 2) {
                    write(r + 5, (t + b) / 2 - 3, part.name, 'start');
                    write(r + 5, (t + b) / 2 + 12, value, 'start');
                } else {
                    write((l + r) / 2, t - 5, part.name, 'middle');
                    write((l + r) / 2, b + 14, value, 'middle');
                }
            } else if (part.type === 'URC') {
                // The third pin is on one side: the name goes to the other.
                const [x, y] = [part.x * 2 - S.pinsOf(part)[2][0], part.y * 2 - S.pinsOf(part)[2][1]];
                const anchor = ['end', 'middle', 'start'][Math.sign(x - part.x) + 1];
                write(cx + (x - part.x) * 7, cy + (y - part.y) * 7 + 4, part.name, anchor);
            } else if (['T', 'LTRA', 'TXL', 'CPL', 'K'].includes(part.type)) {
                const [l, t, r, b] = S.boxOf(part).map((v) => v * GRID);
                const text = caption(part) || part.type;
                write((l + r) / 2, t - 5, part.name, 'middle');
                write((l + r) / 2, b + 14, text, 'middle');
            } else if (S.TYPES[part.type].pins.length === 4 || /VDMOS$/.test(part.type)) {
                const [, , r] = S.boxOf(part).map((v) => v * GRID);
                // The pins of the substrate and of the control are at the sides.
                const shift = part.type.endsWith('4') ? 16 : 0;
                write(r + 5, cy - 3 - shift, part.name, 'start');
                write(r + 5, cy + 12 + shift, caption(part), 'start');
            } else if (part.type !== 'GND') {
                const three = S.TYPES[part.type].pins.length === 3;
                const pins = S.pinsOf(part);
                const lying = !three && pins[0][1] === pins[1][1];
                const value = caption(part);
                if (lying) {
                    write(cx, cy - 22, part.name, 'middle');
                    write(cx, cy + 28, value, 'middle');
                } else {
                    // Further away from a transistor, and from the arrows of an LED.
                    const x = cx + (three || part.type === 'LED' ? 27 : 21);
                    write(x, cy + (value ? -3 : 4), part.name, 'start');
                    write(x, cy + 12, value, 'start');
                }
            }
            return outer;
        };

        const drawWire = (w, colour, dash) => {
            const d = 'M' + S.wirePath(w).map((p) => p.map((v) => v * GRID).join(' ')).join('L');
            return svgEl('path', {d, fill: 'none', stroke: colour, 'stroke-width': 2, 'stroke-linejoin': 'round',
                'stroke-dasharray': dash || 'none'});
        };

        // Draws the circuit. plain: without what helps only while drawing, for a picture.
        const paint = (target, plain) => {
            circuit.wires.forEach((w) => target.append(drawWire(w, selected.wires.includes(w) && !plain ? PICK : INK)));
            circuit.parts.forEach((p) => target.append(drawPart(p, false, plain)));
            // Dots where three or more ends meet, small circles on open pins.
            const ends = {};
            const add = (p, pin) => {
                const k = String(p);
                ends[k] = ends[k] || {p, n: 0, pin: false};
                ends[k].n++;
                ends[k].pin = ends[k].pin || pin;
            };
            circuit.parts.forEach((part) => S.pinsOf(part).forEach((p) => add(p, true)));
            circuit.wires.forEach((w) => [w.a, w.b].forEach((p) => add(p, false)));
            Object.keys(ends).forEach((k) => {
                const {p, n} = ends[k];
                if (n > 2) {
                    target.append(svgEl('circle', {cx: p[0] * GRID, cy: p[1] * GRID, r: 4, fill: INK}));
                } else if (n === 1 && !plain) {
                    target.append(svgEl('circle', {cx: p[0] * GRID, cy: p[1] * GRID, r: 4, fill: '#fff', stroke: '#c2410c',
                        'stroke-width': 1.5}));
                }
            });
            // The names SPICE will use for the nodes without a label.
            const {nodes} = S.netlist(circuit);
            const done = new Set([...nodes.labels, '0']);
            circuit.wires.forEach((w) => {
                const name = nodes.name(w.a);
                if (done.has(name)) {
                    return;
                }
                done.add(name);
                const [p, q] = S.wirePath(w);
                const upright = p[0] === q[0];
                const [x, y] = [(p[0] + q[0]) / 2 * GRID, (p[1] + q[1]) / 2 * GRID];
                target.append(svgEl('text', {x: x + (upright ? 5 : 0), y: y - (upright ? 0 : 5),
                    'text-anchor': upright ? 'start' : 'middle', fill: '#7e22ce', 'font-size': 11,
                    stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke'}, name));
            });
        };

        // The circuit as the text of an SVG file, as large as the circuit.
        const picture = () => {
            const drawing = svgEl('g', {});
            paint(drawing, true);
            const file = svgEl('svg', {xmlns: NS, 'font-family': 'Arial, Helvetica, sans-serif', 'font-size': 12});
            file.append(drawing);
            drawing.querySelectorAll('[data-part]').forEach((g) => g.removeAttribute('data-part'));
            drawing.querySelectorAll('text').forEach((text) => {
                if (!text.textContent) {
                    text.remove();
                } else if (text.hasAttribute('paint-order')) {
                    // Some programs do not know paint-order and would put the white edge over the letters. So it is a text below.
                    const edge = text.cloneNode(true);
                    edge.removeAttribute('paint-order');
                    edge.setAttribute('fill', '#fff');
                    text.before(edge);
                    ['paint-order', 'stroke', 'stroke-width'].forEach((name) => text.removeAttribute(name));
                }
            });
            // Only a picture in the page can be measured.
            file.setAttribute('style', 'position:absolute;visibility:hidden');
            document.body.append(file);
            const box = drawing.getBBox();
            file.remove();
            file.removeAttribute('style');
            const space = GRID / 2;
            const [x, y] = [Math.floor(box.x - space), Math.floor(box.y - space)];
            const [width, height] = [Math.ceil(box.x + box.width + space) - x, Math.ceil(box.y + box.height + space) - y];
            Object.entries({viewBox: `${x} ${y} ${width} ${height}`, width, height}).forEach(([k, v]) => file.setAttribute(k, v));
            file.prepend(svgEl('rect', {x, y, width, height, fill: '#fff'}));
            return new XMLSerializer().serializeToString(file);
        };

        const render = () => {
            layer.replaceChildren();
            paint(layer);
            if (draft && !S.same(draft.a, draft.b)) {
                layer.append(drawWire(S.chooseCorner(circuit, {a: draft.a, b: draft.b}), PICK, '5 4'));
            }
            if (ghost && S.TYPES[tool]) {
                layer.append(drawPart(Object.assign({type: tool, name: '', turn: 0, mirror: false,
                    value: ['IC', 'XS', 'TIMER', 'PWM'].includes(tool) ? S.TYPES[tool].value : ''}, ghost), true));
            }
            if (marquee) {
                const [p, q] = [marquee.from, marquee.to];
                layer.append(svgEl('rect', {x: Math.min(p[0], q[0]) * GRID, y: Math.min(p[1], q[1]) * GRID,
                    width: Math.abs(p[0] - q[0]) * GRID, height: Math.abs(p[1] - q[1]) * GRID, fill: PICK, 'fill-opacity': 0.1,
                    stroke: PICK, 'stroke-dasharray': '4 3'}));
            }
            pictureButton.disabled = !circuit.parts.length && !circuit.wires.length;
            rotateButton.disabled = mirrorButton.disabled = !selected.parts.length;
            copyButton.disabled = !count();
            deleteButton.disabled = cutButton.disabled = !selected.wires.length && selected.parts.every(isGiven);
            if (!options.fixed && !options.readonly) {
                svg.style.cursor = drawingCursor();
            }
            palette.querySelectorAll('[data-tool]').forEach((b) => {
                b.setAttribute('aria-pressed', String(b.dataset.tool === tool));
                b.style.background = b.dataset.tool === tool ? '#dbeafe' : '#fff';
            });
            hint.textContent = hintText();
            hint.hidden = !hint.textContent;
        };

        const field = (labelText, value, onInput, options) => {
            const label = el('label', 'small mb-0', labelText);
            let input;
            if (Array.isArray(options)) {
                input = el('select', 'form-select form-control form-select-sm form-control-sm');
                const add = (list, box) => list.forEach(([key, text]) => {
                    if (Array.isArray(text)) {
                        const group = el('optgroup');
                        group.label = key;
                        add(text, group);
                        box.append(group);
                        return;
                    }
                    const o = el('option', '', text);
                    o.value = key;
                    box.append(o);
                });
                add(options, input);
            } else {
                input = el('input', options === 'check' ? 'd-block' : 'form-control form-control-sm');
                input.type = options === 'check' ? 'checkbox' : 'text';
                input.size = 9;
            }
            if (options === 'check') {
                input.checked = Boolean(value);
            } else {
                input.value = value;
            }
            input.addEventListener('change', () => onInput(options === 'check' ? input.checked : input.value.trim(), input));
            label.append(input);
            return label;
        };

        const button = (text, action, className) => {
            const b = el('button', className || 'btn btn-secondary btn-sm', text);
            b.type = 'button';
            b.addEventListener('click', action);
            return b;
        };

        // The analysis (under '') and the sources (under their names) that are edited as text.
        const asText = new Map();

        // Fields for a source value or an analysis. Changing the kind starts from its first values.
        const formFields = (box, forms, text, title, owner, change) => {
            // A text that was chosen to be edited as text stays so, although it may look like one of the other kinds.
            const [key, values] = asText.get(owner) === text ? ['custom', [text]] : recognise(forms, text);
            const save = (kind, next) => {
                const written = forms[kind].write(next);
                asText.delete(owner);
                if (kind === 'custom') {
                    asText.set(owner, written);
                }
                change(written);
            };
            box.append(field(title, key, (k) => save(k, k === 'custom' ? [text] :
                forms[k].fields.map((f) => (f[2] === 'source' ? sources()[0] || f[1] : f[1]))),
                Object.keys(forms).map((k) => [k, texts['kind' + k]])));
            forms[key].fields.forEach(([name, , kind], i) => {
                const options = kind === 'source' ? sources().map((n) => [n, n]) : kind;
                const input = field(texts[name], values[i] || '', (v) => {
                    const next = values.slice();
                    next[i] = kind || key === 'custom' ? v : S.cleanNumber(v) || values[i];
                    save(key, next);
                }, options);
                if (key === 'custom') {
                    input.querySelector('input').size = 30;
                }
                box.append(input);
            });
        };

        const sources = () => circuit.parts.filter((p) => p.type === 'V' || p.type === 'I').map((p) => p.name);

        // The model and gate of a chip. Where the circuit is fixed, only chips with the same pins can take its place.
        const chipFields = (part) => {
            const {chip, gate, pins} = Logic.find(part.value) || Logic.find(S.TYPES.IC.value);
            const layout = (c) => JSON.stringify([c.ins, c.outs, c.pins]);
            const list = Object.keys(Logic.CHIPS).filter((name) => !options.fixed || layout(Logic.CHIPS[name]) === layout(chip));
            const choose = (value) => {
                const next = Object.assign({}, part, {value});
                // A larger chip near the edge moves onto the board.
                keepInside(next);
                S.change(circuit, part, {value, x: next.x, y: next.y});
                commit();
            };
            const models = list.map((name) => [name, `${name} \u2013 ${Logic.CHIPS[name].about}`]);
            const model = field(texts.chip, chip.name, choose, models);
            // A closed list is as wide as its longest text otherwise.
            model.querySelector('select').style.width = '17em';
            inspector.append(model);
            if (chip.pins.length > 1 && !options.fixed) {
                inspector.append(field(texts.gate, String(gate), (v) => choose(chip.name + (v === '0' ? '' : ` ${Number(v) + 1}`)),
                    chip.pins.map((p, i) => [String(i), String(i + 1)])));
            }
            const sorted = pins.slice().sort((a, b) => a.number - b.number);
            const names = el('span', 'small text-muted align-self-end', `${texts.pins}: ` +
                sorted.map((p) => `${p.number} ${p.name}`).join(' \u00b7 '));
            names.style.maxWidth = '26em';
            inspector.append(names);
        };

        // Moves a part that has become larger onto the board.
        const keepInside = (next) => S.pinsOf(next).forEach(([x, y]) => {
            next.x += Math.max(0, -x) - Math.max(0, x - S.WIDTH);
            next.y += Math.max(0, -y) - Math.max(0, y - S.HEIGHT);
        });

        // The table of the parameters of a model. It stays open while other parts are chosen.
        const parameters = el('div', 'border rounded p-2 mb-2');
        tables++;
        parameters.id = `filter-ngspice-parameters-${tables}`;
        parameters.hidden = true;
        let parametersOpen = false;
        let parametersOf = '';
        const parameterTable = (found, title, content) => {
            const rows = Parameters.rows(found, content, document.documentElement.lang);
            const columns = [['name', texts.partname], ['text', texts.parameter], ['unit', texts.unit],
                ['value', texts.defaultvalue], ['example', texts.example]]
                .filter(([key]) => ['name', 'text', 'value'].includes(key) || rows.some((r) => r[key]));
            const search = el('input', 'form-control form-control-sm mb-2');
            search.type = 'search';
            search.placeholder = texts.parametersearch;
            search.setAttribute('aria-label', texts.parametersearch);
            const table = el('table', 'table table-sm table-striped table-bordered small mb-0');
            table.append(el('caption', 'sr-only visually-hidden', title));
            const head = el('tr');
            columns.forEach(([, name]) => {
                const cell = el('th', '', name);
                cell.scope = 'col';
                head.append(cell);
            });
            const body = el('tbody');
            const lines = rows.map((row) => {
                const line = el('tr');
                columns.forEach(([key]) => {
                    const cell = el(key === 'name' ? 'th' : 'td', '', row[key] || '\u2013');
                    if (key === 'name') {
                        cell.scope = 'row';
                    }
                    if (key === 'text' && row.english) {
                        cell.lang = 'en';
                    }
                    line.append(cell);
                });
                body.append(line);
                return [line, `${row.name} ${row.text}`.toLowerCase()];
            });
            search.addEventListener('input', () => {
                const words = search.value.toLowerCase().split(/\s+/);
                lines.forEach(([line, text]) => {
                    line.hidden = !words.every((w) => text.includes(w));
                });
            });
            const top = el('thead');
            top.append(head);
            table.append(top, body);
            const scroll = el('div', 'filter-ngspice-parameters');
            // The keyboard scrolls it too.
            scroll.tabIndex = 0;
            scroll.setAttribute('role', 'region');
            scroll.setAttribute('aria-label', title);
            scroll.append(table);
            parameters.append(...(rows.length > 12 ? [search] : []), scroll);
            if (rows.some((r) => r.english)) {
                parameters.append(el('p', 'small text-muted mt-1 mb-0', texts.parametersenglish));
            }
        };
        const showParameters = async() => {
            const part = selectedPart();
            const found = parametersOpen && part && !isGiven(part) ? Parameters.find(part) : null;
            const wanted = found ? JSON.stringify([part.type, found]) : '';
            parameters.hidden = !found;
            if (wanted === parametersOf) {
                return;
            }
            parametersOf = wanted;
            if (!found) {
                return;
            }
            const kind = texts[`part${part.type.toLowerCase()}`];
            const title = `${texts.modelparameters}: ${found.title ? `${kind}, ${found.title}` : kind}`;
            parameters.replaceChildren(el('strong', 'd-block small mb-2', title));
            try {
                const content = await Parameters.read(options.folder, found.file);
                // Another part can be chosen while the file comes.
                if (parametersOf === wanted) {
                    parameterTable(found, title, content);
                }
            } catch (error) {
                if (parametersOf === wanted) {
                    parametersOf = '';
                    parameters.append(el('div', 'alert alert-danger small p-2 mb-0', texts.parametersfailed));
                }
                window.console.error(error);
            }
        };
        // A field for model values with the button for the table beside it.
        const withParameters = (part, input) => {
            if (!options.folder || !Parameters.find(part)) {
                return input;
            }
            const box = el('div', 'd-flex align-items-start');
            const info = button('\u24d8', () => {
                parametersOpen = !parametersOpen;
                info.setAttribute('aria-expanded', String(parametersOpen));
                showParameters();
            }, 'btn btn-secondary btn-sm ms-1 ml-1 filter-ngspice-info');
            info.title = texts.modelparameters;
            info.setAttribute('aria-label', texts.modelparameters);
            info.setAttribute('aria-expanded', String(parametersOpen));
            info.setAttribute('aria-controls', parameters.id);
            box.append(input, info);
            return box;
        };

        // One field for each NAME=VALUE pair of a part, and one for more of them. write() gives the new value of the part.
        const pairFields = (part, values, start, own, write) => {
            Object.keys(start).forEach((name) => {
                const input = field(name, values[name], (v) => {
                    const clean = /^\[|^(true|false)$/i.test(v) ? v : S.cleanNumber(v);
                    const next = Object.assign({}, own, {[name]: clean || start[name]});
                    // Only what is different from the first values is kept in the drawing.
                    if (next[name] === start[name]) {
                        delete next[name];
                    }
                    // A text that is not a value stays out: the field shows the old one again.
                    if (Devices.readPairs(Devices.writePairs(next))) {
                        write(next);
                    }
                    commit();
                    showForms();
                });
                input.querySelector('input').size = Math.max(6, Math.min(24, String(values[name]).length));
                inspector.append(input);
            });
            const more = Object.keys(own).filter((k) => !(k in start));
            const others = Devices.writePairs(Object.fromEntries(more.map((k) => [k, own[k]])));
            const box = field(texts.model, others, (v) => {
                const extras = Devices.readPairs(v.replace(/\s*=\s*/g, '='));
                if (extras) {
                    const known = Object.fromEntries(Object.keys(own).filter((k) => k in start).map((k) => [k, own[k]]));
                    write(Object.assign(known, extras));
                }
                commit();
                showForms();
            });
            box.querySelector('input').size = 18;
            box.querySelector('input').placeholder = 'NAME=VALUE';
            inspector.append(withParameters(part, box));
        };

        // The kind of an XSPICE block and its values. Where the circuit is fixed, the kind stays.
        const blockFields = (part) => {
            const {block, values, pins} = S.boxed(part) || Devices.find(S.TYPES.XS.value);
            if (!options.fixed) {
                const names = Object.keys(Devices.BLOCKS);
                const groups = ['analog', 'digital', 'devices', 'lines'].map((g) => [texts['blocks' + g],
                    names.filter((n) => Devices.BLOCKS[n].group === g).map((n) => [n, `${n} \u2013 ${texts['block' + n]}`])]);
                const kind = field(texts.block, block.name, (value) => {
                    const next = Object.assign({}, part, {value});
                    keepInside(next);
                    S.change(circuit, part, {value, x: next.x, y: next.y});
                    commit();
                }, groups);
                kind.querySelector('select').style.width = '17em';
                inspector.append(kind);
            }
            const own = Devices.readPairs(part.value.replace(/^\s*\w+/, '')) || {};
            pairFields(part, values, block.values, own, (next) => {
                part.value = `${block.name} ${Devices.writePairs(next)}`.trim();
            });
            const open = pins.filter((p) => p.optional).map((p) => p.name);
            if (open.length) {
                inspector.append(el('span', 'small text-muted align-self-end', texts.optionalpins.replace('%', open.join(', '))));
            }
        };

        // The model of a transistor: each LEVEL has values of its own. A real part is chosen by its name; where the
        // circuit is fixed, it can only become another real one.
        const levelField = (part) => {
            const list = Devices.levels(part.type);
            const real = Models.find(part.type, part.value);
            if (options.fixed ? !real : !list.length && !Models.list(part.type).length) {
                return;
            }
            const groups = {};
            Models.list(part.type).forEach((p) => {
                groups[p.group] = groups[p.group] || [];
                groups[p.group].push([p.name, `${p.name} \u2013 ${p.about}`]);
            });
            const old = S.split(part);
            const key = real ? real.name : Devices.levelKey(part.type, S.readModel(old.model) || {});
            const choices = options.fixed ? [] : list.map((l) => [l.key, l.name]);
            if (!list.length && !options.fixed) {
                choices.push(['', texts.opampcustom]);
            }
            Object.keys(groups).forEach((g) => choices.push([texts['real' + g.toLowerCase()] || g, groups[g]]));
            inspector.append(field(texts.modeltype, key, (k) => {
                const level = list.find((l) => l.key === k);
                part.value = level ? S.join(part, old.value, level.text) : k || S.TYPES[part.type].value;
                commit();
            }, key || !list.length ? choices : [['', '\u2013']].concat(choices)));
        };

        // The model of an op-amp: one with values of its own, or a real one. Only real ones have supply pins, so where the circuit
        // is fixed, a real one can only become another real one.
        const opampField = (part) => {
            const real = S.realOpamp(part);
            if (options.fixed && !real) {
                return;
            }
            const choices = Opamps.NAMES.map((name) => [name, `${name} \u2013 ${Opamps.find(name).about}`]);
            inspector.append(field(texts.modeltype, real ? real.name : '', (name) => {
                const next = Object.assign({}, part, {value: name || S.TYPES.OPAMP.value});
                keepInside(next);
                S.change(circuit, part, {value: next.value, x: next.x, y: next.y});
                commit();
            }, options.fixed ? choices : [['', texts.opampcustom]].concat(choices)));
            if (real) {
                inspector.append(el('span', 'small text-muted align-self-end', texts.opampsupply));
            }
        };

        // The value of a part that is a single number or name.
        const valueField = (part) => {
            const title = {LABEL: texts.nodename, NPN: texts.gain, PNP: texts.gain, OPAMP: texts.supply,
                ZENER: texts.zenervoltage, E: texts.gainratio, F: texts.gainratio, G: texts.transconductance,
                H: texts.transresistance, B: texts.formula}[part.type] || texts.value;
            const old = S.split(part);
            const input = field(title, ['LABEL', 'B'].includes(part.type) ? part.value : old.value, (v) => {
                if (part.type === 'B') {
                    // Without V= or I= it is a voltage.
                    part.value = /^[vi]\s*=/i.test(v) ? v : `V=${v}`;
                    commit();
                    return;
                }
                const clean = v.replace(/\|/g, ' ').trim();
                part.value = part.type === 'LABEL' ? clean : S.join(part, S.cleanNumber(clean), old.model);
                commit();
            });
            if (part.type === 'B') {
                input.querySelector('input').size = 30;
            }
            inspector.append(input);
        };

        // The extra lines. This box is made once, so that it keeps its size, its place and where it was scrolled to.
        const extra = el('div', 'filter-ngspice-extra');
        const area = el('textarea', 'form-control form-control-sm');
        areas++;
        area.id = `filter-ngspice-extra-${areas}`;
        area.spellcheck = false;
        area.placeholder = '.meas tran vmax MAX v(out)\nplot v(in)-v(out)';
        const areaLabel = el('label', 'small mb-0', texts.commands);
        areaLabel.htmlFor = area.id;
        const code = Highlight.attach(area, false);
        extra.append(areaLabel, code.root);
        if (!options.page) {
            extra.append(el('span', 'small text-muted d-block', texts.commandsungraded));
        }
        // It grows while typing: growing afterwards would move the Run button away from under the mouse.
        const grow = () => {
            area.rows = Math.max(2, Math.min(12, area.value.split('\n').length));
        };
        let shown = null;
        // Only after a change of the lines: what the person is typing stays when something else changes.
        const showCommands = () => {
            const text = circuit.commands.join('\n');
            if (text !== shown) {
                shown = text;
                if (area.value !== text) {
                    area.value = text;
                }
                grow();
                code.update();
            }
        };
        area.addEventListener('input', grow);
        area.addEventListener('change', () => {
            circuit.commands = area.value.split(/\r?\n/).map((c) => c.trim()).filter((c) => c).slice(0, 50);
            shown = null;
            commit();
        });

        // VBIC and HICUM do not know the current gain BF.
        const hasOwnGain = (part) => ['NPN', 'PNP'].includes(part.type) &&
            Devices.levelOf(S.readModel(S.split(part).model) || {}) > 1;

        // eslint-disable-next-line complexity
        const showForms = () => {
            inspector.replaceChildren();
            const part = selectedPart();
            if (count() > 1) {
                inspector.append(el('span', 'small', texts.selectedcount.replace('%', count())));
            }
            if (part && isGiven(part)) {
                inspector.append(el('span', 'small', texts.givenpart.replace('%', part.name === '-' ? part.value : part.name)));
            } else if (part) {
                if (S.TYPES[part.type].prefix && options.fixed) {
                    inspector.append(el('strong', 'align-self-center', part.name));
                } else if (S.TYPES[part.type].prefix) {
                    inspector.append(field(texts.partname, part.name, (v, input) => {
                        const ok = new RegExp(`^${S.TYPES[part.type].prefix}\\w*$`, 'i').test(v) &&
                            !circuit.parts.some((p) => p !== part && p.name.toUpperCase() === v.toUpperCase());
                        if (!ok) {
                            input.value = part.name;
                            return;
                        }
                        const words = circuit.analysis.split(/\s+/);
                        const old = part.name.toUpperCase();
                        circuit.analysis = words.map((w, i) => (i && w.toUpperCase() === old ? v : w)).join(' ');
                        part.name = v;
                        commit();
                    }));
                }
                if (part.type === 'V' || part.type === 'I') {
                    formFields(inspector, SOURCES, part.value, texts.shape, part.name, (v) => {
                        part.value = v;
                        commit();
                    });
                } else if (part.type === 'IC') {
                    chipFields(part);
                } else if (part.type === 'XS') {
                    blockFields(part);
                } else if (part.type in Devices.VALUES) {
                    const own = Devices.readPairs(part.value, true) || {};
                    const start = Devices.VALUES[part.type];
                    pairFields(part, Object.assign({}, start, own), start, own, (next) => {
                        part.value = Devices.writePairs(next);
                    });
                } else if (part.type === 'TIMER' || part.type === 'PWM') {
                    // The two controllers have other functions at most pins, so a fixed circuit keeps its own.
                    if (part.type === 'PWM' && !options.fixed) {
                        inspector.append(field(texts.modeltype, part.value, (v) => {
                            part.value = v;
                            commit();
                        }, Opamps.CONTROLLERS.map((name) => [name, name])));
                    }
                    const sorted = (S.boxed(part) || {pins: []}).pins.slice().sort((a, b) => a.number - b.number);
                    inspector.append(el('span', 'small text-muted align-self-end', `${texts.pins}: ` +
                        sorted.map((p) => `${p.number} ${p.name}`).join(' \u00b7 ')));
                } else if (part.type === 'OPAMP') {
                    opampField(part);
                    if (!S.realOpamp(part)) {
                        valueField(part);
                    }
                } else if (S.TYPES[part.type].value && !S.onlyModel(part.type) && !hasOwnGain(part) &&
                        !(options.fixed && part.type === 'LABEL')) {
                    valueField(part);
                }
                const circuitModel = S.realOpamp(part) || (Models.find(part.type, part.value) || {}).lines;
                const info = circuitModel ? null : S.MODELS[part.type];
                levelField(part);
                if (info) {
                    const old = S.split(part);
                    const label = field(texts.model, old.model || info.preset, (v) => {
                        part.value = S.join(part, old.value, v);
                        commit();
                    });
                    const input = label.querySelector('input');
                    input.size = 34;
                    input.placeholder = info.example;
                    label.append(el('span', 'text-muted d-block', texts.modelexample.replace('%', info.example)));
                    inspector.append(withParameters(part, label));
                }
            }
            showParameters();
            analysis.replaceChildren();
            formFields(analysis, ANALYSES, circuit.analysis, texts.analysis, '', (v) => {
                circuit.analysis = v;
                commit();
            });
            showCommands();
        };

        const refresh = () => {
            render();
            showForms();
        };

        const changed = (first) => {
            undo.disabled = at === 0;
            redo.disabled = at === history.length - 1;
            refresh();
            onChange(history[at], first === true);
        };

        const commit = () => {
            S.tidy(circuit);
            pick(selected.parts.filter((p) => circuit.parts.includes(p)), selected.wires.filter((w) => circuit.wires.includes(w)));
            const text = S.serialize(circuit);
            if (text !== history[at]) {
                history = history.slice(0, at + 1).concat(text);
                at++;
            }
            changed();
        };

        const go = (n) => {
            if (n >= 0 && n < history.length) {
                at = n;
                circuit = S.parse(history[at]);
                draft = drag = marquee = null;
                pick();
                changed();
            }
        };

        const inBoard = (part) => S.pinsOf(part).every(([x, y]) => x >= 0 && y >= 0 && x <= S.WIDTH && y <= S.HEIGHT);

        const alter = (values) => {
            const part = selectedPart();
            if (part && inBoard(Object.assign({}, part, values))) {
                S.change(circuit, part, values);
                commit();
            }
        };
        // Turns or mirrors a group around its middle.
        const turnGroup = (map, orient, swap) => {
            const {parts, wires} = selected;
            const [l, t, r, b] = bounds(parts, wires);
            const [cx, cy] = [Math.round((l + r) / 2), Math.round((t + b) / 2)];
            const move = ([x, y]) => map(x - cx, y - cy).map((v, i) => v + [cx, cy][i]);
            const corners = [move([l, t]), move([r, b])];
            const box = [0, 1].map((i) => Math.min(corners[0][i], corners[1][i]))
                .concat([0, 1].map((i) => Math.max(corners[0][i], corners[1][i])));
            const [dx, dy] = fit(box, 0, 0);
            if (box[3] - box[1] <= S.HEIGHT && box[2] - box[0] <= S.WIDTH) {
                transform(circuit, parts, wires, (p) => move(p).map((v, i) => v + [dx, dy][i]), orient, swap);
                commit();
            }
        };
        const rotate = () => {
            if (selectedPart()) {
                alter({turn: (selectedPart().turn + 1) % 4});
            } else if (selected.parts.length) {
                turnGroup((x, y) => [-y, x], (p) => ({turn: (p.turn + 1) % 4}), true);
            }
        };
        const mirror = () => {
            if (selectedPart()) {
                alter({mirror: !selectedPart().mirror});
            } else if (selected.parts.length) {
                turnGroup((x, y) => [-x, y], (p) => ({turn: (4 - p.turn) % 4, mirror: !p.mirror}), false);
            }
        };
        const nudge = (x, y) => {
            const [dx, dy] = fit(bounds(selected.parts, selected.wires), x, y);
            if (dx || dy) {
                transform(circuit, selected.parts, selected.wires, (p) => [p[0] + dx, p[1] + dy]);
                commit();
            }
        };
        const remove = () => {
            selected.parts.forEach((part) => {
                if (!isGiven(part)) {
                    circuit.parts = circuit.parts.filter((p) => p !== part);
                }
            });
            circuit.wires = circuit.wires.filter((w) => !selected.wires.includes(w));
            pick();
            commit();
        };
        const selectAll = () => {
            tool = 'select';
            draft = ghost = null;
            pick(circuit.parts.slice(), circuit.wires.slice());
            refresh();
        };

        const copy = () => {
            if (!count()) {
                return;
            }
            memory = S.serialize({parts: selected.parts, wires: selected.wires, analysis: ''}).trim();
            pasted = {text: memory, count: 0};
            if (options.share) {
                try {
                    localStorage.setItem(CLIPBOARD, memory);
                } catch (e) {
                    // Without storage the copy works in this page and through the clipboard of the computer.
                }
                copyText(memory, root);
            }
        };
        const cut = () => {
            copy();
            remove();
        };

        // True when a group at this step would touch or cover something that is already there.
        const collides = (parts, wires, dx, dy) => {
            const at = (p) => [p[0] + dx, p[1] + dy];
            const movedParts = parts.map((p) => Object.assign({}, p, {x: p.x + dx, y: p.y + dy}));
            const movedWires = wires.map((w) => ({a: at(w.a), b: at(w.b), first: w.first}));
            const ends = (ps, ws) => [].concat(...ps.map(S.pinsOf), ...ws.map((w) => [w.a, w.b]));
            const touches = (points, ps, ws) => points.some((p) => ws.some((w) => S.wireDistance(w, p) < 0.01) ||
                ps.some((q) => S.pinsOf(q).some((pin) => S.same(pin, p))));
            const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
            return touches(ends(movedParts, movedWires), circuit.parts, circuit.wires) ||
                touches(ends(circuit.parts, circuit.wires), movedParts, movedWires) ||
                movedParts.some((p) => circuit.parts.some((q) => overlap(S.boxOf(p), S.boxOf(q))));
        };

        const say = (text) => {
            notice = text;
            refresh();
        };

        // Adds a copied drawing: near the mouse, or a little beside the original.
        const insert = (text, atMouse) => {
            const drawing = readDrawing(text);
            if (!drawing) {
                say(texts.nothingtopaste);
                return;
            }
            const parts = drawing.parts.filter((p) => canAdd(p.type));
            const skipped = drawing.parts.length - parts.length;
            const wires = drawing.wires;
            if (!parts.length && drawing.parts.length) {
                say(texts.pasteskipped.replace('%', skipped));
                return;
            }
            if (!circuit.parts.length && drawing.hasAnalysis) {
                circuit.analysis = drawing.analysis;
                circuit.commands = drawing.commands;
            }
            pasted = {text, count: pasted.text === text ? pasted.count + 1 : 1};
            const box = bounds(parts, wires);
            const empty = !circuit.parts.length && !circuit.wires.length;
            let wanted = [2 * pasted.count, 2 * pasted.count];
            if (empty) {
                wanted = [0, 0];
            } else if (atMouse && pointer) {
                wanted = [pointer[0] - Math.round((box[0] + box[2]) / 2), pointer[1] - Math.round((box[1] + box[3]) / 2)];
            }
            const goal = fit(box, ...wanted);
            // The nearest place where the copy does not connect to anything by accident.
            let best = null;
            for (let dx = -box[0]; dx <= S.WIDTH - box[2]; dx++) {
                for (let dy = -box[1]; dy <= S.HEIGHT - box[3]; dy++) {
                    const far = Math.hypot(dx - goal[0], dy - goal[1]);
                    if ((!best || far < best.far) && !collides(parts, wires, dx, dy)) {
                        best = {far, dx, dy};
                    }
                }
            }
            const [dx, dy] = best ? [best.dx, best.dy] : goal;
            parts.forEach((p) => {
                p.x += dx;
                p.y += dy;
                const good = S.TYPES[p.type].prefix && new RegExp(`^${S.TYPES[p.type].prefix}\\w*$`, 'i').test(p.name);
                if (!good || circuit.parts.some((q) => q.name.toUpperCase() === p.name.toUpperCase())) {
                    p.name = S.freeName(circuit, p.type);
                }
                circuit.parts.push(p);
            });
            wires.forEach((w) => {
                w.a = [w.a[0] + dx, w.a[1] + dy];
                w.b = [w.b[0] + dx, w.b[1] + dy];
                circuit.wires.push(w);
            });
            tool = 'select';
            draft = ghost = null;
            pick(parts, wires);
            notice = skipped ? texts.pasteskipped.replace('%', skipped) : '';
            commit();
        };

        const stored = () => {
            try {
                return options.share && localStorage.getItem(CLIPBOARD) || memory;
            } catch (e) {
                return memory;
            }
        };
        const paste = async() => {
            let text = stored();
            if (!text && options.share) {
                try {
                    text = await navigator.clipboard.readText();
                } catch (e) {
                    text = '';
                }
            }
            insert(text, false);
        };

        // What is wrong with the extra lines, as texts. Only dot commands where parts are limited: a line such as
        // "R9 out 0 1k" would add a part.
        const commandProblems = () => circuit.commands.map((c) => {
            const word = c.split(/\s+/)[0].toLowerCase();
            const limited = options.fixed || !options.page;
            let key = limited && !/^([.*+]|plot$)/.test(word) ? 'commanddot' : '';
            if (/^\.(op|tran|ac|dc|noise|tf|pz|disto|sens|sp)$/.test(word)) {
                key = 'commandanalysis';
            } else if (/^\.(end|control|endc|include|inc|lib|endl|title)$/.test(word)) {
                key = 'commandforbidden';
            }
            return key ? texts[key].replace('%', () => c) : '';
        }).filter((t) => t);

        const setTool = (name) => {
            tool = name;
            panMode = false;
            setView(view.x, view.y, view.w);
            draft = ghost = null;
            if (name !== 'select') {
                pick();
            }
            refresh();
        };

        const locate = (e) => {
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
            const exact = [p.x / GRID, p.y / GRID];
            const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
            return {exact, grid: [clamp(exact[0], S.WIDTH), clamp(exact[1], S.HEIGHT)]};
        };

        const endNear = (exact, reach) => [].concat(...circuit.parts.map(S.pinsOf), ...circuit.wires.map((w) => [w.a, w.b]))
            .find((p) => Math.hypot(p[0] - exact[0], p[1] - exact[1]) < reach);
        const partNear = ([x, y]) => circuit.parts.slice().reverse().find((p) => {
            const [l, t, r, b] = S.boxOf(p);
            return x >= l && x <= r && y >= t && y <= b;
        });
        const wireNear = (exact) => circuit.wires.find((w) => S.wireDistance(w, exact) < 0.4);

        const endWire = (p, stop) => {
            const from = draft.a;
            if (S.same(from, p)) {
                draft = null;
                render();
                return;
            }
            const joined = endNear(p, 0.1) || wireNear(p);
            circuit.wires.push(S.chooseCorner(circuit, {a: from, b: p}));
            draft = stop || joined ? null : {a: p, b: p, moved: false};
            commit();
        };

        // Moving and zooming the view comes first: while it runs, the listeners for drawing do not see the pointer.
        const pinch = () => {
            const [p, q] = Array.from(touches.values());
            return {middle: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], size: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1};
        };
        svg.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch') {
                touches.set(e.pointerId, [e.clientX, e.clientY]);
            }
            const still = options.readonly || options.fixed && !partNear(place(e.clientX, e.clientY).map((v) => v / GRID));
            if (touches.size === 2) {
                // The second finger ends what the first one began.
                if (drag && drag.moved) {
                    circuit = S.parse(history[at]);
                    pick();
                }
                draft = drag = marquee = null;
                refresh();
                hold = {pinch: pinch()};
            } else if (zoomed() && (e.button === 1 || !e.button && (space || panMode || still))) {
                hold = {from: [e.clientX, e.clientY], view, scale: svg.getScreenCTM().a};
                svg.style.cursor = 'grabbing';
                if (options.fixed) {
                    pick();
                    refresh();
                }
            } else {
                return;
            }
            e.preventDefault();
            e.stopImmediatePropagation();
            svg.setPointerCapture(e.pointerId);
        });
        svg.addEventListener('pointermove', (e) => {
            if (touches.has(e.pointerId)) {
                touches.set(e.pointerId, [e.clientX, e.clientY]);
            }
            if (!hold) {
                return;
            }
            e.stopImmediatePropagation();
            if (hold.pinch && touches.size === 2) {
                const next = pinch();
                const [p, q] = [place(...hold.pinch.middle), place(...next.middle)];
                setView(view.x + p[0] - q[0], view.y + p[1] - q[1], view.w);
                zoomAt(next.size / hold.pinch.size, place(...next.middle));
                hold.pinch = next;
            } else if (hold.from) {
                setView(hold.view.x - (e.clientX - hold.from[0]) / hold.scale,
                    hold.view.y - (e.clientY - hold.from[1]) / hold.scale, view.w);
                svg.style.cursor = 'grabbing';
            }
        });
        const release = (e) => {
            touches.delete(e.pointerId);
            if (hold) {
                e.stopImmediatePropagation();
                // After a pinch the finger that stays does nothing until it is lifted too.
                hold = touches.size ? {} : null;
                setView(view.x, view.y, view.w);
            }
        };
        svg.addEventListener('pointerup', release);
        svg.addEventListener('pointercancel', release);
        svg.addEventListener('wheel', (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                zoomAt(Math.exp(-Math.max(-25, Math.min(25, e.deltaY)) * 0.01), place(e.clientX, e.clientY));
            }
        }, {passive: false});
        svg.addEventListener('keyup', (e) => {
            space = space && e.key !== ' ';
        });
        svg.addEventListener('blur', () => {
            space = false;
        });

        // eslint-disable-next-line complexity
        svg.addEventListener('pointerdown', (e) => {
            if (e.button || options.readonly) {
                return;
            }
            if (options.fixed) {
                const part = partNear(locate(e).exact);
                pick(part ? [part] : []);
                refresh();
                return;
            }
            e.preventDefault();
            svg.focus({preventScroll: true});
            svg.setPointerCapture(e.pointerId);
            notice = '';
            const {exact, grid} = locate(e);
            if (S.TYPES[tool]) {
                const part = {type: tool, name: S.freeName(circuit, tool), x: grid[0], y: grid[1], turn: 0, mirror: false,
                    value: S.TYPES[tool].value};
                S.pinsOf(part).forEach(([x, y]) => {
                    part.x += Math.max(0, -x) - Math.max(0, x - S.WIDTH);
                    part.y += Math.max(0, -y) - Math.max(0, y - S.HEIGHT);
                });
                circuit.parts.push(part);
                pick([part]);
                tool = 'select';
                ghost = null;
                commit();
                return;
            }
            if (draft) {
                endWire(endNear(exact, 0.6) || grid, false);
                return;
            }
            const end = e.shiftKey ? null : endNear(exact, 0.5);
            if (tool === 'wire' || end) {
                pick();
                const p = end || grid;
                draft = {a: p, b: p, moved: false};
                refresh();
                return;
            }
            const part = partNear(exact);
            const wire = part ? null : wireNear(exact);
            const hit = part || wire;
            const inGroup = selected.parts.includes(hit) || selected.wires.includes(hit);
            if (e.shiftKey && hit) {
                // Adds to the selection, or takes away from it.
                const toggle = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : list.concat(item || []));
                pick(toggle(selected.parts, part), toggle(selected.wires, wire));
            } else if (hit) {
                const group = inGroup && count() > 1;
                if (!group) {
                    pick(part ? [part] : [], wire ? [wire] : []);
                }
                if (part || group) {
                    drag = {parts: selected.parts.map((p) => circuit.parts.indexOf(p)),
                        wires: selected.wires.map((w) => circuit.wires.indexOf(w)),
                        from: grid, before: S.serialize(circuit), moved: false, only: group ? [part, wire] : null};
                }
            } else {
                marquee = {from: exact, to: exact, parts: e.shiftKey ? selected.parts : [],
                    wires: e.shiftKey ? selected.wires : []};
                pick(marquee.parts, marquee.wires);
            }
            refresh();
        });

        svg.addEventListener('pointermove', (e) => {
            if (options.readonly) {
                return;
            }
            if (options.fixed) {
                const free = zoomed() ? 'grab' : 'default';
                svg.style.cursor = partNear(locate(e).exact) ? 'pointer' : free;
                return;
            }
            const {exact, grid} = locate(e);
            pointer = grid;
            if (S.TYPES[tool]) {
                ghost = {x: grid[0], y: grid[1]};
                render();
            } else if (draft) {
                draft.b = endNear(exact, 0.6) || grid;
                draft.moved = draft.moved || (e.buttons === 1 && !S.same(draft.a, draft.b));
                render();
            } else if (drag) {
                const [dx, dy] = [grid[0] - drag.from[0], grid[1] - drag.from[1]];
                if (!dx && !dy && !drag.moved) {
                    return;
                }
                drag.moved = true;
                const next = S.parse(drag.before);
                const [parts, wires] = [drag.parts.map((i) => next.parts[i]), drag.wires.map((i) => next.wires[i])];
                const [x, y] = fit(bounds(parts, wires), dx, dy);
                transform(next, parts, wires, (p) => [p[0] + x, p[1] + y]);
                circuit = next;
                pick(parts, wires);
                render();
            } else if (marquee) {
                marquee.to = exact;
                const [l, r] = [marquee.from[0], exact[0]].sort((a, b) => a - b);
                const [t, b] = [marquee.from[1], exact[1]].sort((a, b) => a - b);
                const inside = ([x, y]) => x >= l && x <= r && y >= t && y <= b;
                const more = (list, found) => list.concat(found.filter((x) => !list.includes(x)));
                pick(more(marquee.parts, circuit.parts.filter((p) => {
                    const box = S.boxOf(p);
                    return inside([box[0], box[1]]) && inside([box[2], box[3]]);
                })), more(marquee.wires, circuit.wires.filter((w) => S.wirePath(w).every(inside))));
                render();
            }
        });

        svg.addEventListener('pointerup', () => {
            if (draft && draft.moved) {
                endWire(draft.b, true);
            } else if (drag && drag.moved) {
                drag = null;
                commit();
            } else if (drag && drag.only) {
                // A click without a move leaves only that item of the group.
                pick(drag.only[0] ? [drag.only[0]] : [], drag.only[1] ? [drag.only[1]] : []);
                refresh();
            } else if (marquee) {
                marquee = null;
                refresh();
            }
            drag = null;
        });
        svg.addEventListener('pointercancel', () => {
            draft = marquee = null;
            if (drag) {
                circuit = S.parse(history[at]);
                drag = null;
                pick();
            }
            refresh();
        });
        svg.addEventListener('pointerleave', () => {
            pointer = null;
            if (ghost) {
                ghost = null;
                render();
            }
        });
        svg.addEventListener('dblclick', () => {
            draft = null;
            render();
            const input = inspector.querySelectorAll('input')[options.fixed ? 0 : 1];
            if (input) {
                input.select();
            }
        });

        let waiting = 0;
        document.addEventListener('paste', (e) => {
            if (options.share && !options.fixed && document.activeElement === svg) {
                e.preventDefault();
                clearTimeout(waiting);
                insert(e.clipboardData.getData('text/plain') || stored(), true);
            }
        });

        // eslint-disable-next-line complexity
        svg.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            const arrows = {arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1]};
            let used = true;
            if (notice) {
                notice = '';
                render();
            }
            if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'y')) {
                go(at + (key === 'y' || e.shiftKey ? 1 : -1));
            } else if (!e.ctrlKey && !e.metaKey && !e.altKey && ['+', '=', '-', '0', ' '].includes(key)) {
                ({'+': () => zoomAt(1.25), '=': () => zoomAt(1.25), '-': () => zoomAt(0.8), '0': whole, ' ': () => {
                    space = true;
                }})[key]();
            } else if (options.fixed) {
                used = false;
            } else if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && 'acx'.includes(key)) {
                ({a: selectAll, c: copy, x: cut})[key]();
            } else if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && key === 'v') {
                // Boards that share wait for the paste event, which brings the clipboard of the computer.
                used = !options.share;
                if (used) {
                    insert(memory, true);
                } else {
                    clearTimeout(waiting);
                    waiting = setTimeout(() => insert(stored(), true), 300);
                }
            } else if (e.ctrlKey || e.metaKey || e.altKey) {
                used = false;
            } else if (key === 'escape') {
                setTool('select');
            } else if (key === 'w') {
                setTool('wire');
            } else if (count() && (key === 'delete' || key === 'backspace')) {
                remove();
            } else if (selected.parts.length && key === 'r') {
                rotate();
            } else if (selected.parts.length && key === 'm') {
                mirror();
            } else if (selected.parts.length && arrows[key]) {
                nudge(...arrows[key]);
            } else {
                used = false;
            }
            if (used) {
                e.preventDefault();
            }
        });

        const toolButton = (name, text, icon) => {
            const b = button(icon ? '' : text, () => setTool(tool === name ? 'select' : name), 'btn btn-sm border p-1');
            b.dataset.tool = name;
            b.title = text;
            b.style.color = INK;
            if (icon) {
                b.setAttribute('aria-label', text);
                const i = svgEl('svg', {viewBox: name === 'CPL' ? '-72 -49 144 98' : '-62 -42 124 84',
                    width: 46, height: 31, 'aria-hidden': 'true'});
                const g = symbol({type: name, value: ''}, INK);
                g.setAttribute('stroke-width', 3);
                if (name === 'GND' || name === 'LABEL') {
                    g.setAttribute('transform', 'scale(1.6) translate(0 -8)');
                }
                i.append(g);
                if (name === 'LABEL') {
                    i.append(svgEl('text', {x: 12, y: -12, 'font-size': 28, fill: INK}, 'A'));
                }
                b.append(i);
            }
            return b;
        };
        if (!options.fixed) {
            palette.append(toolButton('select', texts.select), toolButton('wire', texts.wire));
            const partButton = (type) => toolButton(type, texts['part' + type.toLowerCase()], true);
            PALETTE.filter(canAdd).forEach((type) => palette.append(partButton(type)));
            const groups = MORE.map((g) => g.filter(canAdd)).filter((g) => g.length);
            const total = [].concat(...groups).length;
            if (total && total <= 6) {
                // A question that allows only a few of them.
                [].concat(...groups).forEach((type) => palette.append(partButton(type)));
            } else if (total) {
                const box = el('div', 'flex-wrap w-100');
                box.style.gap = '4px 16px';
                groups.forEach((g) => {
                    const group = el('div', 'd-flex flex-wrap');
                    group.style.gap = '4px';
                    group.append(...g.map(partButton));
                    box.append(group);
                });
                const more = button(texts.moreparts, () => {
                    const open = box.style.display === 'none';
                    box.style.display = open ? 'flex' : 'none';
                    more.setAttribute('aria-expanded', String(open));
                    more.textContent = open ? texts.fewerparts : texts.moreparts;
                }, 'btn btn-sm border p-1 px-2');
                more.style.color = INK;
                more.style.background = '#fff';
                more.setAttribute('aria-expanded', 'false');
                box.style.display = 'none';
                palette.append(more, box);
            }
        }
        const undo = button(texts.undo, () => go(at - 1));
        const redo = button(texts.redo, () => go(at + 1));
        // The keys work on the board after a mouse click on a button. Moodle gives the focus back to a clicked button, so wait.
        const focusBoard = (e) => {
            if (e.detail) {
                setTimeout(() => svg.focus({preventScroll: true}), 0);
            }
        };
        palette.addEventListener('click', focusBoard);
        const rotateButton = button(texts.rotate, rotate);
        const mirrorButton = button(texts.mirror, mirror);
        const deleteButton = button(texts.delete, remove, 'btn btn-outline-danger btn-sm');
        const cutButton = button(texts.cut, cut);
        const pictureButton = button(texts.downloadcircuit, () => Csv.download(picture(), 'ngspice-circuit.svg', 'image/svg+xml'));
        const copyButton = button(texts.copy, copy);
        const pasteButton = button(texts.paste, paste);
        const editRow = el('div', 'd-flex flex-wrap');
        editRow.style.gap = '4px';
        editRow.setAttribute('role', 'group');
        editRow.setAttribute('aria-label', texts.edit);
        editRow.append(undo, redo);
        if (!options.fixed) {
            editRow.append(rotateButton, mirrorButton, deleteButton, cutButton, copyButton, pasteButton);
        }
        const zoomRow = el('div', 'd-flex flex-wrap');
        zoomRow.style.gap = '4px';
        zoomRow.setAttribute('role', 'group');
        zoomRow.setAttribute('aria-label', texts.zoom);
        const zoomOutButton = button('\u2212', () => zoomAt(0.8));
        const wholeButton = button('100%', whole);
        const zoomInButton = button('+', () => zoomAt(1.25));
        const fitButton = button(texts.zoomfit, fitCircuit);
        const moveButton = button(texts.moveview, () => {
            const on = !panMode;
            if (!options.readonly) {
                setTool('select');
            }
            panMode = on;
            setView(view.x, view.y, view.w);
        });
        [[zoomOutButton, texts.zoomout], [wholeButton, texts.zoomwhole], [zoomInButton, texts.zoomin]].forEach(([b, title]) => {
            b.title = title;
            b.setAttribute('aria-label', title);
        });
        wholeButton.style.minWidth = '4em';
        zoomRow.append(zoomOutButton, wholeButton, zoomInButton, fitButton);
        if (options.readonly) {
            svg.removeAttribute('tabindex');
            svg.setAttribute('role', 'img');
            zoomRow.classList.add('my-2');
            root.append(svg, zoomRow);
        } else {
            if (!options.fixed) {
                zoomRow.append(moveButton);
            }
            // Below the board: editing first, then the zoom.
            const tools = el('div', 'd-flex flex-wrap my-2');
            tools.style.gap = '4px 16px';
            tools.append(editRow, zoomRow);
            const help = el('div', 'alert alert-info small p-2 mb-2', texts.hint);
            help.hidden = true;
            if (!options.fixed) {
                boards++;
                help.id = `filter-ngspice-help-${boards}`;
                const helpButton = button(texts.help, () => {
                    help.hidden = !help.hidden;
                    helpButton.setAttribute('aria-expanded', String(!help.hidden));
                });
                helpButton.setAttribute('aria-expanded', 'false');
                helpButton.setAttribute('aria-controls', help.id);
                tools.append(helpButton);
            }
            tools.addEventListener('click', focusBoard);
            // The fields change with the selection and the analysis. The extra lines are beside them, so that they stay in place.
            const fields = el('div', 'filter-ngspice-fields');
            fields.append(hint, inspector, analysis);
            const settings = el('div', 'filter-ngspice-settings');
            settings.append(fields, extra);
            root.append(palette, svg, tools, help, settings, parameters);
        }
        // Enter in a field must not send the quiz or the form around the board.
        root.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
                e.preventDefault();
                e.target.blur();
            }
        });

        changed(true);
        whole();
        return {
            root,
            palette,
            board: svg,
            pictureButton,
            circuit: () => circuit,
            commandProblems,
            text: () => history[at],
            reset: () => {
                asText.clear();
                circuit = S.parse(original);
                draft = drag = marquee = null;
                pick();
                commit();
            },
        };
    };

    return {create, copyText};
});
