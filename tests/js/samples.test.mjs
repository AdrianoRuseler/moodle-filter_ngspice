// Runs every circuit of the folder samples. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const P = load('plots');
const H = load('highlight');
const L = load('logic');
const folder = new URL('../../samples/', import.meta.url);
const files = readdirSync(folder, {recursive: true}).map(String).filter((name) => name.endsWith('.md')).sort();
const text = (html) => html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const read = (file) => readFileSync(new URL(file, folder), 'utf8');
const blocksOf = (source) => [...source.matchAll(/```html\n<pre class="ngspice-(\w+)">([\s\S]*?)<\/pre>\n```/g)];

test('the translation has the same circuits', () => {
    const english = files.filter((file) => !file.startsWith('pt_br'));
    assert.deepEqual(files.filter((file) => file.startsWith('pt_br')), english.map((file) => `pt_br/${file}`));
    // Only the first line of a netlist and the texts of plots are in another language.
    const plain = (file) => blocksOf(read(file)).map(([, kind, code]) =>
        (kind === 'netlist' ? code.slice(code.indexOf('\n')) : code).replace(/"[^"]*"/g, '""'));
    english.forEach((file) => assert.deepEqual(plain(`pt_br/${file}`), plain(file), file));
});

files.forEach((file) => {
    const source = read(file);
    const blocks = blocksOf(source);
    test(`${file} has only complete blocks`, () => {
        assert.equal(blocks.length, (source.match(/^```html$/gm) || []).length);
    });
    blocks.forEach(([, kind, code], number) => {
        test(`${file}, circuit ${number + 1}`, {timeout: 20000}, async() => {
            let circuit = text(code);
            if (kind === 'draw') {
                const drawing = S.netlist(S.parse(circuit), true);
                assert.deepEqual(drawing.problems, []);
                circuit = drawing.netlist;
            }
            assert.equal(H.tokens(circuit).map((t) => t[1]).join(''), circuit);
            const {netlist, plots, wrong} = P.read(L.complete(circuit));
            assert.deepEqual(wrong, []);
            const expressions = [].concat(...plots.map((p) => p.expressions.concat(p.vs || [])));
            const {result, errors, info} = await simulate(netlist, expressions);
            // Notes, such as a missing DC value, are not mistakes.
            assert.deepEqual(errors.filter((line) => line.trim() && !/^Note: /.test(line)), []);
            assert.ok(result.numPoints > 0);
            expressions.forEach((e, i) => assert.ok(result.data.some((d) => new RegExp(`ngplot${i}\\b`).test(d.name)), e));
            const measured = netlist.match(/^\.meas\w*\s+\w+\s+\w+/gim) || [];
            measured.forEach((line) => assert.match(info, new RegExp(`^${line.split(/\s+/)[2]}\\s+=\\s+[-+\\d]`, 'im')));
            if (process.env.SHOW) {
                console.log(`\n## ${file} ${number + 1}`, result.numPoints, info.split('\n').filter((l) => / = /.test(l) && !/TEMP/.test(l)).join('\n'));
                const v = (q) => (typeof q === 'object' ? `${q.real.toPrecision(5)},${q.img.toPrecision(5)}` : q.toPrecision(5));
                console.log(result.data.slice(0, 26).map((d) => `${d.name} ${v(d.values[0])} .. ${v(d.values.at(-1))}`).join('; '));
            }
        });
    });
});
