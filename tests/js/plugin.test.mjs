// Tests of the drawings, the plot commands and ngspice itself. Run: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, simulate} from './load.mjs';
import {Simulation} from '../../vendor/ngspice/engine.js';

const S = load('schematic');
const P = load('plots');
const N = load('numbers');
const C = load('csv');
const L = load('log');
const H = load('highlight');
const X = load('special');

const DIVIDER = `part V V1 5 8 0 12
part GND - 5 12 0
part LABEL - 14 8 0 out
part R R1 9 6 0 1k
part R R2 14 10 1 2k
wire 5 10 5 12 h
wire 5 6 7 6 h
wire 11 6 14 8 h
wire 14 12 5 12 h
.op`;

const near = (value, expected, tolerance) => assert.ok(Math.abs(value - expected) <= tolerance, `${value} is not ${expected}`);

test('a drawing keeps its text', () => {
    assert.equal(S.serialize(S.parse(DIVIDER)), DIVIDER);
});

test('a drawn voltage divider gives 8 V', async() => {
    const {netlist, problems} = S.netlist(S.parse(DIVIDER));
    assert.deepEqual(problems, []);
    near((await simulate(netlist)).value('v(out)'), 8, 1e-6);
});

test('an RC circuit follows the theory', async() => {
    const {values} = await simulate('RC\nV1 in 0 PULSE(0 5 0 1n 1n 10m 20m)\nR1 in out 1k\nC1 out 0 1u\n.tran 10u 5m 0 10u\n.end');
    const time = values('time');
    const out = values('v(out)');
    time.forEach((t, i) => near(out[i], 5 * (1 - Math.exp(-t / 1e-3)), 5e-3));
});

test('an inverting amplifier with an op-amp gives -5 V', async() => {
    const {netlist, problems} = S.netlist(S.parse(`part OPAMP XU1 20 10 0 15
part GND - 17 11 0
part V V1 5 11 0 0.5
part GND - 5 13 0
part R R1 10 9 0 1k
part R R2 20 5 0 10k
part LABEL - 23 10 0 out
wire 5 9 8 9
wire 12 9 17 9
wire 17 9 18 5 v
wire 22 5 23 10
.op`));
    assert.deepEqual(problems, []);
    near((await simulate(netlist)).value('v(out)'), -5, 5e-3);
});

test('mistakes in a drawing are found', () => {
    const problems = (text) => S.netlist(S.parse(text)).problems.map((p) => p[0]);
    assert.deepEqual(problems('.op'), ['noparts']);
    assert.ok(problems(DIVIDER.replace(/^part GND.*\n/m, '')).includes('noground'));
    assert.ok(problems(DIVIDER.replace('wire 5 6 7 6 h\n', '')).includes('openpin'));
    assert.ok(problems(DIVIDER.replace('0 1k', '0 1k V=8')).includes('badvalue'));
    assert.ok(problems(DIVIDER.replace('R R2', 'R V9')).includes('badname'));
});

test('extra SPICE lines are left out unless asked for', () => {
    const circuit = S.parse(`spice .meas tran top MAX v(out)\nspice plot v(out)\n${DIVIDER}`);
    assert.ok(!/meas|plot/.test(S.netlist(circuit).netlist));
    assert.match(S.netlist(circuit, true).netlist, /\n\.meas tran top MAX v\(out\)\n\.plot v\(out\)\n/);
});

test('numbers are read as people write them', () => {
    Object.entries({'4,7k': 4700, '10 \u00b5F': 1e-5, '1M': 1e6, '1meg': 1e6, '100n': 1e-7, '330 ohm': 330})
        .forEach(([text, number]) => near(S.spiceNumber(S.cleanNumber(text)), number, number * 1e-9));
});

test('plot commands are read, and unsafe ones refused', () => {
    const read = (line) => P.read(`Title\n${line}\n.end`);
    assert.deepEqual(read('plot v(in) - v(out) i(v1)').plots[0].expressions, ['v(in) - v(out)', 'i(v1)']);
    const plot = read('.plot tran v(out) vs v(in) title "Curve" xlimit 0 5').plots[0];
    assert.deepEqual([plot.vs, plot.title, plot.xlimit], ['v(in)', 'Curve', ['0', '5']]);
    ['plot', 'plot v(a', 'plot v(a);quit', 'plot `ls`'].forEach((line) => assert.equal(read(line).wrong.length, 1, line));
    assert.equal(P.read('Plot of a circuit\n.op').plots.length, 0);
});

