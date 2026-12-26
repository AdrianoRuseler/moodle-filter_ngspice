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
 * Writes a plot as a Vega-Lite specification, and draws that as an SVG picture.
 *
 * @module     filter_ngspice/vega
 * @copyright  2026 Adriano Ruseler
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    // The versions of vendor/vega and vendor/vega-lite. Browsers keep the old files if they do not change.
    const VERSION = '6.4.5-6.5.0';
    const [WIDTH, HEIGHT] = [640, 260];
    const INK = '#444';

    // The libraries are large, so they are loaded for the first picture. They know each other as "vega", a name that belongs to
    // this plugin only in a context of its own.
    let loading = null;
    const load = (folder) => {
        loading = loading || new Promise((resolve, reject) => {
            const own = require.config({
                context: 'filter_ngspice_vega',
                baseUrl: folder,
                paths: {vega: 'vega/vega.min', 'vega-lite': 'vega-lite/vega-lite.min'},
                urlArgs: `v=${VERSION}`,
                waitSeconds: 60,
            });
            own(['vega', 'vega-lite'], (vega, lite) => resolve({vega, lite}), reject);
        }).catch((error) => {
            loading = null;
            throw error;
        });
        return loading;
    };

    // On a logarithmic axis only 10, 100, 1k... are named, or 1, 2, 5 when there are few of these, as in the plot on the page.
    const digits = ({min, max}) => (Math.log10(max / min) >= 2 ? '[1]' : '[1, 2, 5]');
    const digit = 'round(datum.value / pow(10, floor(log(datum.value) / LN10 + 1e-9)))';
    const axis = ({name, factor, log, min, max}, tickCount) => {
        const title = {title: name || null};
        if (log) {
            const labelExpr = `indexof(${digits({min, max})}, ${digit}) < 0 ? '' : format(datum.value, '~s')`;
            return Object.assign(title, {labelExpr, labelOverlap: false});
        }
        return Object.assign(title, {labelExpr: `format(datum.value / ${factor}, '.4~r')`, tickCount});
    };

    /**
     * The specification of a plot. The data have the units V, A, s...; only the texts of the axes have a prefix.
     *
     * @param {Object} plot What to draw
     * @param {String} plot.heading The name of the plot with its unit
     * @param {Object} plot.x The axis: {min, max, name, factor, log}
     * @param {Object} plot.y The same for the values
     * @param {Boolean} plot.across True when the axis is a signal and not the sweep
     * @param {Array} plot.signals [{name, colour, curves: [{xs, values, label}]}]
     * @param {String} decimal The decimal separator of the person's language
     * @returns {Object}
     */
    const spec = ({heading, x, y, across, signals}, decimal) => {
        const values = [];
        const ends = [];
        signals.forEach((signal) => signal.curves.forEach((curve) => {
            const family = curve.label ? {curve: curve.label} : {};
            Array.from(curve.values).forEach((v, i) => values.push(Object.assign(
                // The order of the points matters only where a curve can go back.
                across ? {point: i} : {}, {x: curve.xs[i], value: isFinite(v) ? v : null, signal: signal.name}, family)));
            const last = values[values.length - 1];
            const height = last && (last.value - y.min) / (y.max - y.min) * HEIGHT;
            // The name of each curve of a family stands at its end, where there is room.
            if (curve.label && last.value !== null && height >= 0 && height <= HEIGHT &&
                    !ends.some((other) => Math.abs(other.height - height) < 12)) {
                ends.push({height, value: last.value, signal: signal.name, curve: curve.label});
            }
        }));
        const colour = {field: 'signal', type: 'nominal', title: null, scale: {
            domain: signals.map((s) => s.name), range: signals.map((s) => s.colour)}};
        const vertical = {field: 'value', type: 'quantitative', scale: {domain: [y.min, y.max], nice: false, zero: false},
            axis: axis(y, 6)};
        const horizontal = {field: 'x', type: 'quantitative', scale: Object.assign({domain: [x.min, x.max], nice: false},
            x.log ? {type: 'log'} : {zero: false}), axis: axis(x, 10)};
        const legend = {orient: 'bottom', symbolType: 'stroke', labelLimit: 0};
        const line = {mark: {type: 'line', clip: true, strokeWidth: 2}, encoding: Object.assign(
            {x: horizontal, y: vertical, color: Object.assign({legend}, colour)},
            ends.length ? {detail: {field: 'curve', type: 'nominal'}} : {},
            across ? {order: {field: 'point', type: 'quantitative'}} : {})};
        const names = {
            data: {values: ends.map((end) => ({value: end.value, signal: end.signal, curve: end.curve}))},
            mark: {type: 'text', align: 'left', baseline: 'middle', dx: 6, fontSize: 12},
            encoding: {x: {value: 'width'}, y: vertical, text: {field: 'curve', type: 'nominal'}, color: colour},
        };
        return Object.assign({
            $schema: 'https://vega.github.io/schema/vega-lite/v6.json',
            title: {text: heading, anchor: 'start', fontWeight: 'normal', fontSize: 13},
            width: WIDTH,
            height: HEIGHT,
            background: 'white',
            data: {values},
        }, ends.length ? {layer: [line, names]} : line, {
            config: Object.assign({
                font: 'sans-serif',
                axis: {gridColor: '#e2e5e9', labelColor: INK, titleColor: INK, titleFontWeight: 'normal', labelFontSize: 12,
                    titleFontSize: 12},
                legend: {labelFontSize: 12},
                view: {stroke: '#e2e5e9'},
            }, decimal === ',' ? {locale: {number: {decimal: ',', thousands: '.', grouping: [3], currency: ['', '']}}} : {}),
        });
    };

    // The text of a file, with one line for each point.
    const write = (content) => {
        const {values} = content.data;
        const text = JSON.stringify(Object.assign({}, content, {data: {values: []}}), null, 2);
        const lines = values.map((v) => `      ${JSON.stringify(v)}`).join(',\n');
        return text.replace('"values": []', () => `"values": [\n${lines}\n    ]`) + '\n';
    };

    // The picture. libraries is what load() gave.
    const svg = async({vega, lite}, content) => {
        const quiet = {warn: () => quiet, info: () => quiet, debug: () => quiet, error: () => quiet, level: () => quiet};
        const view = new vega.View(vega.parse(lite.compile(content, {logger: quiet}).spec), {renderer: 'none'});
        try {
            return await view.toSVG();
        } finally {
            view.finalize();
        }
    };

    // A name for the file from the name of the plot, in letters that every system takes.
    const fileName = (title) => {
        const word = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, '');
        return `ngspice-${word || 'plot'}`;
    };

    return {load, spec, write, svg, fileName};
});
