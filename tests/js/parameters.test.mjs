// Tests of the tables of model parameters: ngspice has to know every name in them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load, simulate} from './load.mjs';

const D = load('devices');
const S = load('schematic');
const P = load('parameters');
const read = (file) => JSON.parse(readFileSync(new URL(`../../vendor/ngspice/parameters/${file}.json`, import.meta.url), 'utf8'));
const table = (part, language = 'en') => {
    const found = P.find(part);
    return P.rows(found, read(found.file), language);
};
const names = (rows) => rows.flatMap((r) => r.name.replace(/[(),]/g, ' ').split(/\s+/).filter((n) => n));
const unknown = (errors) => errors.filter((e) => /unrecognized|unknown param|can't find|no such param/i.test(e));

test('ngspice knows all parameters of the transistors and diodes', async() => {
    const kinds = ['NMOS4', 'NPN', 'NJF', 'NMF'].flatMap((type) => D.levels(type).map((l) => [type, l.text]))
        .concat([['D', 'IS=1e-14'], ['NVDMOS', 'VTO=3']]);
    for (const [type, text] of kinds) {
        const part = {type, name: 'X', value: ['NPN', 'D'].includes(type) ? `100 | ${text}` : text};
        const list = names(table(part)).filter((n) => !['W', 'L'].includes(n) || ['NPN', 'D'].includes(type));
        const model = S.readModel(text);
        const pins = {NMOS4: model.LEVEL === '60' ? 'M1 a a 0 0 0 0' : 'M1 a a 0 0', NPN: 'Q1 a a 0', NJF: 'J1 a a 0', NMF: 'Z1 a a 0', D: 'D1 a 0', NVDMOS: 'M1 a a 0'}[type];
        const kind = {NMOS4: 'NMOS', NVDMOS: 'VDMOS'}[type] || type;
        const head = ['LEVEL', 'VERSION'].filter((k) => model[k]).map((k) => `${k}=${model[k]} `).join('');
        // Only the reading of the line matters. The model is not used, so that no strange value is simulated.
        const {errors} = await simulate(`t\nV1 a 0 0\nR1 a 0 1\n${pins} m\n.model m ${kind}(${head}` +
            `${list.filter((n) => n !== 'LEVEL').map((n) => `${n}=1`).join(' ')} NOTHING=1)\n.op\n.end`).catch((e) => ({errors: [e.message]}));
        // NOTHING shows that ngspice did read the line.
        const wrong = new Set(unknown(errors).join('\n').match(/\(\w+\)(?= - ignored)/g));
        assert.deepEqual([...wrong], ['(nothing)'], `${type} ${text}: ${errors.slice(0, 3)}`);
    }
});

test('ngspice knows all parameters of the blocks', async() => {
    for (const block of Object.keys(D.BLOCKS)) {
        const rows = table({type: 'XS', value: block});
        const has = names(rows);
        Object.keys(D.BLOCKS[block].values).forEach((k) => assert.ok(has.includes(k.toLowerCase()), `${block} ${k}`));
    }
});

test('the board takes the parameters of a resistor, capacitor and inductor', async() => {
    const line = (type, value) => {
        const {netlist, problems} = S.netlist(S.parse(`part ${type} ${type}1 20 10 0 ${value}
part V V1 12 12 0 1
part GND - 12 14 0
wire 12 10 18 10 h
wire 22 10 22 14 h
wire 22 14 12 14 h
.op`), false);
        assert.deepEqual(problems, [], value);
        return netlist;
    };
    for (const type of ['R', 'C', 'L']) {
        for (const row of table({type, value: '1'})) {
            const [name] = row.name.split(' ');
            const {errors} = await simulate(line(type, `1k | ${name}=${row.example || 1}`));
            assert.deepEqual(unknown(errors), [], `${type} ${name}`);
        }
    }
    // Ten squares of 50 ohms.
    const sheet = await simulate(line('R', '| RSH=50 L=10u W=1u'));
    assert.ok(Math.abs(sheet.value('i(v1)') + 1 / 500) < 1e-9, String(sheet.value('i(v1)')));
    // The etching takes 0.2 um from each side: 1.6 um are left.
    const etched = await simulate(line('R', '| RSH=50 L=10u W=2u NARROW=0.2u'));
    assert.ok(Math.abs(etched.value('i(v1)') + 1.6 / 500) < 1e-9, String(etched.value('i(v1)')));
    assert.match(line('R', '1k | TC1=1m'), /^R1 \S+ \S+ 1k TC1=1m$/m);
    const none = S.netlist(S.parse('part R R1 20 10 0 | TC1=1m\n.op'), false).problems;
    assert.ok(none.some(([key]) => key === 'badvalue'));
});

test('every part with model values has a table, in both languages', () => {
    const types = Object.keys(S.MODELS).concat(Object.keys(D.VALUES));
    for (const type of types) {
        const part = {type, name: 'X', value: S.onlyModel(type) ? D.MODELS[type]?.preset || 'VTO=1' : S.TYPES[type].value};
        const rows = table(part, 'pt_br');
        assert.ok(rows.length > 2, type);
        assert.ok(rows.every((r) => r.text && !r.english), `${type}: ${rows.filter((r) => !r.text || r.english).map((r) => r.name)}`);
        Object.keys(D.VALUES[type] || {}).forEach((k) => assert.ok(names(rows).includes(k), `${type} ${k}`));
        const example = S.MODELS[type] ? Object.keys(S.readModel(S.MODELS[type].example)) : [];
        example.forEach((k) => assert.ok(names(rows).includes(k), `${type} ${k}`));
    }
    assert.equal(table({type: 'NPN', value: '150'}).find((r) => r.name === 'BF').value, '150');
    assert.equal(P.find({type: 'NMOS', value: 'LEVEL=99'}), null);
});
