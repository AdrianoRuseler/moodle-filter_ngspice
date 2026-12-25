// Every chip of the library does what its data sheet says. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load, simulate} from './load.mjs';

const L = load('logic');
// LIBRARY=file tests the subcircuits of another file with the same names and ports.
const other = process.env.LIBRARY ? readFileSync(process.env.LIBRARY, 'latin1') : '';
const STEP = 200;

// Simulates a chip. steps: the inputs as texts of 0 and 1, one for every 200 ns. Gives the outputs at the end of every step.
const run = async(name, steps) => {
    const {ins, outs} = L.CHIPS[name];
    const lines = ins.map((pin, i) => {
        const points = [`0 ${steps[0][i] * 5}`];
        steps.forEach((step, k) => {
            if (k && step[i] !== steps[k - 1][i]) {
                points.push(`${k * STEP}n ${steps[k - 1][i] * 5} ${k * STEP + 1}n ${step[i] * 5}`);
            }
        });
        return `V${i} i${i} 0 PWL(${points.join(' ')})`;
    });
    const netlist = ['Chip', '.param vcc=5', ...lines, `X1 ${ins.map((p, i) => `i${i}`).join(' ')} ${outs.map((p, i) => `o${i}`).join(' ')} ${name}`,
        `.tran 5n ${steps.length * STEP}n 0 5n`, other, '.end'].join('\n');
    const {values, errors} = await simulate(L.complete(netlist), outs.map((p, i) => `o${i}`));
    assert.deepEqual(errors.filter((e) => !/^Note/.test(e)), [], name);
    const time = values('time');
    const signals = outs.map((p, i) => values(`v(ngplot${i})`));
    return steps.map((s, k) => {
        const at = time.findIndex((t) => t >= ((k + 1) * STEP - 5) * 1e-9);
        return signals.map((v) => ({0: '0', 1: '1'}[v[at < 0 ? v.length - 1 : at]] || 'x')).join('');
    });
};
const binary = (n, width) => n.toString(2).padStart(width, '0');
const all = (width) => Array.from({length: 2 ** width}, (_, n) => binary(n, width));
// Lowest bit first, as in the order A B C D.
const low = (n, width) => binary(n, width).split('').reverse().join('');
const on = (text) => text.split('').map((c) => c === '1');
const flag = (value) => (value ? '1' : '0');

// Checks a chip without memory for all, or many, inputs.
const table = (names, rule, steps) => names.forEach((name) => test(`${name}: truth table`, async() => {
    const inputs = steps || all(L.CHIPS[name].ins.length);
    const found = await run(name, inputs);
    inputs.forEach((text, i) => assert.equal(found[i], rule(on(text)), `inputs ${text}`));
}));

const every = (list) => flag(list.every((v) => v));
const some = (list) => flag(list.some((v) => v));
const not = (bit) => flag(bit === '0');
table(['74HC00', '74HC01', '74HC03', '74HC10', '74HC20', '74HC30', '74LS00', '74LS01', '74LS03', '74LS10', '74LS12', '74LS13', '74LS18',
    '74LS20', '74LS22', '74LS24', '74LS26', '74LS30', '74LS37', '74LS38', '74LS40'], (v) => not(every(v)));
table(['74HC02', '74HC27', '74HC36', '74LS02', '74LS27', '74LS28', '74LS33'], (v) => not(some(v)));
table(['74HC08', '74HC09', '74HC11', '74HC21', '74LS08', '74LS09', '74LS11', '74LS15', '74LS21'], every);
table(['74HC32', '74LS32'], some);
table(['74HC86', '74LS86'], ([a, b]) => flag(a !== b));
table(['74HC04', '74HC05', '74HC14', '74LS04', '74LS05', '74LS14'], ([a]) => flag(!a));
table(['74LS07', '74LS17', '74LS31'], ([a]) => flag(a));
table(['74HC51', '74LS51'], ([a, b, c, d]) => flag(!(a && b || c && d)));
table(['74HC58'], ([a, b, c, d]) => flag(a && b || c && d));
table(['74LS54'], ([a, b, c, d, e, f, g, h, i, j]) => flag(!(a && b || c && d && e || f && g && h || i && j)));
table(['74LS55'], (v) => not(some([v.slice(0, 4), v.slice(4)].map((g) => g.every((x) => x)))));
const numbers = Array.from({length: 16}, (_, n) => low(n, 4));
const number = (v) => v.slice(0, 4).reduce((sum, bit, i) => sum + bit * 2 ** i, 0);
table(['74HC42', '74LS42'], (v) => Array.from({length: 10}, (_, i) => flag(number(v) !== i)).join(''), numbers);

