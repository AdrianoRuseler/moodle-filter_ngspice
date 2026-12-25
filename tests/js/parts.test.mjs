// Puts every part, transistor model and XSPICE block on a board and simulates it. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const D = load('devices');

// A part in the middle of the board, with the names of the nodes on its pins. The other parts are extra lines.
const board = (type, value, names, lines, analysis) => {
    const part = {type, name: `${S.TYPES[type].prefix}1`, x: 20, y: 11, turn: 0, mirror: false, value};
    const labels = S.pinsOf(part).map(([x, y], i) => (names[i] === '0' ? `part GND - ${x} ${y} 0` :
        names[i] && `part LABEL - ${x} ${y} 0 ${names[i]}`)).filter((l) => l);
    const {netlist, problems} = S.netlist(S.parse([`part ${type} ${part.name} 20 11 0 ${value}`, ...labels, 'part R R99 5 5 0 1k', 'part GND - 3 5 0',
        'part LABEL - 7 5 0 rest', ...(/^\.ac/.test(analysis) ? ['part V V99 3 9 0 DC 0 AC 1', 'part LABEL - 3 7 0 spare',
            'part GND - 3 11 0'] : []),
        ...lines.map((l) => `spice ${l}`), analysis].join('\n')), true);
    assert.deepEqual(problems, [], netlist);
    return netlist;
};
// Notes and remarks about the size of a line are not mistakes.
const HARMLESS = /^\s*$|^Note: |singular matrix|gmin stepping|conductor loss|time step|tmax is now/;
const run = async(netlist) => {
    const answer = await simulate(netlist);
    assert.ok(answer.result && answer.result.numPoints, `${netlist}\n${answer.errors.join('\n')}`);
    assert.deepEqual(answer.errors.filter((l) => !HARMLESS.test(l)), [], netlist);
    const size = (v) => (typeof v === 'object' ? Math.hypot(v.real, v.img) : v);
    const get = (name) => answer.values(name).map(size);
    return {get, last: (name) => get(name).at(-1), max: (name) => get(name).reduce((a, b) => Math.max(a, b)),
        min: (name) => get(name).reduce((a, b) => Math.min(a, b)), rises: (name, level) =>
            get(name).filter((v, i, all) => i && all[i - 1] < level && v >= level).length};
};
const between = (value, low, high, what) => assert.ok(value >= low && value <= high, `${what || ''} ${value} is not in ${low}..${high}`);
const near = (value, expected, part = 0.02) => between(value, expected - Math.abs(expected) * part, expected + Math.abs(expected) * part);

// Every model of every transistor: it conducts when it is on and stops when it is off.
[['NMOS', 1, 'd g 0'], ['PMOS', -1, 'd g 0'], ['NMOS4', 1, 'd g 0 b'], ['PMOS4', -1, 'd g 0 b'], ['NPN', 1, 'd g 0'], ['PNP', -1, 'd g 0'],
    ['NJF', 1, 'd g 0'], ['PJF', -1, 'd g 0'], ['NMF', 1, 'd g 0'], ['PMF', -1, 'd g 0'], ['NVDMOS', 1, 'd g 0'],
    ['PVDMOS', -1, 'd g 0']].forEach(([type, sign, names]) => {
    const list = D.levels(type);
    (list.length ? list : [{key: '', text: ''}]).forEach(({key, text}) => test(`${type} ${key}`, async() => {
        const [on, off] = /^(NPN|PNP)$/.test(type) ? [0.75, 0] : /^[NP]M?F$|JF/.test(type) ? [0, -2.2] : [4.5, 0];
        const start = S.TYPES[type].value;
        const value = text ? S.join({type}, start, text) : start;
        const current = async(gate) => {
            const answer = await run(board(type, value, names.split(' '), [`VD d 0 ${3 * sign}`, `VG g 0 ${gate * sign}`,
                ...(names.includes('b') ? ['VB b 0 0'] : [])], '.op'));
            return -answer.last('i(vd)') * sign;
        };
        const flows = await current(on);
        between(flows, 1e-5, 100, 'on');
        between(await current(off), -1e-6, flows / 20, 'off');
    }));
});