test('plots get the right unit', () => {
    Object.entries({'v(in)-v(out)': 'V', '-v(a)*i(v1)': 'W', 'v(a)/i(v1)': '\u03a9', 'i(v1)': 'A', 'db(v(out))': 'dB',
        'ph(v(out))': '\u00b0', 'v(out)/v(in)': ''}).forEach(([expression, unit]) => assert.equal(P.unitOf(expression), unit, expression));
});

test('numbers get a prefix and the decimal separator of the language', () => {
    assert.deepEqual([N.withUnit(0.0025, 'A'), N.withUnit(1e5, ''), N.withUnit(-0.8365, 'V'), N.withUnit(0, 'V')],
        ['2.5 mA', '100 k', '-836.5 mV', '0 V']);
    assert.deepEqual([N.full(-0.36, '\u00b0'), N.full(0.001, ''), N.full(0.123456789, 'V', 6)], ['-0.36 \u00b0', '0.001', '123.457 mV']);
    N.setDecimal(',');
    assert.equal(N.withUnit(1500, 'Hz'), '1,5 kHz');
    N.setDecimal('.');
});

test('a CSV file opens in a spreadsheet of any language', () => {
    const columns = [{name: 'time', unit: 's', values: [0, 1e-6]}, {name: '-i(v1)', unit: 'A', values: [0.1 + 0.2, null]},
        {name: 'v(a) (dB)', unit: 'dB', values: [-3.5, 1]}, {name: 'max(v(a),v(b))', unit: '', values: [1, 2]}];
    assert.equal(C.write(columns, '.', ','),
        'time (s),(-i(v1)) (A),v(a) (dB),"max(v(a),v(b))"\r\n0,0.3,-3.5,1\r\n0.000001,,1,2\r\n');
    assert.equal(C.write(columns, ',', ';').split('\r\n')[1], '0;0,3;-3,5;1');
    assert.equal(C.write(columns, ',', ',').split('\r\n')[1], '0;0,3;-3,5;1');
});

test('the log keeps the words of ngspice, without its prompts', () => {
    const info = 'ngspice 1 -> ngspice 2 -> \nNote: No compatibility mode selected!\n\n\nCircuit: rc\n\n' +
        "ngspice 3 -> Doing analysis\nWarning: no such vector ngplot0.\n  could not find a valid modelname\n" +
        'ngspice 4 -> binary raw file "out.raw"\n';
    assert.equal(L.tidy(info, 'ngspice-45.2'),
        'ngspice-45.2\n\nCircuit: rc\n\nDoing analysis\n  could not find a valid modelname\n');
});

test('the results of .tf, .sens, .pz, .noise and .disto are read', async() => {
    const [divider, out] = ['x\nV1 in 0 10\nR1 in out 1k\nR2 out 0 3k\n', '\n.end'];
    const tf = `${divider}.tf v( out ) V1${out}`;
    const rows = X.transfer(tf, (await simulate(tf)).result.data);
    assert.deepEqual(rows.map((r) => [r.name || r.key, r.unit]), [['v(out)/V1', ''], ['inputresistance', '\u03a9'], ['outputresistance', '\u03a9']]);
    [0.75, 4000, 750].forEach((value, i) => near(rows[i].value, value, value * 1e-6));

    const sens = `${divider}.sens v(out)${out}`;
    const parts = X.sensitivities(sens, (await simulate(sens)).result.data);
    assert.deepEqual(parts.map((s) => [s.name, s.unit]), [['r1', 'V/\u03a9'], ['r2', 'V/\u03a9'], ['v1', '']]);
    near(parts[0].values[0], -10 * 3000 / 4000 ** 2, 1e-8);

    const rlc = 'x\nV1 in 0 DC 0 AC 1\nR1 in a 100\nL1 a out 10m\nC1 out 0 1u\n';
    const poles = X.poles((await simulate(`${rlc}.pz in 0 out 0 vol pz${out}`)).result.data);
    assert.deepEqual(poles.map((p) => p.name), ['pole(1)', 'pole(2)']);
    near(poles[0].real, -5000, 0.01);
    near(poles[0].hertz, 1591.55, 0.01);

    // The noise of an RC filter depends only on C: the root of kT/C.
    const noise = `x\nV1 in 0 DC 0 AC 1\nR1 in out 10k\nC1 out 0 1n\n.noise v(out) V1 dec 20 1 100meg${out}`;
    const total = (await simulate(noise, X.totals(noise))).result.data.find((d) => /ngplot0/.test(d.name)).values[0];
    near(total, Math.sqrt(1.380649e-23 * 300.15 / 1e-9), 2e-8);

    assert.equal(X.harmonics('x\n.disto dec 5 1k 1meg', []).length, 2);
    assert.equal(X.harmonics('x\n.disto dec 5 1k 1meg 0.9', []).length, 3);
    assert.equal(X.kindOf('x\n.op\n* .noise v(out) V1'), '');
});

