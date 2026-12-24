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
 * Editable ngspice circuits.
 *
 * @module     filter_ngspice/viewer
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['core/str', 'filter_ngspice/schematic', 'filter_ngspice/editor', 'filter_ngspice/plots'],
function(Str, Schematic, Editor, Plots) {
    const spiceNumber = Schematic.spiceNumber;
    const TIMEOUT = 30000;
    const COLOURS = ['#0f6cbf', '#c2410c', '#15803d', '#7e22ce', '#b91c1c', '#0e7490'];
    const STRINGS = [
        'acamplitude', 'amplitude', 'analysis', 'axisfrequency', 'axistime', 'badmodel', 'badname', 'badplot',
        'badvalue', 'board', 'commandanalysis', 'commanddot', 'commandforbidden', 'commands', 'commandsungraded',
        'copied', 'copy', 'copyfailed', 'copynetlist', 'copypagecode', 'current', 'cut', 'delete', 'edit',
        'exitfullscreen', 'frequency', 'from', 'fromfrequency', 'fullscreen', 'gain', 'givenpart', 'high', 'hint',
        'hintempty', 'hintplace', 'hintsim', 'hintwire', 'kindac', 'kindacsweep', 'kindcustom', 'kinddc',
        'kinddcsweep', 'kindop', 'kindpulse', 'kindsine', 'kindtran', 'level', 'low', 'measurements', 'mirror',
        'model', 'modelexample', 'moveview', 'netlist', 'noacsource', 'nodata', 'nodename', 'noground', 'noparts',
        'nosweepsource', 'nothingtopaste', 'offset', 'ontime', 'openpin', 'partam', 'partc', 'partd', 'partgnd',
        'parti', 'partl', 'partlabel', 'partled', 'partname', 'partnmos', 'partnpn', 'partopamp', 'partpmos',
        'partpnp', 'partr', 'parts', 'partv', 'partzener', 'paste', 'pasteskipped', 'period', 'plotfailed', 'redo',
        'reset', 'rotate', 'run', 'running', 'select', 'selectedcount', 'shape', 'source', 'spicetext', 'startempty',
        'step', 'stoptime', 'supply', 'timeout', 'to', 'tofrequency', 'undo', 'value', 'voltage', 'wire',
        'zenervoltage', 'zoom', 'zoomfit', 'zoomin', 'zoomout', 'zoomwhole',
    ];
    // Raise this when vendor/worker.js changes: browsers keep the old file otherwise.
    const WORKER_VERSION = 3;
    let workerUrl = '';
    let worker = null;
    let chain = Promise.resolve();

    // One circuit at a time: they share one engine. The worker is dropped after a timeout or crash.
    const simulate = (netlist, expressions) => {
        const run = () => new Promise((resolve, reject) => {
            worker = worker || new Worker(`${workerUrl}?v=${WORKER_VERSION}`, {type: 'module'});
            const drop = (reason) => {
                clearTimeout(timer);
                worker.terminate();
                worker = null;
                reject(reason);
            };
            const timer = setTimeout(() => drop('timeout'), TIMEOUT);
            worker.onmessage = (e) => {
                clearTimeout(timer);
                if (e.data.restart) {
                    worker.terminate();
                    worker = null;
                }
                resolve(e.data);
            };
            worker.onerror = (e) => drop(e.message || 'worker error');
            worker.postMessage({netlist, expressions});
        });
        const result = chain.then(run);
        chain = result.catch(() => null);
        return result;
    };

    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        node.className = className || '';
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    };

    const PREFIXES = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\u00b5'], [1e-9, 'n'], [1e-12, 'p'],
        [1e-15, 'f']];

    // The SI prefix that suits a value: 0.002 gives [1e-3, 'm'].
    const prefix = (v) => {
        const size = Math.abs(v) * (1 + 1e-9);
        return PREFIXES.find((p) => size >= p[0]) || [1, ''];
    };

    // The decimal separator of the person's language: 1.5 or 1,5.
    let decimal = '.';
    const round = (v, digits) => Number(v.toPrecision(digits || 4)).toString().replace('.', decimal);

    const withUnit = (v, unit) => {
        const p = prefix(v);
        return `${round(v / p[0])} ${p[1]}${unit}`.trim();
    };

    const sourceUnit = (name) => ({v: 'V', i: 'A', r: '\u03a9', t: '\u00b0C'}[name[0].toLowerCase()] || '');

    // Reads the .dc line: the swept source and, in a nested sweep, the second source and its values.
    const readSweep = (netlist) => {
        const words = (/^[ \t]*\.dc[ \t]+(.+)$/im.exec(netlist) || ['', ''])[1].replace(/[;$].*$/, '').trim().split(/\s+/);
        if (words.length < 4) {
            return null;
        }
        return {name: words[0], outer: words.length >= 8 ? words[4] : '', start: spiceNumber(words[5]),
            step: spiceNumber(words[7])};
    };

    // Round tick values (1, 2 or 5 times a power of ten) inside a range.
    const ticks = (lo, hi) => {
        const raw = (hi - lo) / 5;
        const power = Math.pow(10, Math.floor(Math.log10(raw)));
        const step = [1, 2, 5, 10].find((m) => m * power >= raw * 0.999) * power;
        const list = [];
        for (let i = Math.ceil(lo / step - 1e-6); i * step <= hi + step * 1e-6; i++) {
            list.push(i * step);
        }
        return list;
    };

    const svgEl = (tag, attrs, text) => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    };

    const range = (values) => {
        let [lo, hi] = [Infinity, -Infinity];
        values.forEach((v) => {
            if (isFinite(v)) {
                lo = Math.min(lo, v);
                hi = Math.max(hi, v);
            }
        });
        if (lo > hi) {
            return [-1, 1];
        }
        const spread = Math.abs(hi) * 0.1 || 1;
        return hi - lo > Math.abs(hi) * 1e-9 ? [lo, hi] : [lo - spread, hi + spread];
    };

    // Draws the curves. Axis x: {name, unit, log}. Each curve: {xs, values, colour, label}.
    const draw = (title, unit, x, curves) => {
        const labelled = curves.some((c) => c.label);
        const [W, H, L, R, T, B] = [640, 260, 60, labelled ? 90 : 16, 24, 40];
        const tx = (v) => (x.log ? Math.log10(v) : v);
        const flat = (key) => [].concat(...curves.map((c) => Array.from(c[key])));
        const [x0, x1] = x.limit || range(flat('xs').map(tx));
        const seen = x.limit ? [].concat(...curves.map((c) => Array.from(c.values)
            .filter((v, i) => tx(c.xs[i]) >= x0 && tx(c.xs[i]) <= x1))) : flat('values');
        let [y0, y1] = x.ylimit || range(seen);
        const pad = x.ylimit ? 0 : (y1 - y0) * 0.05;
        y0 -= pad;
        y1 += pad;
        const px = (v) => L + (tx(v) - x0) / (x1 - x0) * (W - L - R);
        const py = (v) => H - B - (v - y0) / (y1 - y0) * (H - T - B);
        // Values without a unit get a factor only when they are very small or large.
        const scale = (size, u) => (u || size < 1e-2 || size >= 1e5 ? prefix(size) : [1, '']);
        const yp = unit === 'dB' || unit === '\u00b0' ? [1, ''] : scale(Math.max(Math.abs(y0 + pad), Math.abs(y1 - pad)), unit);
        const xp = x.log ? [1, ''] : scale(Math.max(Math.abs(x0), Math.abs(x1)), x.unit);
        // Without a unit a prefix alone would be a riddle: 0.001 is shown as a factor.
        const named = (name, p, u) => {
            if (u) {
                return `${name} (${p[1]}${u})`;
            }
            return p[0] === 1 ? name : `${name} (\u00d7${p[0].toExponential(0)})`;
        };
        const heading = named(title, yp, unit);
        const clipId = 'ngspice-clip-' + Math.random().toString(36).slice(2);
        const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': heading,
            style: 'max-width:760px;background:#fff;font:12px sans-serif'});
        svg.append(svgEl('text', {x: L, y: 15, fill: '#222'}, heading));
        const clip = svgEl('clipPath', {id: clipId});
        clip.append(svgEl('rect', {x: L, y: T - 1, width: W - L - R, height: H - T - B + 2}));
        svg.append(clip);
        let xt = ticks(x0, x1);
        if (x.log) {
            const decades = xt.filter((t) => Math.abs(t - Math.round(t)) < 1e-6);
            xt = (decades.length > 1 ? decades : xt).map((t) => Math.pow(10, t));
        }
        xt.forEach((t) => {
            svg.append(svgEl('path', {d: `M${px(t)} ${T}V${H - B}`, stroke: '#ddd'}));
            svg.append(svgEl('text', {x: px(t), y: H - B + 15, 'text-anchor': 'middle', fill: '#444'},
                x.log ? withUnit(t, '') : round(t / xp[0])));
        });
        ticks(y0, y1).forEach((t) => {
            svg.append(svgEl('path', {d: `M${L} ${py(t)}H${W - R}`, stroke: Math.abs(t) < (y1 - y0) * 1e-6 ? '#999' : '#ddd'}));
            svg.append(svgEl('text', {x: L - 6, y: py(t) + 4, 'text-anchor': 'end', fill: '#444'}, round(t / yp[0])));
        });
        svg.append(svgEl('text', {x: (W + L - R) / 2, y: H - 6, 'text-anchor': 'middle', fill: '#444'},
            named(x.name, xp, x.unit)));
        const used = [];
        curves.forEach((c) => {
            const d = Array.from(c.values).map((v, i) => (isFinite(v) ? `${px(c.xs[i]).toFixed(1)} ${py(v).toFixed(1)}` : null))
                .filter((point) => point).join('L');
            if (!d) {
                return;
            }
            svg.append(svgEl('path', {d: 'M' + d, fill: 'none', stroke: c.colour, 'stroke-width': 2,
                'clip-path': `url(#${clipId})`}));
            const y = py(c.values[c.values.length - 1]) + 4;
            if (c.label && isFinite(y) && y > T && y < H - B + 8 && !used.some((other) => Math.abs(other - y) < 11)) {
                used.push(y);
                svg.append(svgEl('text', {x: W - R + 5, y, fill: c.colour}, c.label));
            }
        });
        return svg;
    };

    // A plot with a check box for each signal. The choice is kept in hidden for the next run.
    const plot = (title, unit, x, signals, hidden) => {
        const figure = el('div', 'mb-3');
        const area = el('div');
        const legend = el('div', 'small');
        const redraw = () => {
            const visible = signals.filter((s) => !hidden.has(s.key || s.name));
            area.replaceChildren(draw(title, unit, x, [].concat(...visible.map((s) => s.curves))));
        };
        signals.forEach((s) => {
            const label = el('label', 'me-3 mr-3 mb-0');
            const box = el('input', 'me-1 mr-1');
            box.type = 'checkbox';
            box.checked = !hidden.has(s.key || s.name);
            box.style.accentColor = s.colour;
            label.style.color = s.colour;
            label.append(box, s.name);
            box.addEventListener('change', () => {
                if (box.checked) {
                    hidden.delete(s.key || s.name);
                } else {
                    hidden.add(s.key || s.name);
                }
                redraw();
            });
            legend.append(label);
        });
        redraw();
        figure.append(area, legend);
        return figure;
    };

    const show = (out, raw, netlist, hidden, texts, plots) => {
        // The results of plot commands, in the order of their expressions.
        const custom = {};
        raw.data.forEach((d) => {
            const m = /ngplot(\d+)/.exec(d.name);
            if (m) {
                custom[m[1]] = d;
            }
        });
        let next = 0;
        const wanted = plots.map((p) => Object.assign({}, p, {items: p.expressions.map((name) => ({name, data: custom[next++]})),
            across: p.vs ? {name: p.vs, data: custom[next++]} : null}));
        // Nodes inside a model or subcircuit are not part of the circuit the student sees.
        const result = Object.assign({}, raw, {data: raw.data.filter((d) => !/[#.]|ngplot\d/.test(d.name))});
        const units = {voltage: 'V', current: 'A'};
        if (result.numPoints === 1) {
            const table = el('table', 'table table-sm w-auto');
            result.data.forEach((d) => {
                const row = el('tr');
                const v = d.values[0];
                row.append(el('th', '', d.name),
                    el('td', '', withUnit(typeof v === 'object' ? Math.hypot(v.real, v.img) : v, units[d.type] || '')));
                table.append(row);
            });
            [].concat(...wanted.map((p) => p.items)).filter((item) => item.data).forEach((item) => {
                const row = el('tr');
                row.append(el('th', '', item.name), el('td', '', withUnit(item.data.values[0], Plots.unitOf(item.name))));
                table.append(row);
            });
            out.append(table);
            return;
        }
        const complex = result.dataType === 'complex';
        const first = result.data[0];
        const xs = Array.from(first.values).map((v) => (complex ? v.real : v));
        const x = {name: {time: texts.axistime, frequency: texts.axisfrequency}[first.type] || first.name,
            unit: {time: 's', frequency: 'Hz'}[first.type] || '', log: complex && xs[0] > 0};
        const sweep = /sweep/i.test(first.name) ? readSweep(netlist) : null;
        const starts = [0];
        if (sweep) {
            x.name = sweep.name;
            x.unit = sourceUnit(sweep.name);
            if (sweep.outer) {
                // The inner sweep starts again for each value of the second source.
                for (let i = 1; i < xs.length; i++) {
                    if (Math.abs(xs[i] - xs[0]) < Math.abs(xs[1] - xs[0]) * 1e-3) {
                        starts.push(i);
                    }
                }
            }
        }
        const cut = (list) => starts.map((from, i) => list.slice(from, starts[i + 1]));
        const parts = cut(xs);
        const toSignal = (name, values, n, across) => {
            const colour = COLOURS[n % COLOURS.length];
            let curves = cut(values).map((part, i) => ({xs: (across || parts)[i], values: part, colour,
                label: starts.length > 1 ?
                    `${sweep.outer}=${withUnit(sweep.start + i * sweep.step, sourceUnit(sweep.outer))}` : ''}));
            // A signal that the second source does not change is one curve without a label.
            if (!across && curves.every((c) => c.values.every((v, i) => Math.abs(v - curves[0].values[i]) <= 1e-9 * Math.abs(v)))) {
                curves = [Object.assign(curves[0], {label: ''})];
            }
            return {name, colour, curves};
        };
        ['voltage', 'current'].forEach((type) => {
            const signals = result.data.slice(1).filter((d) => d.type === type).map((d, n) => toSignal(d.name, Array.from(d.values)
                .map((v) => (complex ? 20 * Math.log10(Math.hypot(v.real, v.img)) : v)), n));
            if (signals.length) {
                out.append(plot(texts[type], complex ? 'dB' : units[type], x, signals, hidden));
            }
        });

        // Then the plots of plot commands. Complex results, such as v(out) in a frequency sweep, are shown by their size.
        const numbers = (item) => {
            const values = Array.from(item.data.values);
            if (complex) {
                return values.every((v) => !v.img) ? values.map((v) => v.real) : values.map((v) => Math.hypot(v.real, v.img));
            }
            // The function mean() and its like give one value, which ngspice fills up with zeros.
            const single = /\b(mean|avg|vecmax|vecmin|maximum|minimum|length)\s*\(/i.test(item.name) &&
                values.slice(1).every((v) => v === 0);
            return single ? values.map(() => values[0]) : values;
        };
        wanted.forEach((p, number) => {
            const missing = p.items.concat(p.across || []).filter((item) => !item.data).map((item) => item.name);
            if (missing.length) {
                out.append(el('p', 'alert alert-warning', texts.plotfailed.replace('%', () => missing.join(', '))));
            }
            const items = p.items.filter((item) => item.data);
            if (!items.length || p.across && !p.across.data) {
                return;
            }
            const across = p.across ? cut(numbers(p.across)) : null;
            const signals = items.map((item, n) => Object.assign(toSignal(item.name, numbers(item), n, across),
                {key: `${number}:${item.name}`}));
            const found = items.map((item) => Plots.unitOf(item.name));
            const axis = Object.assign({}, x, across ? {name: p.vs, unit: Plots.unitOf(p.vs), log: false} : {});
            axis.name = p.xlabel || axis.name;
            const limit = (values) => {
                const [a, b] = (values || []).map(Schematic.spiceNumber);
                return a < b ? [a, b] : null;
            };
            const [horizontal, vertical] = [limit(p.xlimit), limit(p.ylimit)];
            axis.limit = horizontal && axis.log ? horizontal.map((v) => Math.log10(Math.max(v, xs[0]))) : horizontal;
            axis.ylimit = vertical;
            const title = p.title || p.ylabel || items.map((item) => item.name).join(', ');
            out.append(plot(title.length > 70 ? `${title.slice(0, 69)}\u2026` : title,
                found.every((u) => u === found[0]) ? found[0] : '',
                axis, signals, hidden));
        });
    };

    // The results of .meas lines, which ngspice prints as "name = value at= value".
    const showMeasurements = (out, info, texts) => {
        const start = info.search(/^\s*Measurements for/m);
        const found = start < 0 ? [] : info.slice(start).split('\n')
            .map((line) => /^(\w[\w.#]*)\s+=\s+([+-]?[\d.]+(?:e[+-]?\d+)?)(.*)$/i.exec(line.trim())).filter((m) => m);
        if (!found.length) {
            return;
        }
        const table = el('table', 'table table-sm w-auto');
        const caption = el('caption', 'py-1', texts.measurements);
        caption.style.cssText = 'caption-side:top;font-size:0.9rem;font-weight:600;color:inherit';
        table.append(caption);
        found.forEach((m) => {
            const row = el('tr');
            const more = m[3].trim().replace(/[=]\s*/g, ' = ')
                .replace(/[+-]?\d[\d.]*(?:e[+-]?\d+)?/gi, (v) => withUnit(Number(v), ''));
            row.append(el('th', '', m[1]), el('td', '', withUnit(Number(m[2]), '')), el('td', 'text-muted', more));
            table.append(row);
        });
        out.append(table);
    };

    // The Run button. source() gives the netlist, or throws an Error with a text for the student.
    const runner = (out, texts, source) => {
        const hidden = new Set();
        const run = el('button', 'btn btn-primary btn-sm me-2 mr-2', texts.run);
        run.type = 'button';
        out.setAttribute('aria-live', 'polite');
        run.addEventListener('click', async() => {
            run.disabled = true;
            out.replaceChildren(el('p', 'text-muted', texts.running));
            try {
                const {netlist, plots, wrong} = Plots.read(source().trim() + '\n');
                if (wrong.length) {
                    throw new Error(wrong.map((line) => texts.badplot.replace('%', () => line)).join('\n'));
                }
                const answer = await simulate(netlist, [].concat(...plots.map((p) => p.expressions.concat(p.vs || []))));
                out.replaceChildren();
                const messages = answer.messages.filter((m) => !/ngplot\d/.test(m));
                if (messages.length) {
                    out.append(el('pre', 'alert alert-warning', messages.join('\n')));
                }
                if (answer.result && answer.result.numPoints) {
                    showMeasurements(out, answer.info || '', texts);
                    show(out, answer.result, netlist, hidden, texts, plots);
                } else {
                    out.append(el('p', 'alert alert-danger', texts.nodata));
                }
            } catch (reason) {
                const text = reason === 'timeout' ? texts.timeout : reason.message || String(reason);
                const box = el('p', 'alert alert-danger', text);
                box.style.whiteSpace = 'pre-line';
                out.replaceChildren(box);
            }
            run.disabled = false;
        });
        return run;
    };

    const resetButton = (texts, action) => {
        const reset = el('button', 'btn btn-secondary btn-sm', texts.reset);
        reset.type = 'button';
        reset.addEventListener('click', action);
        return reset;
    };

    // Copies a text and says so on the button for a moment.
    const copyButton = (title, texts, source) => {
        const copy = el('button', 'btn btn-secondary btn-sm ms-2 ml-2', title);
        copy.type = 'button';
        copy.addEventListener('click', async() => {
            const done = await Editor.copyText(source(), copy.parentNode);
            copy.textContent = done ? texts.copied : texts.copyfailed;
            setTimeout(() => {
                copy.textContent = title;
            }, 1800);
        });
        return copy;
    };

    // Shows a box on the whole screen. Where the browser does not allow that (iPhone, some frames) it fills the window.
    const fullScreenButton = (box, board, texts) => {
        const button = el('button', 'btn btn-secondary btn-sm', texts.fullscreen);
        button.type = 'button';
        let fills = false;
        const update = () => {
            const on = fills || document.fullscreenElement === box;
            button.textContent = on ? texts.exitfullscreen : texts.fullscreen;
            Object.assign(box.style, {background: on ? '#fff' : '', overflow: on ? 'auto' : '', margin: on ? '0' : ''});
            Object.assign(box.style, fills ? {position: 'fixed', inset: '0', zIndex: 10000} :
                {position: '', inset: '', zIndex: ''});
            document.body.style.overflow = fills ? 'hidden' : '';
            // Leaves room for the parts above and the fields below.
            Object.assign(board.style, {height: on ? 'calc(100vh - 400px)' : '', minHeight: on ? '280px' : ''});
        };
        button.addEventListener('click', async() => {
            if (document.fullscreenElement === box) {
                await document.exitFullscreen();
            } else if (fills) {
                fills = false;
            } else {
                try {
                    await box.requestFullscreen();
                } catch (e) {
                    fills = true;
                }
            }
            update();
        });
        document.addEventListener('fullscreenchange', update);
        return button;
    };

    const build = (pre, texts) => {
        const original = pre.innerText.replace(/\u00a0/g, ' ').trim();
        const box = el('div', 'filter-ngspice border rounded p-2 mb-3');
        const area = el('textarea', 'form-control mb-2');
        area.style.fontFamily = 'monospace';
        area.rows = original.split('\n').length + 1;
        area.spellcheck = false;
        area.setAttribute('aria-label', texts.netlist);
        area.value = original;
        const out = el('div', 'mt-2');
        box.append(area, runner(out, texts, () => area.value), resetButton(texts, () => {
            area.value = original;
            out.replaceChildren();
        }), copyButton(texts.copynetlist, texts, () => area.value), out);
        pre.replaceWith(box);
    };

    // The student's own copy of a drawing, in this browser only.
    const store = (index, original) => {
        let hash = 0;
        for (let i = 0; i < original.length; i++) {
            hash = (hash * 31 + original.charCodeAt(i)) | 0; // eslint-disable-line no-bitwise
        }
        const user = window.M && window.M.cfg && window.M.cfg.userId || 0;
        const key = `filter_ngspice:${user}:${location.pathname}${location.search}:${index}:${hash}`;
        return {
            read: () => {
                try {
                    return localStorage.getItem(key) || '';
                } catch (e) {
                    return '';
                }
            },
            write: (text) => {
                try {
                    if (text === Schematic.serialize(Schematic.parse(original))) {
                        localStorage.removeItem(key);
                    } else {
                        localStorage.setItem(key, text);
                    }
                } catch (e) {
                    // Private windows can refuse storage: the drawing then lasts as long as the page.
                }
            },
        };
    };

    /**
     * Puts a drawing board in place of an element.
     *
     * @param {Element} element The element to replace
     * @param {Object} texts Language strings
     * @param {Object} options {original, saved, onChange, readonly, lock, allowed, norun, fixed, code: the class for the code
     *     for a page, which can be copied only then,
     *     share: copy and paste also between pages}
     */
    const mount = (element, texts, options) => {
        const box = el('div', 'filter-ngspice filter-ngspice-draw border rounded p-2 mb-3');
        const out = el('div', 'mt-2');
        const editor = Editor.create(options.original, options.saved, texts, (text, first) => {
            if (!first && options.onChange) {
                options.onChange(text);
            }
        }, options);
        box.append(editor.root);
        if (!options.norun) {
            box.append(runner(out, texts, () => {
                const {netlist, problems} = Schematic.netlist(editor.circuit(), true);
                const wrong = problems.map(([key, name]) => texts[key].replace('%', name)).concat(editor.commandProblems());
                if (wrong.length) {
                    throw new Error(wrong.join('\n'));
                }
                return netlist;
            }));
        }
        if (!options.readonly) {
            box.append(resetButton(texts, () => {
                editor.reset();
                out.replaceChildren();
            }));
        }
        if (!options.readonly) {
            box.append(copyButton(texts.copynetlist, texts, () => Schematic.netlist(editor.circuit(), true).netlist));
        }
        if (options.code) {
            box.append(copyButton(texts.copypagecode, texts, () =>
                `<pre class="${options.code}">${editor.text().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`));
        }
        const full = fullScreenButton(box, editor.board, texts);
        if (options.readonly) {
            full.classList.add('mt-2');
            box.append(full);
        } else {
            editor.palette.append(full);
        }
        box.append(out);
        element.replaceWith(box);
    };

    let loading = null;
    const loadTexts = () => {
        loading = loading || Str.get_strings(STRINGS.map((key) => ({key, component: 'filter_ngspice'})).concat(
            {key: 'decsep', component: 'langconfig'})).then((values) => {
            decimal = values[STRINGS.length] || '.';
            const texts = {};
            STRINGS.forEach((key, i) => {
                texts[key] = values[i];
            });
            return texts;
        });
        return loading;
    };

    return {
        init: async(url) => {
            workerUrl = url;
            const texts = await loadTexts();
            const board = (pre, key, options) => {
                const original = pre.innerText.replace(/\u00a0/g, ' ').trim();
                const own = store(key, original);
                mount(pre, texts, Object.assign({original, saved: own.read(), onChange: own.write, page: true}, options));
            };
            document.querySelectorAll('pre.ngspice-draw').forEach((pre, i) => board(pre, i,
                {code: pre.dataset.ngspiceCode ? 'ngspice-draw' : '', share: true}));
            // The server marks the boards by what this person can do: see text_filter.php.
            document.querySelectorAll('pre.ngspice-sim').forEach((pre, i) => (pre.dataset.ngspiceEdit ?
                board(pre, `sim${i}`, {code: pre.dataset.ngspiceCode ? 'ngspice-sim' : '', share: true}) :
                board(pre, `values${i}`, {fixed: true})));
            document.querySelectorAll('pre.ngspice-netlist').forEach((pre) => build(pre, texts));
        },
        // For other plugins, such as qtype_ngspice.
        mount: async(element, url, options) => {
            workerUrl = url;
            mount(element, await loadTexts(), options);
        },
    };
});