const SINE = 'V1 in 0 SIN(0 1 1k)';
const SQUARE = 'V1 in 0 PULSE(0 5 0.1m 1u 1u 0.4m 1m)';
const LOAD = 'R1 out 0 1k';
const TRAN = '.tran 5u 3m 0 5u';

test('switches, controlled sources and formulas', async() => {
    let a = await run(board('SW', '', ['a', 'out', 'in', '0'], ['V0 a 0 10', SQUARE, LOAD], TRAN));
    near(a.max('v(out)'), 9.99);
    between(a.min('v(out)'), 0, 0.02);
    a = await run(board('CSW', 'IT=2m', ['a', 'out', 'c', '0'], ['V0 a 0 10', SQUARE, 'R2 in c 1k', LOAD], TRAN));
    near(a.max('v(out)'), 9.99);
    between(a.min('v(out)'), 0, 0.02);
    near((await run(board('E', '10', ['out', '0', 'in', '0'], ['V1 in 0 0.5', LOAD], '.op'))).last('v(out)'), 5);
    near((await run(board('E', '-2', ['out', '0', 'in', '0'], ['V1 in 0 0.5', LOAD], '.op'))).last('v(out)'), -1);
    // The current of G and F leaves at the top pin, which is the second one.
    near((await run(board('G', '2m', ['0', 'out', 'in', '0'], ['V1 in 0 0.5', LOAD], '.op'))).last('v(out)'), 1);
    near((await run(board('F', '10', ['0', 'out', 'c', '0'], ['I1 0 c 0.1m', LOAD], '.op'))).last('v(out)'), 1);
    near((await run(board('H', '2k', ['out', '0', 'c', '0'], ['I1 0 c 0.1m', LOAD], '.op'))).last('v(out)'), 0.2);
    near((await run(board('B', 'V=v(in)^2+1', ['out', '0'], ['V1 in 0 3', LOAD], '.op'))).last('v(out)'), 10);
    const bad = S.netlist(S.parse('part B B1 20 11 0 V=1 {x}\npart GND - 20 13 0\n.op'));
    assert.deepEqual(bad.problems.map((p) => p[0]), ['openpin', 'badvalue']);
});

test('coupled coils and lines', async() => {
    let a = await run(board('K', '', ['in', '0', 'out', '0'], ['V1 in 0 SIN(0 1 10k)', LOAD], '.tran 0.5u 1m 0.5m 0.5u'));
    near(a.max('v(out)'), 2, 0.05);
    const step = 'V1 in 0 PULSE(0 5 0 1n 1n 1u 2u)';
    for (const [type, value] of [['T', 'TD=100n'], ['LTRA', 'R=0.01 LEN=20'], ['TXL', 'R=0.01 LENGTH=20']]) {
        a = await run(board(type, value, ['a', '0', 'out', '0'], [step, 'R0 in a 50', 'R1 out 0 50'], '.tran 1n 0.9u 0 1n'));
        near(a.last('v(out)'), 2.5);
        const [time, out] = [a.get('time'), a.get('v(out)')];
        near(time[out.findIndex((v) => v > 1.25)], 1e-7, 0.05);
    }
    a = await run(board('CPL', '', ['a', 'b', '0', 'out', 'c', '0'], [step, 'R0 in a 50', 'R1 out 0 50', 'R2 b 0 50', 'R3 c 0 50'],
        '.tran 0.1n 100n 0 0.1n'));
    near(a.last('v(out)'), 2.5, 0.05);
    between(Math.max(a.max('v(c)'), -a.min('v(c)')), 0.01, 1, 'crosstalk');
    a = await run(board('URC', '', ['in', 'out', '0'], ['V1 in 0 PULSE(0 5 0 1u 1u 1m 2m)', 'R1 out 0 1g'], '.tran 1u 0.9m 0 1u'));
    near(a.last('v(out)'), 5, 0.02);
});

// Each block: the names of the nodes on its pins, the other lines, and what comes out.
const CLOCK = 'V1 clk 0 PULSE(0 5 0.1m 1u 1u 0.25m 0.5m)';
const DATA = 'V2 d 0 PULSE(0 5 0.05m 1u 1u 0.95m 2m)';
const HIGH = 'V3 h 0 5';
const FAST = '.ac dec 10 1meg 1g';
const dc = (expected) => (a) => near(a.last('v(out)'), expected);
const swing = (low, high) => (a) => [[a.min('v(out)'), low], [a.max('v(out)'), high]].forEach(([v, e]) =>
    between(v, e - 0.06 * (high - low), e + 0.06 * (high - low)));
