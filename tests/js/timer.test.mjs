// Tests of the 555 timer with the circuits in samples/parts/timer-555.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load, simulate} from './load.mjs';

const S = load('schematic');
const sample = readFileSync(new URL('../../samples/parts/timer-555.md', import.meta.url), 'utf8');
const [oscillator, pulse, led, pwm, schmitt] = Array.from(sample.matchAll(/<pre class="ngspice-draw">\n([^]*?)\n<\/pre>/g), (m) => m[1]);
const run = async(drawing) => {
    const {netlist, problems} = S.netlist(S.parse(drawing), true);
    assert.deepEqual(problems, []);
    const answer = await simulate(netlist);
    return Object.assign(answer, {measured: (name) => Number(new RegExp(`^${name}\\s*=\\s*(\\S+)`, 'm').exec(answer.info)[1])});
};
const near = (a, b, part) => assert.ok(Math.abs(a / b - 1) < part, `${a} is not ${b}`);

test('the times are those of the formulas', async() => {
    const first = await run(oscillator);
    near(first.measured('period'), 0.693 * 21e3 * 100e-9, 0.06);
    near(first.measured('high'), 0.693 * 11e3 * 100e-9, 0.06);
    near((await run(pulse)).measured('width'), 1.1 * 10e3 * 100e-9, 0.03);
    near((await run(led)).measured('period'), 0.693 * 146e3 * 4.7e-6, 0.08);
});

test('the output has no ripple from the integration', async() => {
    const out = (await run(oscillator)).values('v(out)');
    const steps = out.slice(1).map((v, i) => v - out[i]);
    const turns = steps.filter((s, i) => i && s * steps[i - 1] < 0 && Math.min(Math.abs(s), Math.abs(steps[i - 1])) > 0.02);
    assert.ok(turns.length < 10, String(turns.length));
});

test('the control voltage changes the width of the pulses', async() => {
    const a = await run(pwm);
    const [time, out] = [a.values('time'), a.values('v(out)')];
    const widths = [];
    let up = 0;
    out.forEach((v, i) => {
        if (i && out[i - 1] < 6 && v >= 6) {
            up = time[i];
        } else if (i && out[i - 1] >= 6 && v < 6) {
            widths.push(time[i] - up);
        }
    });
    assert.equal(widths.length, 10);
    assert.ok(Math.max(...widths) > 3 * Math.min(...widths), widths.join());
});

test('trigger and threshold together have hysteresis', async() => {
    const a = await run(schmitt);
    near(a.measured('vhigh'), 8, 0.05);
    near(a.measured('vlow'), 4, 0.2);
});

test('reset holds the output low, and only some pins can stay open', async() => {
    const held = oscillator.replace('wire 19 6 21 7 h', 'part GND - 21 7 0').replace(/^spice .*\n/gm, '');
    assert.ok(Math.max(...(await run(held)).values('v(out)').slice(100)) < 0.5);
    const {problems} = S.netlist(S.parse(oscillator.replace('wire 19 6 21 7 h\n', '')), true);
    assert.deepEqual(problems, [['openpin', 'XT1']]);
    assert.deepEqual(S.netlist(S.parse(oscillator.replace(/^part C C2.*\n/m, '')), true).problems, []);
    assert.ok(S.netlist(S.parse(oscillator.replace('UA555', 'XX')), true).problems.some(([key]) => key === 'badvalue'));
});
