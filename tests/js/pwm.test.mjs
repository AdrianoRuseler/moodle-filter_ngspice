// Tests of the PWM controllers with the circuits in samples/parts/pwm-controllers.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const sample = readFileSync(new URL('../../samples/parts/pwm-controllers.md', import.meta.url), 'utf8');
const [pair, buck, outputs, motor] = Array.from(sample.matchAll(/<pre class="ngspice-draw">\n([^]*?)\n<\/pre>/g), (m) => m[1]);
const run = async(drawing) => {
    const {netlist, problems} = S.netlist(S.parse(drawing), true);
    assert.deepEqual(problems, []);
    const answer = await simulate(netlist);
    assert.deepEqual(answer.errors.filter((l) => l.trim()), []);
    const time = answer.values('time');
    // When a signal goes over a level, and when under it.
    const edges = (name, level) => {
        const v = answer.values(name);
        const found = {up: [], down: []};
        v.forEach((x, i) => {
            if (i && (v[i - 1] < level) !== (x < level)) {
                found[x < level ? 'down' : 'up'].push(time[i]);
            }
        });
        return found;
    };
    return Object.assign(answer, {edges, measured: (name) => Number(new RegExp(`^${name}\\s*=\\s*(\\S+)`, 'm').exec(answer.info)[1])});
};
const near = (a, b, part) => assert.ok(Math.abs(a / b - 1) < part, `${a} is not ${b}`);
const last = (list) => list.at(-1) - list.at(-2);

test('the TL494 has its frequency, takes turns, and obeys the dead-time control', async() => {
    const a = await run(pair);
    near(last(a.edges('v(ct)', 1.5).up), 10e3 * 10e-9 / 1.1, 0.02);
    const [one, two] = ['v(c1)', 'v(c2)'].map((n) => a.edges(n, 6));
    // The end of a pulse is the end of the sawtooth; its beginning moves with the control.
    near(last(one.up), 2 * 10e3 * 10e-9 / 1.1, 0.02);
    assert.ok(one.down.length > 3 && two.down.length > 3);
    // The transistors never conduct at the same time.
    const both = a.values('v(c1)').filter((v, i) => v < 6 && a.values('v(c2)')[i] < 6);
    assert.equal(both.length, 0);
    // The output control at ground gives both the same pulses.
    const together = (await run(pair.replace(/part LABEL - 26 10 0 ref/, 'part LABEL - 26 10 0 gnd'))).edges('v(c1)', 6);
    near(last(together.up), 10e3 * 10e-9 / 1.1, 0.02);
});

test('the converter with the TL494 regulates, also with another load', async() => {
    near((await run(buck)).measured('vout'), 5, 0.01);
    near((await run(buck.replace(/(part R RL \S+ \S+ 1) 5/, '$1 10'))).measured('vout'), 5, 0.01);
});

test('the SG3525A has its frequency, dead time and soft start', async() => {
    const a = await run(outputs);
    near(last(a.edges('v(ct)', 2).up), 4.7e-9 * (7e3 + 141), 0.05);
    const [one, two] = ['v(a)', 'v(b)'].map((n) => a.edges(n, 7));
    const length = ({up, down}, i) => down[i] - up[i];
    assert.ok(length(one, 0) < 0.7 * length(one, 4), 'the first pulses are short');
    const gap = two.up.find((t) => t > one.down[4]) - one.down[4];
    assert.ok(gap > 1e-6, String(gap));
    const off = await run(outputs.replace('spice', 'part LABEL - 25 13 0 vcc\nspice'));
    assert.equal(off.edges('v(a)', 7).up.length, 0);
});

test('the voltage at COMP sets the current of the motor', async() => {
    const slow = (await run(motor.replace(/(part V VC \S+ \S+ 0) 2.2/, '$1 1.5'))).measured('current');
    const fast = (await run(motor)).measured('current');
    near(slow, 0.62, 0.05);
    near(fast, 1.17, 0.05);
});

test('both controllers have 16 pins in the same places', () => {
    const [a, b] = ['TL494', 'SG3525A'].map((value) => S.pinsOf({type: 'PWM', value, x: 20, y: 11, turn: 0}));
    assert.equal(a.length, 16);
    assert.deepEqual(a, b);
});