test('accents do not stop ngspice', async() => {
    const {netlist, plots} = P.read('Divisor de tens\u00e3o\nV1 a 0 1\nR1 a sa\u00edda 1k\nC1 sa\u00edda 0 10\u00b5\nplot v(sa\u00edda) title "Sa\u00edda"\n.op\n.end');
    assert.equal(netlist, 'Divisor de tensao\nV1 a 0 1\nR1 a saida 1k\nC1 saida 0 10u\n*\n.op\n.end');
    assert.deepEqual([plots[0].expressions, plots[0].title], [['v(saida)'], 'Sa\u00edda']);
    near((await simulate(netlist, plots[0].expressions)).value('v(saida)'), 1, 1e-6);
});

test('a netlist is split into kinds, and stays the same text', () => {
    const kinds = (lines) => {
        const text = `R1 is a title\n${lines}`;
        const list = H.tokens(text);
        assert.equal(list.map((t) => t[1]).join(''), text);
        assert.deepEqual(list[0], ['title', 'R1 is a title']);
        return list.slice(1).filter(([kind]) => kind).map(([kind, piece]) => `${kind}:${piece}`).join(' ');
    };
    Object.entries({
        'R1 1 out- 4.7k ; load': 'part:R1 node:1 node:out- number:4.7k comment:; load',
        'V1 in 0 DC 1 SIN(0 5 1e3)': 'part:V1 node:in node:0 keyword:DC number:1 function:SIN number:0 number:5 number:1e3',
        'D1 a 0 1N4148': 'part:D1 node:a node:0 model:1N4148',
        '.model 1N4148 D(IS=2.5n)': 'command:.model model:1N4148 function:D param:IS number:2.5n',
        'Q1 c b e bc547 2': 'part:Q1 node:c node:b node:e model:bc547 number:2',
        'Q1 c b e s bc547': 'part:Q1 node:c node:b node:e node:s model:bc547',
        'X1 a b\n* note\n+ c amp gain = 2': 'part:X1 node:a node:b comment:* note keyword:+ node:c model:amp param:gain number:2',
        "E1 out 0 VOL='2*v(in,0)'": 'part:E1 node:out node:0 param:VOL number:2 function:v node:in node:0',
        'E1 out 0 in 0 10': 'part:E1 node:out node:0 node:in node:0 number:10',
        'F1 out 0 V1 5 $ gain': 'part:F1 node:out node:0 part:V1 number:5 comment:$ gain',
        'A1 [a ~b] y gate': 'part:A1 node:a node:~b node:y model:gate',
        'U1 INV DPWR DGND $D_HI y D0 IO': 'part:U1 keyword:INV',
        'A2 n1 clk null null q ff $ note': 'part:A2 node:n1 node:clk node:null node:null node:q model:ff comment:$ note',
        'K1 L1 L2 0.99// tight': 'part:K1 part:L1 part:L2 number:0.99 comment:// tight',
        '.tran 10u 5m uic': 'command:.tran number:10u number:5m keyword:uic',
        'plot i(v1) title "a ; b"': 'command:plot function:i part:v1 string:"a ; b"',
        '# old': 'comment:# old',
    }).forEach(([line, expected]) => assert.equal(kinds(line), expected, line));
    assert.deepEqual(H.tokens(''), []);
    // The extra lines of a board have no title.
    assert.deepEqual(H.tokens('.temp 50\n+ 60', false).slice(0, 2), [['command', '.temp'], ['', ' ']]);
    assert.deepEqual(H.tokens('\n\nTitle').at(-1), ['title', 'Title']);
});