// The segments a to g of the 16 figures.
const FIGURES = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '0011111', '1110000', '1111111', '1110011',
    '0001101', '0011001', '0100011', '1001011', '0001111', '0000000'];
const dark = (text) => text.replace(/[01]/g, (c) => (c === '1' ? '0' : '1'));
const decoder = ([a, b, c, d, lamp, ripple, blank]) => {
    const n = number([a, b, c, d]);
    if (!blank) {
        return '0000000';
    }
    return !lamp ? '1111111' : n === 0 && !ripple ? '0000000' : FIGURES[n];
};
const inputs = [].concat(...['111', '011', '101', '110', '100'].map((control) => numbers.map((n) => n + control)));
table(['74LS48'], decoder, inputs);
table(['74LS47'], (v) => dark(decoder(v)), inputs);
table(['74LS49'], (v) => (v[4] ? FIGURES[number(v)] : '0000000'), [].concat(numbers.map((n) => n + '1'), numbers.map((n) => n + '0')));

const pairs = [[0, 0], [15, 15], [5, 9], [9, 5], [8, 7], [7, 8], [1, 0], [0, 1], [12, 12], [6, 4], [4, 6], [3, 2], [10, 5], [5, 10]];
table(['74HC85', '74LS85'], (v) => {
    const [a, b, less, same, more] = [number(v), number(v.slice(4)), ...v.slice(8)];
    if (a !== b) {
        return a < b ? '100' : '001';
    }
    return [!more && !same && 1, same, !less && !same && 1].map(flag).join('');
}, [].concat(...pairs.map(([a, b]) => all(3).map((cascade) => low(a, 4) + low(b, 4) + cascade))));

// Runs a list of steps and compares the outputs as texts.
const sequence = (name, steps, expected) => test(`${name}: sequence`, async() =>
    assert.deepEqual((await run(name, steps)).join(' '), expected.join(' ')));

// CLK J K CLR
const jk = ['0000', '0001', '1101', '0101', '1111', '0111', '1111', '0111', '1011', '0011', '1101', '0101', '1001', '0001', '0000', '0001'];
sequence('74HC73', jk, ['01', '01', '01', '10', '10', '01', '01', '10', '10', '01', '01', '10', '10', '10', '01', '01']);
// CLK PRE CLR J K: preset, release, reset with the clock, toggle, clear.
['74HC76', '74HC78'].forEach((name) => sequence(name,
    ['00100', '01100', '11101', '01101', '11111', '01111', '11111', '01111', '01011', '01111'],
    ['10', '10', '10', '01', '01', '10', '10', '01', '01', '01']));
// CLR D CLK PRE: the rising edge takes D.
sequence('74HC74', ['0001', '1001', '1101', '1111', '1011', '1001', '1011', '1000', '1001', '0001', '1001'],
    ['01', '01', '01', '10', '10', '10', '01', '10', '10', '01', '01']);
// D1 D2 C
const latch = ['001', '101', '100', '010', '011', '010', '100', '111', '110', '000'];
const held = ['00', '10', '10', '10', '01', '01', '01', '11', '11', '11'];
['74HC75', '74LS75'].forEach((name) => sequence(name, latch, held.map((q) => q[0] + dark(q[0]) + q[1] + dark(q[1]))));
['74HC77', '74LS77'].forEach((name) => sequence(name, latch, held));

