// Tests of the plots as Vega-Lite files and SVG pictures, with the libraries in vendor.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load} from './load.mjs';

const V = load('vega');

// Loads the two libraries as RequireJS does.
const libraries = {};
['vega', 'vega-lite'].forEach((name) => {
    const define = (needs, make) => {
        libraries[name] = {};
        make(...needs.map((need) => (need === 'exports' ? libraries[name] : libraries[need])));
    };
    define.amd = true;
    const source = readFileSync(new URL(`../../vendor/${name}/${name}.min.js`, import.meta.url), 'utf8');
    new Function('define', 'exports', 'module', source)(define);
});
const svg = (spec) => V.svg({vega: libraries.vega, lite: libraries['vega-lite']}, spec);

const line = (n, f, label = '') => ({xs: Array.from({length: n}, (_, i) => i / (n - 1) * 5e-3),
    values: Array.from({length: n}, (_, i) => f(i / (n - 1))), label});
const plot = (more) => Object.assign({heading: 'Current (mA)', x: {min: 0, max: 5e-3, name: 'Time (ms)', factor: 1e-3},
    y: {min: 0, max: 2e-3, factor: 1e-3}, signals: [{name: 'i(v1)', colour: '#0f6cbf', curves: [line(11, (t) => t * 2e-3)]}]}, more);
// The texts in a picture, in their order.
const texts = (picture) => Array.from(picture.matchAll(/<text[^>]*>([^<]*)<\/text>/g), (m) => m[1]);

test('a plot is a Vega-Lite file with values in units without prefix', () => {
    const file = V.write(V.spec(plot(), '.'));
    const spec = JSON.parse(file);
    assert.match(spec.$schema, /vega-lite\/v6\.json$/);
    assert.equal(spec.data.values.length, 11);
    assert.deepEqual(spec.data.values.at(-1), {x: 5e-3, value: 2e-3, signal: 'i(v1)'});
    assert.ok(file.includes('\n      {"x":0,"value":0,"signal":"i(v1)"},\n'));
});

test('the picture has the names and numbers of the plot', async() => {
    const picture = await svg(V.spec(plot(), '.'));
    assert.match(picture, /^<svg/);
    const found = texts(picture);
    ['Current (mA)', 'Time (ms)', 'i(v1)', '0.5', '1.5', '5'].forEach((t) => assert.ok(found.includes(t), `${t}: ${found}`));
    assert.ok(texts(await svg(V.spec(plot(), ','))).includes('1,5'));
});

test('a logarithmic axis has 1k and 10k', async() => {
    const curve = {xs: [10, 100, 1e3, 1e4, 1e5], values: [0, 0, -3, -20, null], label: ''};
    const found = texts(await svg(V.spec(plot({heading: 'Voltage (dB)', x: {min: 10, max: 1e5, name: 'Frequency (Hz)', factor: 1, log: true},
        y: {min: -40, max: 2, factor: 1}, signals: [{name: 'v(out)', colour: '#000', curves: [curve]}]}), '.')));
    ['10', '100', '1k', '10k', '100k', '\u221220'].forEach((t) => assert.ok(found.includes(t), `${t}: ${found}`));
    ['20', '70', '2k'].forEach((t) => assert.ok(!found.includes(t), `${t}: ${found}`));
});

test('each curve of a family has its name, but not on top of another', async() => {
    const curves = [line(5, (t) => t * 2e-3, 'VGS=3 V'), line(5, (t) => t * 1e-3, 'VGS=2 V'), line(5, () => 1e-9, 'VGS=1 V'),
        line(5, () => 0, 'VGS=0 V')];
    const spec = V.spec(plot({signals: [{name: 'i(v1)', colour: '#0f6cbf', curves}]}), '.');
    const picture = await svg(spec);
    assert.deepEqual(texts(picture).filter((t) => t.startsWith('VGS')), ['VGS=3 V', 'VGS=2 V', 'VGS=1 V']);
    assert.equal((picture.match(/aria-roledescription="line mark"/g) || []).length, 4);
});

test('a curve across another signal keeps the order of its points', async() => {
    const curve = {xs: [0, 4, 2], values: [0, 1, 2], label: ''};
    const picture = await svg(V.spec(plot({across: true, x: {min: 0, max: 4, name: 'v(in) (V)', factor: 1}, y: {min: 0, max: 2, factor: 1},
        signals: [{name: 'v(out)', colour: '#0f6cbf', curves: [curve]}]}), '.'));
    assert.ok(picture.includes('d="M0,260L640,130L320,0"'), picture.match(/ d="M[^"]*"/g).join());
});

test('names from a netlist are only texts', async() => {
    const name = '<script>alert(1)</script>"\'${x}';
    const picture = await svg(V.spec(plot({heading: name, signals: [{name, colour: '#000', curves: [line(3, (t) => t)]}]}), '.'));
    assert.ok(!picture.includes('<script'));
    assert.equal(V.fileName('Tens\u00e3o v(out)/2'), 'ngspice-tensao-v-out-2');
    assert.equal(V.fileName('\u03a9'), 'ngspice-plot');
});