test('ngspice counts the lines as the person sees them', async() => {
    const {netlist, plots} = P.read('Lines\nV1 in 0\nplot v(in)\n+ 5\n* note\n\nQ1 in in 0 nomodel\n.op\n.end\n');
    assert.equal(plots.length, 1);
    assert.match((await simulate(netlist).catch((e) => ({info: String(e)}))).info, /Error on line 7 /);
});

test('an error in an expression gives the line that the person sees', async() => {
    // This error ends ngspice, so it needs an engine of its own.
    const sim = new Simulation();
    await sim.start();
    sim.setNetList('Lines\nV1 a 0 1\n* note\nR1 a 0 {nope}\n.op\n.end\n');
    await assert.rejects(sim.runSim());
    assert.match(sim.getInfo(), /netlist line no\. 4\b/i);
});

test('the frequency of the carrier comes first in SFFM', async() => {
    const {values} = await simulate('FM\nV1 out 0 SFFM(0 1 10k 5 500)\nR1 out 0 1k\n.tran 1u 4m 0 1u\n.end');
    const time = values('time');
    const out = values('v(out)');
    time.forEach((t, i) => near(out[i], Math.sin(2 * Math.PI * 1e4 * t + 5 * Math.sin(2 * Math.PI * 500 * t)), 1e-6));
});

const NAND = 'Gates\n.param vcc=5\nV1 a 0 PULSE(0 5 1u 1n 1n 2u 4u)\nA1 [a a] d1 gate\nA2 [d1 d1] d2 gate\n'
    + '.model gate d_nand(rise_delay=10n fall_delay=10n)\n';

test('ngspice puts interfaces between analog and digital parts', async() => {
    const {result, errors, values} = await simulate(`${NAND}R1 d2 0 10k\n.tran 10n 8u\n.end`);
    assert.deepEqual(errors, []);
    assert.ok(!result.variableNames.some((name) => name.includes('auto_')));
    const [time, out] = [values('time'), values('v(d2)')];
    const at = (t) => out[time.findIndex((x) => x >= t)];
    [[0.5e-6, 0], [2e-6, 5], [4e-6, 0], [6e-6, 5]].forEach(([t, v]) => near(at(t), v, 0.01));
});

test('digital nodes have the time points of the analog ones', async() => {
    const {values, info, errors} = await simulate(`${NAND}.meas tran rise WHEN v(d2)=0.5 RISE=1\n.tran 10n 8u\n.end`,
        ['d1', 'v(d2)*v(a)', 'd1+d2']);
    assert.deepEqual(errors, []);
    const [time, first, product, sum] = ['time', 'v(ngplot0)', 'v(ngplot1)', 'v(ngplot2)'].map(values);
    const at = (list, t) => list[time.findIndex((x) => x >= t)];
    [[0.5e-6, 1, 0], [2e-6, 0, 5], [4e-6, 1, 0], [6e-6, 0, 5]].forEach(([t, d1, both]) => {
        near(at(first, t), d1, 1e-9);
        near(at(product, t), both, 1e-6);
        near(at(sum, t), 1, 1e-9);
    });
    near(+/^rise\s+=\s+(\S+)/m.exec(info)[1], 1.02e-6, 2e-8);
});

test('PSpice mode is only for circuits with digital PSpice parts', async() => {
    // "$" begins a comment, but not in PSpice mode.
    const plain = 'Comment\nV1 a 0 3 $ note\nR1 a 0 1k\n.op\n.end';
    const digital = '74\n.param vcc=5\nV1 a 0 0\nX1 a y INVERTER\nR1 y 0 10k\n'
        + '.subckt INVERTER A Y optional: DPWR=$G_DPWR DGND=$G_DGND params: MNTYMXDLY=0 IO_LEVEL=0\nU1\n+ INV DPWR DGND A Y D1 IO_STD\n'
        + '.model D1 UGATE(TPLHTY=9n TPHLTY=9n)\n.ends\n.tran 1n 1u\n.end';
    const one = await simulate(digital);
    near(one.value('v(y)'), 5, 0.01);
    assert.match(one.info, /Compatibility modes selected/);
    const two = await simulate(plain);
    near(two.value('v(a)'), 3, 1e-9);
    assert.match(two.info, /No compatibility mode/);
    // The U part of SPICE, a line of resistors and capacitors, is not a digital part.
    assert.match((await simulate('Line\nV1 a 0 1\nU1 a b 0 line L=1\nR1 b 0 1k\n.model line URC(RPERL=1k CPERL=1p)\n.op\n.end')).info,
        /No compatibility mode/);
});

