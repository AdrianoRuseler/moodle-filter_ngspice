// Tests of the real op-amps, drawn on a board and simulated.
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const O = load('opamps');
const near = (a, b, tolerance) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b}`);

// An inverting amplifier with a gain of 10, or a comparator without the resistor R2.
const board = (name, {analysis = '.op', source = '0.5', low = '-15', high = '15', feedback = true} = {}) => {
    const {netlist, problems} = S.netlist(S.parse(`part OPAMP XU1 20 10 0 ${name}
part LABEL - 20 8 0 vp
part LABEL - 20 12 0 vn
part GND - 17 11 0
part LABEL - 17 9 0 n
part LABEL - 23 10 0 o
part V V1 4 4 0 ${high}
part LABEL - 4 2 0 vp
part GND - 4 6 0
part V V2 8 4 0 ${low}
part LABEL - 8 2 0 vn
part GND - 8 6 0
part V V3 12 4 0 ${source}
part LABEL - 12 2 0 i
part GND - 12 6 0
part R R1 20 16 0 1k
part LABEL - 18 16 0 i
part LABEL - 22 16 0 n
part R R2 28 16 0 ${feedback ? '10k' : '1000meg'}
part LABEL - 26 16 0 n
part LABEL - 30 16 0 o
part R R3 34 16 0 10k
part LABEL - 32 16 0 o
part GND - 36 16 0
${analysis}`), true);
    assert.deepEqual(problems, [], name);
    return simulate(netlist);
};

test('the list has the custom op-amp and five real ones', () => {
    assert.deepEqual(O.NAMES, ['LM324', 'LM358', 'TL072', 'TL082', 'OPA171']);
    assert.equal(S.pinsOf({type: 'OPAMP', value: '15', x: 20, y: 10, turn: 0}).length, 3);
    assert.equal(S.pinsOf({type: 'OPAMP', value: 'tl072', x: 20, y: 10, turn: 0}).length, 5);
    assert.equal(O.find('constructor'), null);
});

test('real op-amps amplify, and stop near their supply', async() => {
    for (const name of O.NAMES) {
        const a = await board(name);
        near(a.value('v(o)'), -5, 0.05);
        assert.deepEqual(a.errors.filter((e) => /error|unrecognized|singular/i.test(e)), [], name);
        const top = (await board(name, {source: '-1', feedback: false})).value('v(o)');
        const bottom = (await board(name, {source: '1', feedback: false})).value('v(o)');
        assert.ok(top > 13 && top < 15.2 && bottom < -13 && bottom > -15.2, `${name}: ${top} ${bottom}`);
    }
});

test('the bandwidth falls to a tenth with a gain of ten', async() => {
    for (const [name, low, high] of [['LM324', 5e4, 2e5], ['LM358', 4e4, 1.2e5], ['TL072', 2e5, 4e5], ['TL082', 2e5, 4e5],
        ['OPA171', 2e5, 5e5]]) {
        const {info} = await board(name, {source: 'DC 0 AC 0.1',
            analysis: 'spice .meas ac corner WHEN vdb(o)=-3.0103\n.ac dec 40 1k 10meg'});
        const corner = Number(/^corner\s*=\s*(\S+)/m.exec(info)[1]);
        assert.ok(corner > low && corner < high, `${name}: ${corner}`);
    }
});

test('two op-amps of one kind have one model, and open supply pins are reported', () => {
    const {netlist, problems} = S.netlist(S.parse('part OPAMP XU1 10 10 0 TL072\npart OPAMP XU2 24 10 0 TL072\npart GND - 7 11 0\n.op'));
    assert.equal(netlist.match(/^\.subckt/gim).length, 1);
    assert.ok(problems.some(([key, name]) => key === 'openpin' && name === 'XU1'));
});

test('a number after the model of a diode is its area', async() => {
    const current = async(line, model) => (await simulate(`t\nV1 a 0 0.6\n${line}\n.model ${model} D\n.op\n.end`)).value('i(v1)');
    const one = await current('D1 a 0 1n4148', '1n4148');
    near(await current('D1 a 0 1n4148 2', '1n4148') / one, 2, 1e-6);
    near(await current('D1 a 0 mod 0.5 off', 'mod') / one, 0.5, 1e-6);
    near(await current('D1 a 0 mod area=2', 'mod') / one, 2, 1e-6);
});