const beats = (count) => (a) => assert.equal(a.rises('v(out)', 2.5), count);
const BLOCKS = {
    gain: ['', 'in out', ['V1 in 0 1.5'], '.op', dc(3)],
    summer: ['', 'in b out', ['V1 in 0 1.5', 'V2 b 0 2'], '.op', dc(3.5)],
    mult: ['', 'in b out', ['V1 in 0 1.5', 'V2 b 0 2'], '.op', dc(3)],
    divide: ['', 'in b out', ['V1 in 0 3', 'V2 b 0 2'], '.op', dc(1.5)],
    int: ['', 'in out', ['V1 in 0 1'], TRAN, dc(3)],
    d_dt: ['', 'in out', ['V1 in 0 PWL(0 0 3m 6)'], TRAN, dc(2)],
    s_xfer: ['', 'in out', ['V1 in 0 PWL(0 0 1u 1)'], '.tran 5u 1m 0 5u', dc(0.632)],
    xfer: ['', 'in out', ['V1 in 0 DC 0 AC 1'], '.ac lin 1 1k 1k', dc(0.708)],
    limit: ['', 'in out', ['V1 in 0 SIN(0 5 1k)'], TRAN, swing(-1, 1)],
    climit: ['', 'in u l out', ['V1 in 0 SIN(0 5 1k)', 'V2 u 0 2', 'V3 l 0 -1'], TRAN, swing(-1, 2)],
    ilimit: ['', 'in p n out', ['V1 in 0 SIN(0 9 1k)', 'V2 p 0 5', 'V3 n 0 -5'], TRAN, swing(-5, 5)],
    hyst: ['', 'in out', ['V1 in 0 SIN(2.5 2 1k)'], TRAN, swing(0, 5)],
    slew: ['rise_slope=1e4 fall_slope=1e4', 'in out', ['V1 in 0 PWL(0 0 1u 5)'], '.tran 1u 0.2m 0 1u', dc(2)],
    delay: ['', 'in 0 out', ['V1 in 0 PWL(0 0 3m 3)'], TRAN, dc(2)],
    pwl: ['', 'in out', ['V1 in 0 0.5'], '.op', dc(2.5)],
    multi_input_pwl: ['', 'in b out', ['V1 in 0 3', 'V2 b 0 2'], '.op', dc(2)],
    sine: ['', 'in out', ['V1 in 0 0'], TRAN, swing(0, 5)],
    square: ['', 'in out', ['V1 in 0 0'], TRAN, swing(0, 5)],
    triangle: ['', 'in out', ['V1 in 0 0'], TRAN, swing(0, 5)],
    oneshot: ['pw_array=[0.2m 0.2m]', 'in 0 0 out', [SQUARE], TRAN, swing(0, 5)],
    ota: ['', 'in 0 out', ['V1 in 0 1'], '.op', dc(1)],
    aswitch: ['', 'in a out', [SQUARE, 'V0 a 0 10'], TRAN, swing(0, 10)],
    pswitch: ['', 'in 0 a out', [SQUARE, 'V0 a 0 10'], TRAN, swing(0, 10)],
    potentiometer: ['position=0.25', 'a 0 out', ['V1 a 0 10'], '.op', null],
    zener: ['', '0 out', ['V1 in 0 12', 'R2 in out 330'], '.op', (a) => near(a.last('v(out)'), 5.1, 0.05)],
    sidiode: ['', 'in out', [SINE], TRAN, swing(0, 0.3)],
    memristor: ['', 'in out', [SINE], TRAN, (a) => between(a.max('v(out)'), 0.1, 0.5)],
    capacitoric: ['ic=2', 'out 0', ['R2 out 0 1g'], '.tran 1u 1m uic', (a) => near(a.get('v(out)')[5], 2, 0.05)],
    inductoric: ['l=1', 'in out', ['V1 in 0 PWL(0 0 1u 1)'], '.tran 5u 1m 0 5u', dc(0.632)],
    lcouple: ['', 'in 0 m 0', ['V1 v 0 SIN(0 1 1k)', 'R3 v in 1', 'R2 m 0 1'], TRAN, null],
    core: ['', 'm 0', ['A2 (in 0) (m 0) w', '.model w lcouple(num_turns=100)', 'V1 v 0 SIN(0 1 1k)', 'R2 v in 10'], TRAN, null],
    cmeter: ['', 'c out', ['C1 c 0 2u', 'R2 c 0 1k'], '.op', dc(2)],
    lmeter: ['', 'c out', ['L1 c 0 2m'], '.op', dc(2)],
    seegen: ['', '- - out', ['C1 out 0 1p'], '.tran 10n 3u 0 1n', (a) => between(Math.max(a.max('v(out)'), -a.min('v(out)')), 1e-3, 1e3)],
    tline: ['', 'a out', ['V1 in 0 DC 0 AC 1', 'R0 in a 50', 'R9 out 0 52.63'], FAST, dc(0.5)],
    mlin: ['', 'a out', ['V1 in 0 DC 0 AC 1', 'R0 in a 50', 'R9 out 0 52.63'], FAST, (a) => between(a.max('v(out)'), 0.45, 0.51)],
    cpline: ['', 'a b c out', ['V1 in 0 DC 0 AC 1', 'R0 in a 50', 'R2 b 0 50', 'R3 c 0 50'], FAST, null],
    cpmlin: ['', 'a b c out', ['V1 in 0 DC 0 AC 1', 'R0 in a 50', 'R2 b 0 50', 'R3 c 0 50'], FAST, null],
    msopen: ['', 'out', ['V1 in 0 DC 0 AC 1', 'R0 in out 50'], FAST, (a) => between(a.last('v(out)'), 0.9, 1)],
    d_and: ['', 'clk d out', [CLOCK, DATA], TRAN, beats(4)], d_nand: ['', 'clk d out', [CLOCK, DATA], TRAN, null],
    d_or: ['', 'clk d out', [CLOCK, DATA], TRAN, null], d_nor: ['', 'clk d out', [CLOCK, DATA], TRAN, null],
    d_xor: ['', 'clk h out', [CLOCK, HIGH], TRAN, null], d_xnor: ['', 'clk h out', [CLOCK, HIGH], TRAN, beats(6)],
    d_inverter: ['', 'clk out', [CLOCK], TRAN, null], d_buffer: ['', 'clk out', [CLOCK], TRAN, beats(6)],
    d_tristate: ['', 'clk h out', [CLOCK, HIGH], TRAN, beats(6)],
    d_open_c: ['', 'clk out', [CLOCK, HIGH, 'R2 h out 1k', 'R3 out 0 1meg'], TRAN, null],
    d_open_e: ['', 'clk out', [CLOCK], TRAN, null],
    d_pullup: ['', 'out', [], TRAN, null], d_pulldown: ['', 'out', [], TRAN, null],
    d_dff: ['', 'd clk - - out -', [CLOCK, DATA], TRAN, beats(2)], d_jkff: ['', 'h h clk - - out -', [CLOCK, HIGH], TRAN, beats(3)],
    d_tff: ['', 'h clk - - out -', [CLOCK, HIGH], TRAN, beats(3)], d_srff: ['', 'd nd clk - - out -', [CLOCK, DATA,
        'E2 nd 0 h d 1', HIGH], TRAN, beats(2)],
    d_dlatch: ['', 'd h - - out -', [DATA, HIGH], TRAN, beats(2)], d_srlatch: ['', 'd nd h - - out -', [DATA, 'E2 nd 0 h d 1', HIGH],
        TRAN, beats(2)],
    d_fdiv: ['', 'clk out', [CLOCK], TRAN, beats(3)], d_osc: ['', 'in out', ['V1 in 0 0'], TRAN, beats(3)],
    d_pwm: ['', 'in out', ['V1 in 0 2.5'], TRAN, beats(3)],
    d_lut: ['table_values=0001', 'clk h out', [CLOCK, HIGH], TRAN, beats(6)], d_genlut: ['', 'clk h out q', [CLOCK, HIGH], TRAN, null],
    d_ram: ['', 'h 0 0 clk h out', [CLOCK, HIGH], TRAN, (a) => near(a.last('v(out)'), 5)],
    d_to_real: ['', 'clk h r', [CLOCK, HIGH, 'A2 r out m2', '.model m2 real_to_v(gain=3)'], TRAN, swing(0, 3)],
    real_to_v: ['gain=2', 'r out', [CLOCK, HIGH, 'A2 clk h r m2', '.model m2 d_to_real(one=2)'], TRAN, swing(0, 4)],
    real_gain: ['gain=3', 'r s', [CLOCK, HIGH, 'A2 clk h r m2', '.model m2 d_to_real(one=1)', 'A3 s out m3', '.model m3 real_to_v'],
        TRAN, swing(0, 3)],
    real_delay: ['', 'r c s', [CLOCK, HIGH, 'A2 h h r m2', '.model m2 d_to_real(one=2)', 'A3 s out m3', '.model m3 real_to_v',
        'A4 [clk] [c] m4', '.model m4 adc_bridge(in_low=1 in_high=2)'], TRAN, (a) => near(a.last('v(out)'), 2)],
};
test('every block has a test', () => {
    assert.deepEqual(Object.keys(BLOCKS).sort(), Object.keys(D.BLOCKS).sort());
});
Object.keys(BLOCKS).forEach((name) => test(`block ${name}`, async() => {
    const [values, names, lines, analysis, check] = BLOCKS[name];
    const list = names.split(' ').map((n) => (n === '-' ? '' : n));
    const load = list.includes('out') || lines.some((l) => l.includes('out')) ? [`RL out 0 ${/^(potentiometer|oneshot|d_open_c)$/.test(name) ? '1g' :
        {inductoric: '1k', cpline: 50, cpmlin: 50, msopen: '1meg', tline: 1000, mlin: 1000}[name] || '1k'}`] : [];
    const a = await run(board('XS', `${name} ${values}`.trim(), list, [...lines, ...load, ...(D.BLOCKS[name].digital ?
        ['.param vcc=5'] : [])], analysis));
    if (check) {
        check(a);
    }
    if (process.env.SHOW) {
        console.log(name, load.length ? [a.min('v(out)'), a.max('v(out)'), a.last('v(out)'), a.rises('v(out)', 2.5)].map((v) => v.toPrecision(4)).join(' ') : '-');
    }
}));

