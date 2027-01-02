// The real diodes, bipolar transistors and MOSFETs. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const M = load('models');
const near = (value, expected, part) => assert.ok(Math.abs(value - expected) <= Math.abs(expected) * part, `${value}, not ${expected}`);
// A part with the names of the nodes on its pins.
const run = async(type, value, names, lines) => {
    const part = {type, name: `${S.TYPES[type].prefix}1`, x: 20, y: 11, turn: 0, mirror: false, value};
    const labels = S.pinsOf(part).map(([x, y], i) => (names[i] === '0' ? `part GND - ${x} ${y} 0` : `part LABEL - ${x} ${y} 0 ${names[i]}`));
    const {netlist, problems} = S.netlist(S.parse([`part ${type} ${part.name} 20 11 0 ${value}`, 'part GND - 3 5 0', 'part R R99 5 5 0 1k',
        'part LABEL - 7 5 0 rest', ...labels, ...lines.map((l) => `spice ${l}`), '.op'].join('\n')), true);
    assert.deepEqual(problems, [], netlist);
    const answer = await simulate(netlist);
    assert.deepEqual(answer.errors.filter((l) => l.trim() && !/^Note: /.test(l)), [], netlist);
    return answer;
};
const number = (text) => Number(text.replace('k', '')) * (text.endsWith('k') ? 1000 : 1);

test('the menus have all parts, each once', () => {
    const count = (type) => M.list(type).length;
    assert.deepEqual(['D', 'NPN', 'PNP', 'NMOS'].map(count), [57, 16, 15, 19]);
    assert.equal(count('PMOS'), 4);
    ['D', 'NPN', 'PNP', 'NMOS'].forEach((type) => assert.equal(new Set(M.list(type).map((p) => p.name)).size, count(type)));
    assert.deepEqual([M.find('D', 'bc847b'), M.find('PNP', 'BC847B'), M.list('constructor')], [null, null, []]);
    assert.equal(M.find('NPN', ' bc847b ').name, 'BC847B');
});

M.list('D').forEach(({name, about, group, text, lines}) => test(`${name} conducts and breaks down`, async() => {
    const forward = (await run('D', name, ['a', '0'], ['I1 0 a 10m'])).value('v(a)');
    assert.ok(forward > 0.1 && forward < 0.9, `${forward}`);
    // Schottky diodes have a lower voltage than others.
    assert.ok(group !== 'Schottky' || forward < 0.7);
    const limit = lines ? 25.3 : number(/BV=([\d.]+k?)/.exec(text)[1]);
    // At 1 mA some of them have not reached the steep part yet, and others are well inside.
    const back = -(await run('D', name, ['a', '0'], ['I1 a 0 1m'])).value('v(a)');
    assert.ok(back > limit * 0.98 && back < limit * 1.02 + 5, `${back} for ${about}`);
}));

['NPN', 'PNP'].forEach((type) => M.list(type).forEach(({name, about}) => test(`${name} has the current gain of its text`, async() => {
    const sign = type === 'NPN' ? 1 : -1;
    const [, gain, milli] = /^hFE (\d+) \((\d+) mA\)$/.exec(about);
    const answer = await run(type, name, ['c', 'b', 'e'], [`VC c 0 ${2 * sign}`, 'VB b 0 0', `I1 e 0 ${milli * sign}m`]);
    near(Math.abs(answer.value('i(vc)') / answer.value('i(vb)')), Number(gain), 0.02);
})));

M.list('NMOS').filter((p) => p.group === 'Transistors').forEach(({name, about}) => test(`${name} has the resistance of its text`, async() => {
    const [, vto, ohms] = /^VTO (\S+) V, RDS\(on\) (\S+) \u03a9$/.exec(about);
    near((await run('NMOS', name, ['d', 'g', '0'], ['I1 0 d 10m', 'VG g 0 10'])).value('v(d)') / 0.01, Number(ohms), 0.05);
    const off = await run('NMOS', name, ['d', 'g', '0'], ['VD d 0 10', `VG g 0 ${vto - 0.5}`]);
    assert.ok(Math.abs(off.value('i(vd)')) < 1e-5);
}));

