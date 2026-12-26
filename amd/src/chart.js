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
 * Draws the results of a simulation with the Chart.js of Moodle.
 *
 * @module     filter_ngspice/chart
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define(['filter_ngspice/numbers', 'filter_ngspice/csv', 'filter_ngspice/vega'], function(Numbers, Csv, Vega) {
    const {prefix, round, withUnit, full} = Numbers;
    const HEIGHT = 290;
    const GRID = '#e2e5e9';
    const INK = '#444';

    // The charts in each place, so that a new run can end them.
    const drawn = new WeakMap();

    // Chart.js is large, so it is loaded for the first plot and not with the page.
    let loading = null;
    const load = () => {
        loading = loading || new Promise((resolve, reject) => {
            require(['core/chartjs'], resolve, reject);
        }).catch((error) => {
            loading = null;
            throw error;
        });
        return loading;
    };

    // Empties a place and ends its charts.
    const clear = (out) => {
        (drawn.get(out) || []).forEach((chart) => chart.destroy());
        drawn.delete(out);
        out.replaceChildren();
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

    // Values without a unit get a factor only when they are very small or large. dB and degrees never get a prefix.
    const scaleOf = (size, unit) => {
        if (unit === 'dB' || unit === '\u00b0') {
            return [1, ''];
        }
        return unit || size < 1e-2 || size >= 1e5 ? prefix(size) : [1, ''];
    };

    // Without a unit a prefix alone would be a riddle: 0.001 is shown as a factor.
    const named = (name, p, unit) => {
        if (unit) {
            return `${name} (${p[1]}${unit})`;
        }
        return p[0] === 1 ? name : `${name} (\u00d7${p[0].toExponential(0)})`;
    };

    // A white ground, also for a saved picture, and the name of each curve of a family at its end.
    const extras = {
        id: 'filterNgspice',
        beforeDraw: (chart) => {
            chart.ctx.save();
            chart.ctx.fillStyle = '#fff';
            chart.ctx.fillRect(0, 0, chart.width, chart.height);
            chart.ctx.restore();
        },
        afterDatasetsDraw: (chart) => {
            const {ctx, chartArea} = chart;
            const used = [];
            ctx.save();
            ctx.font = '12px sans-serif';
            ctx.textBaseline = 'middle';
            chart.data.datasets.forEach((set, i) => {
                const y = set.ending ? chart.scales.y.getPixelForValue(set.data[set.data.length - 1].y) : NaN;
                if (chart.isDatasetVisible(i) && y >= chartArea.top - 1 && y <= chartArea.bottom + 1 &&
                        !used.some((other) => Math.abs(other - y) < 12)) {
                    used.push(y);
                    ctx.fillStyle = set.borderColor;
                    ctx.fillText(set.ending, chartArea.right + 6, y);
                }
            });
            ctx.restore();
        },
    };

    // A sweep to 5 V can end at 4.9999999999, which would lose the last number of the axis.
    const tidy = (v) => Number(v.toPrecision(9));

    const inside = (v, limit) => !limit || v >= limit[0] && v <= limit[1];

    // The scales and names for the curves that can be seen.
    const settings = (title, unit, x, curves) => {
        const flat = (key) => [].concat(...curves.map((c) => Array.from(c[key])));
        const [x0, x1] = (x.limit || range(flat('xs'))).map(tidy);
        const seen = [].concat(...curves.map((c) => Array.from(c.values).filter((v, i) => inside(c.xs[i], x.limit))));
        const [y0, y1] = x.ylimit || range(seen);
        const pad = x.ylimit ? 0 : (y1 - y0) * 0.05;
        const yp = scaleOf(Math.max(Math.abs(y0), Math.abs(y1)), unit);
        const xp = x.log ? [1, ''] : scaleOf(Math.max(Math.abs(x0), Math.abs(x1)), x.unit);
        // On a logarithmic axis only 1, 10, 100... are named, or 1, 2, 5 when there are few of these.
        const names = Math.log10(x1 / x0) >= 2 ? [1] : [1, 2, 5];
        const logName = (v) => {
            const digit = v / Math.pow(10, Math.floor(Math.log10(v) + 1e-9));
            return names.some((n) => Math.abs(digit - n) < 1e-6) ? withUnit(v, '') : '';
        };
        return {
            heading: named(title, yp, unit),
            x: {min: x0, max: x1, factor: xp[0], log: x.log, name: named(x.name, xp, x.unit),
                tick: x.log ? logName : (v) => round(v / xp[0])},
            y: {min: y0 - pad, max: y1 + pad, factor: yp[0], tick: (v) => round(v / yp[0])},
        };
    };

    const axis = (type, {min, max, name, tick}) => ({
        type,
        min,
        max,
        title: {display: Boolean(name), text: name || '', color: INK},
        ticks: {color: INK, includeBounds: false, maxRotation: 0, autoSkip: type !== 'logarithmic', callback: tick},
        grid: {color: (c) => (type === 'linear' && c.tick && Math.abs(c.tick.value) < (max - min) * 1e-9 ? '#8a9099' : GRID)},
    });

    const toDataset = (signal, curve) => ({
        label: curve.label ? `${signal.name}, ${curve.label}` : signal.name,
        ending: curve.label,
        signal: signal.key || signal.name,
        data: Array.from(curve.values).map((y, i) => ({x: curve.xs[i], y: isFinite(y) ? y : null})),
        borderColor: signal.colour,
        backgroundColor: signal.colour,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0,
        showLine: true,
    });

    // The buttons that save a plot. read() gives what Vega.spec needs: only the signals that can be seen.
    const saveButtons = (title, read, {folder, texts}) => {
        const place = document.createElement('div');
        place.className = 'mt-1';
        place.setAttribute('role', 'group');
        place.setAttribute('aria-label', title);
        const problem = document.createElement('p');
        problem.className = 'alert alert-danger mt-1 mb-0';
        problem.hidden = true;
        const add = (text, save) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-secondary btn-sm me-2 mr-2';
            button.textContent = text;
            button.addEventListener('click', async() => {
                button.disabled = true;
                problem.hidden = true;
                try {
                    await save(Vega.spec(read(), texts.decsep), Vega.fileName(title));
                } catch (error) {
                    problem.textContent = texts.downloadfailed;
                    problem.hidden = false;
                    window.console.error(error);
                }
                button.disabled = false;
            });
            place.append(button);
            return button;
        };
        const buttons = [
            add(texts.downloadsvg, async(spec, name) =>
                Csv.download(await Vega.svg(await Vega.load(folder), spec), `${name}.svg`, 'image/svg+xml')),
            add(texts.downloadvega, (spec, name) => Csv.download(Vega.write(spec), `${name}.vl.json`, 'application/json')),
        ];
        place.append(problem);
        return {place, enable: (on) => buttons.forEach((b) => {
            b.disabled = !on;
        })};
    };

    /**
     * Adds a plot with a check box for each signal.
     *
     * @param {Function} ChartJs What load() gave
     * @param {Element} out The place for the plot
     * @param {Object} plot What to draw
     * @param {String} plot.title The name of the plot
     * @param {String} plot.unit The unit of the values
     * @param {Object} plot.x The axis: {name, unit, log, limit, ylimit}
     * @param {Boolean} plot.across True when the axis is a signal and not the sweep
     * @param {Array} plot.signals [{name, key, colour, curves: [{xs, values, label}]}]
     * @param {Set} hidden The signals that are not shown. It is kept for the next run
     * @param {Object} saving What the buttons need: {folder, texts}, where folder is the address of vendor
     */
    const draw = (ChartJs, out, {title, unit, x, across, signals}, hidden, saving) => {
        const keyOf = (signal) => signal.key || signal.name;
        const place = document.createElement('div');
        place.style.cssText = `position:relative;height:${HEIGHT}px;max-width:760px;background:#fff`;
        const canvas = document.createElement('canvas');
        canvas.setAttribute('role', 'img');
        place.append(canvas);
        const legend = document.createElement('div');
        legend.className = 'small';
        const figure = document.createElement('div');
        figure.className = 'mb-3';
        figure.append(place, legend);
        out.append(figure);

        const shown = () => signals.filter((s) => !hidden.has(keyOf(s)));
        const seen = () => {
            const visible = shown();
            return settings(title, unit, x, [].concat(...visible.map((s) => s.curves)));
        };
        const datasets = [].concat(...signals.map((s) => s.curves.map((c) => toDataset(s, c))));
        const options = () => {
            const now = seen();
            canvas.setAttribute('aria-label', now.heading);
            return {
                animation: false,
                responsive: true,
                maintainAspectRatio: false,
                layout: {padding: {right: datasets.some((d) => d.ending) ? 84 : 12}},
                interaction: {mode: across ? 'nearest' : 'index', axis: across ? 'xy' : 'x', intersect: false},
                scales: {x: axis(x.log ? 'logarithmic' : 'linear', now.x), y: axis('linear', now.y)},
                plugins: {
                    legend: {display: false},
                    title: {display: true, text: now.heading, align: 'start', color: '#222', font: {weight: 'normal', size: 13},
                        padding: {top: 6, bottom: 6}},
                    tooltip: {
                        callbacks: {
                            title: (items) => (items.length ? `${x.name}: ${full(items[0].parsed.x, x.unit)}` : ''),
                            label: (item) => ` ${item.dataset.label}: ${full(item.parsed.y, unit)}`,
                        },
                    },
                },
            };
        };
        datasets.forEach((d) => {
            d.hidden = hidden.has(d.signal);
        });
        // The type scatter accepts curves that go back, such as a loop in an X-Y plot.
        const chart = new ChartJs(canvas, {type: 'scatter', data: {datasets}, options: options(), plugins: [extras]});
        drawn.set(out, (drawn.get(out) || []).concat(chart));

        signals.forEach((s) => {
            const label = document.createElement('label');
            label.className = 'me-3 mr-3 mb-0';
            label.style.color = s.colour;
            const box = document.createElement('input');
            box.className = 'me-1 mr-1';
            box.type = 'checkbox';
            box.checked = !hidden.has(keyOf(s));
            box.style.accentColor = s.colour;
            box.addEventListener('change', () => {
                if (box.checked) {
                    hidden.delete(keyOf(s));
                } else {
                    hidden.add(keyOf(s));
                }
                chart.data.datasets.forEach((d, i) => chart.setDatasetVisibility(i, !hidden.has(d.signal)));
                chart.options = options();
                chart.update();
                save.enable(shown().length);
            });
            label.append(box, s.name);
            legend.append(label);
        });
        const save = saveButtons(title, () => Object.assign(seen(), {across, signals: shown()}), saving);
        save.enable(shown().length);
        figure.append(save.place);
    };

    return {load, clear, draw};
});
