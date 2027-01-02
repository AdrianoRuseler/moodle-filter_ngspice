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
define(['core/str', 'filter_ngspice/schematic', 'filter_ngspice/editor', 'filter_ngspice/plots',
    'filter_ngspice/chart', 'filter_ngspice/numbers', 'filter_ngspice/datagrid', 'filter_ngspice/csv',
    'filter_ngspice/log', 'filter_ngspice/special', 'filter_ngspice/highlight', 'filter_ngspice/logic'],
function(Str, Schematic, Editor, Plots, Chart, Numbers, DataGrid, Csv, Log, Special, Highlight, Logic) {
    const withUnit = Numbers.withUnit;
    const spiceNumber = Schematic.spiceNumber;
    const TIMEOUT = 30000;
    const COLOURS = ['#0f6cbf', '#c2410c', '#15803d', '#7e22ce', '#b91c1c', '#0e7490'];
    const STRINGS = [
        'acamplitude', 'amplitude', 'analysis', 'axisfrequency', 'axistime', 'badmodel', 'badname', 'badplot',
        'badvalue', 'block', 'blockaswitch', 'blockcapacitoric', 'blockclimit', 'blockcmeter', 'blockcore',
        'blockcpline', 'blockcpmlin', 'blockd_and', 'blockd_buffer', 'blockd_dff', 'blockd_dlatch', 'blockd_dt',
        'blockd_fdiv', 'blockd_genlut', 'blockd_inverter', 'blockd_jkff', 'blockd_lut', 'blockd_nand', 'blockd_nor',
        'blockd_open_c', 'blockd_open_e', 'blockd_or', 'blockd_osc', 'blockd_pulldown', 'blockd_pullup', 'blockd_pwm',
        'blockd_ram', 'blockd_srff', 'blockd_srlatch', 'blockd_tff', 'blockd_to_real', 'blockd_tristate', 'blockd_xnor',
        'blockd_xor', 'blockdelay', 'blockdivide', 'blockgain', 'blockhyst', 'blockilimit', 'blockinductoric',
        'blockint', 'blocklcouple', 'blocklimit', 'blocklmeter', 'blockmemristor', 'blockmlin', 'blockmsopen',
        'blockmult', 'blockmulti_input_pwl', 'blockoneshot', 'blockota', 'blockpotentiometer', 'blockpswitch',
        'blockpwl', 'blockreal_delay', 'blockreal_gain', 'blockreal_to_v', 'blocks_xfer', 'blocksanalog',
        'blocksdevices', 'blocksdigital', 'blockseegen', 'blocksidiode', 'blocksine', 'blockslew', 'blockslines',
        'blocksquare', 'blocksummer', 'blocktline', 'blocktriangle', 'blockxfer', 'blockzener', 'board', 'chip',
        'commandanalysis', 'commanddot', 'commandforbidden', 'commands', 'commandsungraded', 'copied', 'copy',
        'copyfailed', 'copynetlist', 'copypagecode', 'current', 'cut', 'delete', 'details', 'downloadcircuit', 'downloadcsv',
        'downloadfailed', 'downloadlog', 'downloadsvg', 'downloadvega', 'edit', 'exitfullscreen', 'fewerparts', 'formula',
        'frequency', 'from', 'fromfrequency', 'defaultvalue', 'example', 'modelparameters', 'parameter',
        'opampcustom', 'opampsupply', 'realfast', 'reallogic', 'realpower', 'realrectifier', 'realschottky',
        'realswitching', 'realtransistors', 'realtvs', 'parametersearch', 'parametersenglish', 'parametersfailed', 'fullscreen',
        'gain', 'gainratio', 'gate', 'givenpart', 'gridhint', 'help', 'hidelog', 'hidepoints', 'high',
        'hint', 'hintempty', 'hintplace', 'hintsim', 'hintwire', 'imaginarypart', 'inputnoise', 'inputresistance', 'kindac',
        'kindacsweep', 'kindcustom', 'kinddc', 'kinddcsweep', 'kindop', 'kindpulse', 'kindsine', 'kindtran', 'level',
        'low', 'measurements', 'mirror', 'model', 'modelexample', 'modeltype', 'moreparts', 'moveview', 'netlist',
        'noacsource', 'nodata', 'nodename', 'nodistortion', 'noground', 'noparts', 'nopoles', 'nosweepsource',
        'nothingtopaste', 'offset', 'ontime', 'openpin', 'optionalpins', 'outputnoise', 'outputresistance', 'partam',
        'partb', 'partc', 'partcpl', 'partcsw', 'partd', 'parte', 'partf', 'partg', 'partgnd', 'parth', 'parti',
        'partic', 'partk', 'partl', 'partlabel', 'partled', 'partltra', 'partname', 'partnjf', 'partnmf', 'partnmos',
        'partnmos4', 'partnpn', 'partnvdmos', 'parttimer', 'partopamp', 'partpjf', 'partpmf', 'partpmos', 'partpmos4', 'partpnp',
        'partpvdmos', 'partr', 'parts', 'partsw', 'partt', 'parttxl', 'parturc', 'partv', 'partxs', 'partzener',
        'partpwm', 'paste', 'pasteskipped', 'period', 'pins', 'plotfailed', 'realpart', 'redo', 'reset', 'rotate', 'run',
        'running', 'secondharmonic', 'select', 'selectedcount', 'sensitivity', 'shape', 'showlog', 'showpoints',
        'signal', 'source', 'sparameters', 'spicetext', 'startempty', 'step', 'stoptime', 'supply', 'thirdharmonic',
        'timeout', 'to', 'tofrequency', 'totalnoise', 'transconductance', 'transresistance', 'undo', 'unit', 'value',
        'voltage', 'wire', 'zenervoltage', 'zoom', 'zoomfit', 'zoomin', 'zoomout', 'zoomwhole',
    ];
    // Raise this when vendor/worker.js changes: browsers keep the old file otherwise.
    const WORKER_VERSION = 11;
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

    // Empties the results of the last run.
    const clear = (out) => {
        DataGrid.clear(out);
        Chart.clear(out);
    };

    const vendorFolder = () => workerUrl.replace(/\/[^/]*$/, '');
    const gridFolder = () => `${vendorFolder()}/tabulator`;

    const csvButton = (columns, texts) => {
        const button = el('button', 'btn btn-secondary btn-sm mb-2', texts.downloadcsv);
        button.type = 'button';
        button.addEventListener('click', () => Csv.download(Csv.write(columns, texts.decsep, texts.listsep), 'ngspice-data.csv'));
        return button;
    };

    // A button that shows the numbers behind the plots. The choice is kept in view for the next run.
    const pointsButton = async(out, columns, view, texts) => {
        const button = el('button', 'btn btn-secondary btn-sm me-2 mr-2 mb-2');
        button.type = 'button';
        const place = el('div');
        // A screen reader would read the whole table again after each change of page.
        place.setAttribute('aria-live', 'off');
        const update = async() => {
            button.textContent = view.points ? texts.hidepoints : texts.showpoints;
            button.setAttribute('aria-expanded', String(view.points));
            place.hidden = !view.points;
            if (view.points && !place.firstChild) {
                await DataGrid.draw(gridFolder(), place, columns, texts);
            }
        };
        button.addEventListener('click', () => {
            view.points = !view.points;
            return update();
        });
        out.append(button, csvButton(columns, texts), place);
        await update();
    };

    // A complex value is shown by its size, but one without an imaginary part keeps its sign.
    const single = (v) => (typeof v === 'object' ? v.img && Math.hypot(v.real, v.img) || v.real : v);

    // A small table of results: measurements or the total noise. rows: [{name, value, unit, details}].
    const showSummary = async(out, title, rows, texts) => {
        const columns = [{name: title, values: rows.map((r) => r.name), show: (v) => v},
            {name: texts.value, values: rows.map((r) => r.value), show: (v, row) => withUnit(v, rows[row].unit)}];
        if (rows.some((r) => r.details)) {
            columns.push({name: texts.details, values: rows.map((r) => r.details), show: (v) => v});
        }
        const place = el('div', 'mb-3');
        place.style.maxWidth = columns.length > 2 ? '640px' : '420px';
        out.append(place);
        await DataGrid.draw(gridFolder(), place, columns, texts, true);
    };

    // Results of one point, as a table: an operating point, .tf, .sens or .pz. items: the results of plot commands.
    const showValues = async(out, kind, result, netlist, items, texts) => {
        const extra = items.filter((item) => item.data)
            .map((item) => ({name: item.name, value: single(item.data.values[0]), unit: Plots.unitOf(item.name)}));
        const units = {voltage: 'V', current: 'A'};
        // The program ngspice writes 1e20 for a resistance without end.
        const show = (v, unit) => (v >= 1e19 ? '\u221e' : withUnit(v, unit));
        const place = el('div');
        out.append(place);
        let columns = [];
        if (kind === 'pz') {
            const rows = Special.poles(result.data)
                .concat(extra.map((e) => ({name: e.name, real: e.value, imag: null, hertz: null})));
            if (!rows.length) {
                place.append(el('p', 'alert alert-info', texts.nopoles));
                return;
            }
            place.style.maxWidth = '640px';
            const column = (key, name, unit) => ({name: `${name} (${unit})`, values: rows.map((r) => r[key]),
                show: (v) => (v === null ? '' : withUnit(v, ''))});
            columns = [{name: texts.signal, values: rows.map((r) => r.name), show: (v) => v},
                column('real', texts.realpart, 'rad/s'), column('imag', texts.imaginarypart, 'rad/s'),
                column('hertz', texts.axisfrequency, 'Hz')];
        } else {
            let rows = result.data.map((d) => ({name: d.name, value: single(d.values[0]), unit: units[d.type] || ''}));
            if (kind === 'tf') {
                rows = Special.transfer(netlist, result.data).map((r) => Object.assign(r, {name: r.name || texts[r.key]}));
            } else if (kind === 'sens') {
                rows = Special.sensitivities(netlist, result.data).map((s) => ({name: s.name, value: s.values[0], unit: s.unit}));
            }
            rows = rows.concat(extra);
            place.style.maxWidth = '420px';
            // The rows hold numbers, so that sorting puts 5 mV before 1 V.
            columns = [{name: texts.signal, values: rows.map((r) => r.name), show: (v) => v},
                {name: kind === 'sens' ? texts.sensitivity : texts.value, values: rows.map((r) => r.value),
                    show: (v, row) => show(v, rows[row].unit)},
                {name: texts.unit, values: rows.map((r) => r.unit)}];
        }
        await DataGrid.draw(gridFolder(), place, columns.filter((c) => c.show), texts);
        const download = csvButton(columns, texts);
        download.classList.add('mt-2');
        out.append(download);
    };

    const show = async(out, raw, netlist, view, texts, plots) => {
        const hidden = view.hidden;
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
        const kind = Special.kindOf(netlist);
        if (result.numPoints === 1) {
            // The names of .tf have a # too, such as v1#input_impedance.
            await showValues(out, kind, kind === 'tf' ? raw : result, netlist, [].concat(...wanted.map((p) => p.items)), texts);
            return;
        }
        const ChartJs = await Chart.load();
        const saving = {folder: vendorFolder(), texts};
        const complex = result.dataType === 'complex';
        const first = result.data[0];
        const xs = Array.from(first.values).map((v) => (complex ? v.real : v));
        const x = {name: {time: texts.axistime, frequency: texts.axisfrequency}[first.type] || first.name,
            unit: {time: 's', frequency: 'Hz'}[first.type] || '', log: first.type === 'frequency' && xs[0] > 0};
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
        // The columns of the table with data points: the axis, the second source of a nested sweep, and all that is plotted.
        const columns = [];
        const addColumn = (name, values, unit) => {
            if (!columns.some((c) => c.name === name)) {
                columns.push({name, unit, values: values.map((v) => (isFinite(v) ? v : null)),
                    show: (v) => (v === null ? '\u2013' : Numbers.full(v, unit, 6))});
            }
        };
        addColumn(x.name, xs, x.unit);
        if (starts.length > 1) {
            let turn = -1;
            addColumn(sweep.outer, xs.map((v, i) => {
                turn += starts[turn + 1] === i ? 1 : 0;
                return sweep.start + turn * sweep.step;
            }), sourceUnit(sweep.outer));
        }
        const decibels = (values) => Array.from(values).map((v) => (complex ? 20 * Math.log10(Math.hypot(v.real, v.img)) : v));
        // One plot. Complex results are in dB. The names in the table are the ones that plot commands understand.
        const drawGroup = (title, unit, found) => {
            const signals = found.map((d, n) => {
                const values = decibels(d.values);
                const name = d.full || d.name;
                addColumn(complex ? `${name} (dB)` : name, values, complex ? 'dB' : unit);
                return Object.assign(toSignal(d.name, values, n), {key: name});
            });
            if (signals.length) {
                Chart.draw(ChartJs, out, {title, unit: complex ? 'dB' : unit, x, signals}, hidden, saving);
            }
        };
        const others = result.data.slice(1);
        if (kind === 'noise') {
            await showTotals(out, raw.totals, others, texts);
            ['onoise_spectrum', 'inoise_spectrum'].forEach((name) => {
                const found = others.filter((d) => d.name === name);
                drawGroup(name[0] === 'o' ? texts.outputnoise : texts.inputnoise,
                    found[0] ? Special.PER_HERTZ[found[0].type] : '', found);
            });
        } else if (kind === 'disto' && raw.harmonics) {
            raw.harmonics.forEach((h) => drawGroup(texts[h.title] || h.title, '', h.signals));
            if (raw.harmonics.every((h) => !h.signals.length)) {
                out.append(el('p', 'alert alert-info', texts.nodistortion));
            }
        } else if (kind === 'sens') {
            drawGroup(texts.sensitivity, '', Special.sensitivities(netlist, others).filter((s) => s.main && s.effect));
        } else {
            drawGroup(texts.sparameters, '', others.filter((d) => d.type === 's-param'));
            ['voltage', 'current'].forEach((type) => drawGroup(texts[type], units[type], others.filter((d) => d.type === type)));
        }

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
            (p.across ? [p.across] : []).concat(items)
                .forEach((item) => addColumn(item.name, numbers(item), Plots.unitOf(item.name)));
            const axis = Object.assign({}, x, across ? {name: p.vs, unit: Plots.unitOf(p.vs), log: false} : {});
            axis.name = p.xlabel || axis.name;
            const limit = (values) => {
                const [a, b] = (values || []).map(Schematic.spiceNumber);
                return a < b ? [a, b] : null;
            };
            const [horizontal, vertical] = [limit(p.xlimit), limit(p.ylimit)];
            axis.limit = horizontal && axis.log ? horizontal.map((v) => Math.max(v, xs[0])) : horizontal;
            axis.ylimit = vertical;
            const title = p.title || p.ylabel || items.map((item) => item.name).join(', ');
            Chart.draw(ChartJs, out, {
                title: title.length > 70 ? `${title.slice(0, 69)}\u2026` : title,
                unit: found.every((u) => u === found[0]) ? found[0] : '',
                x: axis,
                across: Boolean(across),
                signals,
            }, hidden, saving);
        });
        await pointsButton(out, columns, view, texts);
    };

    // The results of .meas lines, which ngspice prints as "name = value at= value".
    const showMeasurements = async(out, info, texts) => {
        const start = info.search(/^\s*Measurements for/m);
        const found = start < 0 ? [] : info.slice(start).split('\n')
            .map((line) => /^(\w[\w.#]*)\s+=\s+([+-]?[\d.]+(?:e[+-]?\d+)?)(.*)$/i.exec(line.trim())).filter((m) => m);
        if (!found.length) {
            return;
        }
        const rows = found.map((m) => ({
            name: m[1],
            value: Number(m[2]),
            unit: '',
            details: m[3].trim().replace(/[=]\s*/g, ' = ').replace(/[+-]?\d[\d.]*(?:e[+-]?\d+)?/gi, (v) => withUnit(Number(v), '')),
        }));
        await showSummary(out, texts.measurements, rows, texts);
    };

    // The noise over the whole range of frequencies.
    const showTotals = async(out, totals, data, texts) => {
        const input = data.some((d) => d.type === 'current-density') ? 'A' : 'V';
        const rows = (totals || []).map((value, i) => (
            {name: i ? texts.inputnoise : texts.outputnoise, value, unit: i ? input : 'V', details: ''}));
        if (rows.length) {
            await showSummary(out, texts.totalnoise, rows, texts);
        }
    };

    // Runs a netlist. Some analyses have results that ngspice gives only when they are asked for by name.
    const simulateAll = async(netlist, wanted) => {
        const values = (answer, i) => (answer.result.data.find((d) => new RegExp(`ngplot${i}\\b`).test(d.name)) || {}).values;
        const totals = Special.totals(netlist);
        let answer = await simulate(netlist, wanted.concat(totals));
        if (!answer.result || !answer.result.numPoints) {
            return answer;
        }
        const found = totals.map((name, i) => values(answer, wanted.length + i)).filter((v) => v).map((v) => v[0]);
        if (Special.kindOf(netlist) === 'disto') {
            const harmonics = Special.harmonics(netlist, answer.result.data);
            const signals = [].concat(...harmonics.map((h) => h.signals));
            const second = await simulate(netlist, wanted.concat(signals.map((s) => s.expression)));
            if (second.result && second.result.numPoints) {
                answer = second;
                signals.forEach((s, i) => Object.assign(s, {full: s.expression, values: values(answer, wanted.length + i)}));
                harmonics.forEach((h) => {
                    // The nodes of a supply have no distortion.
                    h.signals = h.signals.filter((s) => s.values && s.values.some((v) => single(v)));
                });
                answer.result.harmonics = harmonics;
            }
        }
        answer.result.totals = found;
        return answer;
    };

    // The Run button. source() gives the netlist, or throws an Error with a text for the student.
    const runner = (out, texts, source) => {
        // What the person chose to see, kept between runs.
        const view = {hidden: new Set(), points: false, log: false};
        const run = el('button', 'btn btn-primary btn-sm me-2 mr-2', texts.run);
        run.type = 'button';
        out.setAttribute('aria-live', 'polite');
        run.addEventListener('click', async() => {
            run.disabled = true;
            clear(out);
            out.append(el('p', 'text-muted', texts.running));
            try {
                const {netlist, plots, wrong} = Plots.read(Logic.complete(source().trim() + '\n'));
                if (wrong.length) {
                    throw new Error(wrong.map((line) => texts.badplot.replace('%', () => line)).join('\n'));
                }
                const answer = await simulateAll(netlist, [].concat(...plots.map((p) => p.expressions.concat(p.vs || []))));
                clear(out);
                const messages = answer.messages.filter((m) => !/ngplot\d/.test(m));
                if (messages.length) {
                    out.append(el('pre', 'alert alert-warning', messages.join('\n')));
                }
                if (answer.result && answer.result.numPoints) {
                    await showMeasurements(out, answer.info || '', texts);
                    await show(out, answer.result, netlist, view, texts, plots);
                } else {
                    out.append(el('p', 'alert alert-danger', texts.nodata));
                }
                if (answer.info) {
                    Log.draw(out, Log.tidy(answer.info, answer.version), view, texts);
                }
            } catch (reason) {
                const text = reason === 'timeout' ? texts.timeout : reason.message || String(reason);
                const box = el('p', 'alert alert-danger', text);
                box.style.whiteSpace = 'pre-line';
                clear(out);
                out.append(box);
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
        const area = el('textarea', 'form-control');
        area.rows = original.split('\n').length + 1;
        area.spellcheck = false;
        area.setAttribute('aria-label', texts.netlist);
        area.value = original;
        const code = Highlight.attach(area);
        const out = el('div', 'mt-2');
        box.append(code.root, runner(out, texts, () => area.value), resetButton(texts, () => {
            area.value = original;
            code.update();
            clear(out);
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
        }, Object.assign({folder: vendorFolder()}, options));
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
                clear(out);
            }));
        }
        if (!options.readonly) {
            box.append(copyButton(texts.copynetlist, texts, () => Schematic.netlist(editor.circuit(), true).netlist));
        }
        if (options.code) {
            box.append(copyButton(texts.copypagecode, texts, () =>
                `<pre class="${options.code}">${editor.text().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`));
        }
        editor.pictureButton.classList.add(...(options.readonly ? ['mt-2'] : ['ms-2', 'ml-2']));
        box.append(editor.pictureButton);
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
            {key: 'decsep', component: 'langconfig'}, {key: 'listsep', component: 'langconfig'})).then((values) => {
            Numbers.setDecimal(values[STRINGS.length]);
            const texts = {decsep: values[STRINGS.length], listsep: values[STRINGS.length + 1]};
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