test('a model parameter that ngspice does not know is reported and does not end ngspice', async() => {
    const netlist = (model) => `t\nVD d 0 3\nM1 d d 0 0 m\n.model m ${model}\n.op\n.end`;
    const a = await simulate(netlist('NMOS(LEVEL=1 VTO=1 KP=1m FOO=3)'));
    near(-a.value('i(vd)'), 2e-3);
    assert.equal(a.errors.at(-1), 'unrecognized parameter (foo) - ignored');
    // The type and the version are used, although ngspice says that they are ignored.
    const old = 'NMOS(LEVEL=8 VERSION=3.0';
    assert.ok(!(await simulate(netlist(`${old})`))).errors.some((l) => /version|Model issue/.test(l)));
    const both = (await simulate(netlist(`${old} FOO=3)`))).errors.filter((l) => /Model issue|unrecognized/.test(l));
    assert.deepEqual(both.map((l) => l.replace(/ on line.*/, '')), ['Warning: Model issue', 'unrecognized parameter (foo) - ignored']);
});

test('the board writes what HFET and SOI3 need', () => {
    const of = (type, key) => board(type, S.join({type}, S.TYPES[type].value, D.levels(type).find((l) => l.key === key).text),
        'd g s b'.split(' '), ['VD d 0 1', 'VG g 0 1', 'VS s 0 0', 'VB b 0 0'], '.op');
    assert.match(of('PMF', '5'), /PMF\(.*PHFET=1.* VTO=1\b/);
    assert.match(of('NMF', '6'), /VTO=-1\b/);
    assert.match(of('PMOS', '60'), /^M1 d g s s s 0 /m);
    assert.match(of('NMOS4', '60'), /^M1 d g s b s 0 /m);
    assert.match(of('PMOS4', '60'), /PSOI=1.* VTO=-1\b/);
});
