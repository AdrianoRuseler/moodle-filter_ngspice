// The JFETs with part numbers. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const D = load('devices');
const near = (value, expected, part) => assert.ok(Math.abs(value - expected) <= Math.abs(expected) * part, `${value}, not ${expected}`);
const board = (type, value, gate) => {
    const sign = type === 'NJF' ? 1 : -1;
    return S.netlist(S.parse(`part ${type} J1 20 11 0 ${value}\npart LABEL - 21 9 0 d\npart LABEL - 18 11 0 g\npart GND - 21 13 0\n` +
        `spice VD d 0 ${15 * sign}\nspice VG g 0 ${gate}\n.op`), true);
};
const current = async(type, value, gate) => {
    const {netlist, problems} = board(type, value, gate);
    assert.deepEqual(problems, []);
    const answer = await simulate(netlist);
    assert.deepEqual(answer.errors.filter((l) => l.trim() && !/^Note: /.test(l)), [], value);
    return Math.abs(answer.value('i(vd)'));
};

test('there are 21 N-channel and 8 P-channel JFETs, each once', () => {
    const names = ['NJF', 'PJF'].map((type) => D.realParts(type).map((p) => p.name));
    assert.deepEqual(names.map((n) => n.length), [21, 8]);
    assert.equal(new Set([].concat(...names)).size, 29);
    assert.deepEqual(D.realParts('NMOS'), []);
    assert.equal(D.findReal('PJF', 'J201'), null);
    assert.equal(D.findReal('NJF', ' j201 ').name, 'J201');
});

['NJF', 'PJF'].forEach((type) => D.realParts(type).forEach(({name, about}) => test(`${name} has the current of its text`, async() => {
    const [, idss, off] = /^IDSS (\S+) mA, VGS\(off\) (\S+) V$/.exec(about);
    near(await current(type, name, 0), idss / 1000, 0.02);
    // It is off just beyond VGS(off), and conducts just before it.
    const gate = Number(off.replace('\u2212', '-'));
    assert.ok(await current(type, name, gate * 1.05) < 1e-9);
    assert.ok(await current(type, name, gate * 0.9) > 1e-6);
})));

test('the netlist has one model for equal transistors, with its name', () => {
    const {netlist} = S.netlist(S.parse('part NJF J1 10 10 0 J201\npart NJF J2 20 10 0 j201\npart NJF J3 30 10 0 VTO=-1\n.op'));
    assert.equal(netlist.match(/^\.model J201 NJF\(/gm).length, 1);
    assert.match(netlist, /^\.model NJF_J3 NJF\(VTO=-1\)$/m);
});

test('other values make a transistor with values of its own', async() => {
    const part = {type: 'NJF', value: 'J201'};
    const {model} = S.split(part);
    assert.match(model, /^VTO=-2\.342435 /);
    part.value = S.join(part, '', model.replace(/VTO=\S+/, 'VTO=-0.7'));
    assert.equal(D.findReal(part.type, part.value), null);
    near(await current('NJF', part.value, 0), 0.775e-3, 0.02);
    assert.ok(S.netlist(S.parse('part NJF J1 10 10 0 J999\n.op')).problems.some(([key]) => key === 'badmodel'));
});