test('a change of the gain or of the model makes a part with values of its own', async() => {
    const part = {type: 'NPN', value: 'BC847A'};
    const {value, model} = S.split(part);
    assert.equal(value, '301');
    assert.match(model, /^IS=10\.2f NF=1\.00 VAF=121 /);
    part.value = S.join(part, '100', model);
    assert.equal(M.find('NPN', part.value), null);
    const answer = await run('NPN', part.value, ['c', 'b', 'e'], ['VC c 0 2', 'VB b 0 0', 'I1 e 0 2m']);
    const gain = answer.value('i(vc)') / answer.value('i(vb)');
    assert.ok(gain > 60 && gain < 100, String(gain));
});

test('equal parts share a model, and a diode without a name stays as it was', () => {
    const text = 'part D D1 10 10 0 1N4007\npart D D2 20 10 0 1n4007\npart D D3 30 10 0\npart D D4 10 16 0 3.0SMCJ22A\npart NMOS M1 20 16 0 2N7002\n.op';
    const {netlist} = S.netlist(S.parse(text));
    assert.equal(netlist.match(/^\.model 1N4007 D\(IS=76\.9p /gm).length, 1);
    assert.match(netlist, /^\.model DSILICON /m);
    assert.match(netlist, /^XD4 \S+ \S+ 30SMCJ22A$/m);
    assert.match(netlist, /^XM1 \S+ \S+ \S+ 2N7002$/m);
});

test('the LEDs and Zener diodes are all there, each once', () => {
    assert.deepEqual(['LED', 'ZENER'].map((type) => new Set(M.list(type).map((p) => p.name)).size), [8, 28]);
    assert.deepEqual([M.find('D', 'LED_RED'), M.find('LED', '1N4733A')], [null, null]);
});

M.list('LED').forEach(({name, about}) => test(`${name} has the voltage of its text`, async() => {
    const [, volts, milli] = /^(\S+) V \((\d+) mA\)$/.exec(about);
    near((await run('LED', name, ['a', '0'], [`I1 0 a ${milli}m`])).value('v(a)'), Number(volts), 0.005);
}));

M.list('ZENER').forEach(({name, about}) => test(`${name} has the voltage of its text`, async() => {
    const [, volts, milli] = /^(\S+) V \((\S+) mA\)$/.exec(about);
    near((await run('ZENER', name, ['a', '0'], [`I1 a 0 ${milli}m`])).value('v(a)'), -Number(volts), 0.015);
    near((await run('ZENER', name, ['a', '0'], ['I1 0 a 1m'])).value('v(a)'), 0.66, 0.02);
}));

test('another Zener voltage makes a part with values of its own', async() => {
    const part = {type: 'ZENER', value: '1N4733A'};
    const {value, model} = S.split(part);
    assert.equal(value, '5.1');
    assert.doesNotMatch(model, /(^| )BV=/);
    part.value = S.join(part, '8.2', model);
    assert.equal(M.find('ZENER', part.value), null);
    near((await run('ZENER', part.value, ['a', '0'], ['I1 a 0 49m'])).value('v(a)'), -8.2, 0.01);
});

['NMOS', 'PMOS'].forEach((type) => M.list(type).filter((p) => p.group !== 'Transistors').forEach(({name, about, group, text}) =>
    test(`${name} has the resistance of its text and the capacitance of its model`, async() => {
        const sign = type === 'NMOS' ? 1 : -1;
        const [, ohms, milli] = /^\d+ V, \d+ A, RDS\(on\) (\S+) (m?)\u03a9$/.exec(about);
        const on = await run(type, name, ['d', 'g', '0'], [`I1 0 d ${sign}`, `VG g 0 ${10 * sign}`]);
        near(Math.abs(on.value('v(d)')), Number(ohms) / (milli ? 1000 : 1), 0.03);
        // At a gate voltage of 2.5 V only those for logic levels conduct.
        const low = await run(type, name, ['d', 'g', '0'], [`VD d 0 ${10 * sign}`, `VG g 0 ${2.5 * sign}`]);
        assert.equal(Math.abs(low.value('i(vd)')) > 0.1, group === 'Logic');
        const farads = ['CGSO', 'CGDO'].reduce((sum, key) => sum + S.spiceNumber(new RegExp(`${key}=(\\S+)`).exec(text)[1]), 0);
        const {netlist} = S.netlist(S.parse(`part ${type} M1 20 11 0 ${name}\npart LABEL - 18 11 0 g\npart GND - 21 9 0\npart GND - 21 13 0\n` +
            'spice VG g 0 DC 0 AC 1\n.ac lin 1 1meg 1meg'), true);
        const {real, img} = (await simulate(netlist)).value('i(vg)');
        near(Math.hypot(real, img) / (2e6 * Math.PI), farads, 0.02);
    })));