// Clocks falling count times after a reset. clocks: which inputs are the clock; the others are as in rest.
const count = (name, title, clocks, reset, rest, states) => test(`${name}: ${title}`, async() => {
    const clocked = (value) => rest.split('').map((c, i) => (clocks.includes(i) ? value : c)).join('');
    const steps = [reset, rest, ...[].concat(...states.slice(1).map(() => [clocked('1'), clocked('0')]))];
    const found = await run(name, steps);
    // The state after every falling edge.
    assert.equal([found[1], ...found.slice(2).filter((s, i) => i % 2)].join(' '), states.join(' '));
});
const cycle = (list, length) => Array.from({length}, (_, i) => list[i % list.length]);
const [five, eight] = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5, 6, 7]].map((l) => l.map((n) => low(n, 3)));
const half = (list) => (s) => list.map((q) => q + s);
const both = (other_, length) => cycle(['0', '1'], length).map((a, i) => a + cycle(other_, length)[i]);
['74HC93', '74LS93'].forEach((name) => count(name, 'counts', [0, 1], '0011', '0000', both(eight, 12)));
count('74LS90', 'counts', [0, 1], '001100', '000000', both(five, 13));
count('74LS90', 'is set to 9', [1], '001111', '000000', ['1001', '1000', '1100', '1010']);
count('74LS92', 'counts', [0, 1], '0011', '0000', both(['000', '100', '010', '001', '101', '011'], 14));
count('74LS68', 'counts', [0, 1], '000', '001', both(five, 13));
count('74LS69', 'counts', [0, 1], '000', '001', both(eight, 18));
const divide = (n, i) => flag(Math.floor(i % n) === n - 1);
count('74LS56', 'divides', [0, 1], '001', '000', Array.from({length: 22}, (_, i) =>
    divide(5, i) + divide(5, i) + flag(Math.floor(i / 5) % 2)));
count('74LS57', 'divides', [0, 1], '001', '000', Array.from({length: 26}, (_, i) =>
    flag(Math.floor(i / 3) % 2) + divide(5, i) + flag(Math.floor(i / 5) % 2)));
// The usual connection: QA is the clock of the second part.
['74HC93', '74LS90', '74LS92', '74LS93', '74LS68', '74LS69'].forEach((name) => test(`${name}: full count`, async() => {
    const reset = name[4] === '6' ? ['r', 'PULSE(0 5 300n 1n 1n 1 2)'] : ['r r', 'PULSE(5 0 300n 1n 1n 1 2)'];
    const {values} = await simulate(L.complete(`Count\n.param vcc=5\nV1 ck 0 PULSE(0 5 500n 1n 1n 249n 500n)\nV2 r 0 ${reset[1]}\nV3 z 0 0\n` +
        `X1 ck qa ${reset[0]}${name === '74LS90' ? ' z z' : ''} qa qb qc qd ${name}\n.tran 5n 12u 0 5n\n${other}\n.end`),
        ['v(qa)+2*v(qb)+4*v(qc)+8*v(qd)']);
    const time = values('time');
    const found = Array.from({length: 20}, (_, k) => values('v(ngplot0)')[time.findIndex((t) => t >= (k * 500 + 700) * 1e-9)]);
    const list = {90: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 68: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 92: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13]}[name.slice(-2)] ||
        Array.from({length: 16}, (_, i) => i);
    assert.deepEqual(found, cycle(list, 20));
}));

test('74LS91: a bit comes out after eight clocks', async() => {
    const data = '1011001110100101'.split('');
    const steps = [].concat(...data.map((d) => [`${d}10`, `${d}11`]));
    const found = (await run('74LS91', steps)).filter((s, i) => i % 2);
    assert.equal(found.slice(7).map((s) => s[0]).join(''), data.slice(0, 9).join(''));
    found.forEach((s) => assert.equal(s[0], dark(s[1])));
});
// CLR SER PE A B C D E CLK: clear, load, shift twice, clear.
sequence('74LS96', ['000000000', '100000000', '101101100', '100101100', '110000001', '110000000', '100000001', '000000001'],
    ['00000', '00000', '10110', '10110', '11011', '11011', '01101', '00000']);