// A drawing with a voltage source at "in" and a chip whose pins have node names.
const chip = (value, nodes, rest = '.op') => {
    const part = {type: 'IC', name: 'XIC1', x: 20, y: 10, turn: 0, mirror: false, value};
    return ['part V V1 4 10 0 5', 'part GND - 4 12 0', 'part LABEL - 4 8 0 in', `part IC XIC1 20 10 0 ${value}`,
        ...S.pinsOf(part).map(([x, y], i) => (nodes[i] ? `part LABEL - ${x} ${y} 0 ${nodes[i]}` : '')), rest].join('\n');
};
const drawn = (text) => S.netlist(S.parse(text), true);

test('a chip on a board gives voltages', async() => {
    const {netlist, problems} = drawn(chip('74HC04', ['in', 'out']));
    assert.deepEqual(problems, []);
    near((await simulate(netlist)).value('v(out)'), 0, 1e-6);
    near((await simulate(drawn(chip('74HC08 4', ['in', 'in', 'out'], 'spice .param vcc=3.3\n.op')).netlist)).value('v(out)'), 3.3, 1e-6);
});

test('a chip has the pins of the real one', () => {
    const numbers = (value) => load('logic').find(value).pins.map((p) => p.number).join(' ');
    assert.equal(numbers('74HC00 3'), '9 10 8');
    assert.equal(numbers('74hc02'), '2 3 1');
    // Inputs on the left and outputs on the right, by number.
    const part = {type: 'IC', x: 0, y: 0, turn: 0, mirror: false, value: '74HC10'};
    assert.deepEqual(S.pinsOf(part), [[-2, -1], [-2, 0], [-2, 1], [2, 0]]);
});

test('open and unknown chips are refused', () => {
    assert.deepEqual(drawn(chip('74HC00', ['in', '', 'out'])).problems, [['openpin', 'XIC1']]);
    assert.deepEqual(drawn(chip('74HC74', ['in', 'in', 'in', 'in', 'q'])).problems, []);
    ['74XX00', '74HC00 9', '74HC00 1 R9 in 0 1', 'constructor'].forEach((value) =>
        assert.deepEqual(drawn(`part V V1 4 10 0 5\npart GND - 4 12 0\npart IC XIC1 20 10 0 ${value}\n.op`).problems.pop(),
            ['badvalue', 'XIC1'], value));
});

test('wires stay on inputs and outputs when a chip gets another model', () => {
    const circuit = S.parse('part IC XIC1 20 10 0 74HC00\nwire 10 9 18 9 h\nwire 22 10 30 10 h\n.op');
    S.change(circuit, circuit.parts[0], {value: '74HC74'});
    const pins = S.pinsOf(circuit.parts[0]);
    assert.deepEqual(circuit.wires.map((w) => [w.b, w.a]), [[pins[0], [10, 9]], [[30, 10], pins[4]]]);
    S.change(circuit, circuit.parts[0], {value: '74HC04'});
    assert.deepEqual(S.pinsOf(circuit.parts[0]), [circuit.wires[0].b, circuit.wires[1].a]);
});

test('a netlist gets the subcircuits of the chips that it names', () => {
    const {complete} = load('logic');
    const count = (text) => (complete(text).match(/^\.subckt/gim) || []).length;
    assert.equal(count('t\nX1 a b\n+ y 74hc00 m=1 ; note\nX2 y z 74LS04\n.op\n.end\n'), 2);
    assert.equal(count('t\nX1 a b y 74HC00\n.subckt 74HC00 a b y\n.ends\n.end'), 1);
    const text = 't\nX1 a y other\n* X2 a b y 74HC00\n.end\n';
    assert.equal(complete(text), text);
    // The lines of the person keep their numbers.
    assert.ok(complete('t\nX1 a y 74HC04\n.op\n.end\n').startsWith('t\nX1 a y 74HC04\n.op\n.subckt 74HC04'));
});
