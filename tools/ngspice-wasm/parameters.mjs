// Writes the tables of model parameters in vendor/ngspice/parameters. Names, texts and defaults come from ngspice itself: from
// its commands devhelp and showmod, and for the XSPICE blocks from their ifspec.ifs files. parameters.txt adds better texts,
// Portuguese, units and examples.
//
// node tools/ngspice-wasm/parameters.mjs FOLDER_OF_THE_NGSPICE_SOURCE
//
// Afterwards raise VERSION in amd/src/parameters.js.
import {readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync} from 'node:fs';
import {load, simulate} from '../../tests/js/load.mjs';

const source = process.argv[2];
const out = new URL('../../vendor/ngspice/parameters/', import.meta.url);
const Devices = load('devices');
const {LEVELS} = load('parameters');

// 1. parameters.txt
const texts = {};
const parts = {};
const units = {};
const examples = {};
let at = '';
let names = [];
for (const line of readFileSync(new URL('parameters.txt', import.meta.url), 'utf8').split('\n')) {
    if (!line || line.startsWith('# ')) {
        continue;
    }
    if (line[0] === '@') {
        at = line.slice(1).toLowerCase();
        parts[at] = [];
    } else if (line[0] === '=') {
        at = '=';
        names = line.slice(1).split(' ');
    } else if (line[0] === '+') {
        const [name, ...pairs] = line.slice(1).split(' ');
        examples[name] = Object.fromEntries(pairs.map((p) => p.toLowerCase().split('=')));
    } else if (at === '=') {
        const [unit, list] = line.split(': ');
        names.forEach((n) => list.split(' ').forEach((p) => {
            units[`${n} ${p}`] = unit;
        }));
    } else if (at) {
        const [name, unit, value, example, en, pt] = line.split('|');
        parts[at].push([name, en, pt, unit, value === '\u2013' ? '' : value, example]);
    } else {
        const [raw, en, pt] = line.split('|');
        texts[raw] = [en, pt];
    }
}
const capital = (text) => text.replace(/^[a-z](?![\w]*\d)/, (c) => c.toUpperCase());
const describe = (raw, name) => {
    const clean = raw.replace(/\s+/g, ' ').trim().replace(/^n\.a\.$/, '');
    const own = texts[name === 'quasimod' ? name : clean.toLowerCase()];
    const step = /^(\w+) ([12]\. )?temperature coefficient$/.exec(clean);
    if (own) {
        return [own[0] || clean, own[1]].map(capital);
    }
    if (step) {
        const second = step[2] === '2. ';
        return step[2] ? [`${second ? 'Second' : 'First'} order temperature coefficient of ${step[1]}`,
            `Coeficiente de temperatura de ${second ? 2 : 1}\u00aa ordem de ${step[1]}`] :
            [`Temperature coefficient of ${step[1]}`, `Coeficiente de temperatura de ${step[1]}`];
    }
    return [capital(clean), ''];
};

// 2. devhelp: which parameters a model has.
const control = async(before, lines) => {
    const run = await simulate(`t\nV1 a 0 0.1\nRa a 0 1k\n${before}\n.op\n.control\nop\n${lines.join('\n')}\n.endc\n.end`);
    return run.info;
};
const help = async(device) => {
    const [model, own] = (await control('', [`devhelp -type -flags ${device}`])).split('Instance Parameters');
    const read = (text) => text.split('\n').filter((l) => /^\d+\t/.test(l)).map((l) => l.split('\t').map((c) => c.trim()))
        .filter((c) => c[2] !== 'out' && ['real', 'integer'].includes(c[3]) && c[1] !== 'vdmos').map((c) => ({id: c[0], name: c[1], text: c[5] || ''}));
    // Two names with one number are the same parameter.
    const join = (list) => list.reduce((all, p) => {
        const same = all.find((q) => q.id === p.id);
        if (same) {
            same.names.push(p.name);
        } else {
            all.push({id: p.id, names: [p.name], text: p.text});
        }
        return all;
    }, []);
    return {model: join(read(model)), own: join(read(own))};
};

// 3. showmod: the values without any in the netlist.
const defaults = async(device, line, model) => {
    const text = await control(`VG g 0 0.1\n${line}\n${model}`, ['echo @@', `showmod ${line.split(' ')[0]}`, 'echo @@']);
    const found = {};
    (text.split('@@')[1] || '').split('\n').forEach((l) => {
        const m = /^\s*(\S+)\s+([-+\d.e]+)\s*$/.exec(l);
        if (m) {
            found[m[1]] = m[2].replace(/e([-+])0?(\d)/, (all, sign, d) => `e${sign === '-' ? '-' : ''}${d}`);
        }
    });
    if (!Object.keys(found).length && !/^(sw|csw)$/.test(device)) {
        throw new Error(`${line}: no values\n${text.slice(-500)}`);
    }
    return found;
};

// devhelp also lists some values that can be read but not set. line and model as for showmod.
const settable = async(names, line, model) => {
    const text = /\)$/.test(model) ? model.slice(0, -1) : `${model}(`;
    const good = await simulate(`t\nV1 a 0 0\nVG g 0 0\nRa a 0 1k\n${line}\n${text} ${names.map((n) => `${n}=1`).join(' ')})\n.op\n.end`)
        .then(({errors}) => !errors.some((e) => /valid modelname|unrecognized parameter/i.test(e) &&
            !/\(([np]mos|[np]mf|version)\)/.test(e)), () => false);
    if (good) {
        return names;
    }
    if (names.length === 1) {
        process.stdout.write(`${model}: ${names[0]} can not be set\n`);
        return [];
    }
    const half = names.length >> 1;
    return (await settable(names.slice(0, half), line, model)).concat(await settable(names.slice(half), line, model));
};

// ngspice shows 0 for some limits that do not exist, and for values that are not there.
const NOLIMIT = {bjt: ['vaf', 'var', 'ikf', 'ikr', 'irb', 'vtf'], d: ['bv', 'ikf', 'ikr', 'ikp'], vdmos: ['id_max']};
const MISSING = {r: ['rsh', 'r'], c: ['cap', 'cj', 'di', 'thick'], l: ['ind', 'csect', 'dia', 'length', 'nt'],
    soi3: ['vto', 'nsub', 'tb'], ltra: ['r', 'l', 'c', 'len'], txl: ['r', 'l', 'g', 'c', 'length']};
const FIXED = {sw: {vt: '0', vh: '0', ron: '1', roff: '1e12'}, csw: {it: '0', ih: '0', ron: '1', roff: '1e12'}, bjt: {rbm: 'RB'},
    r: {m: '1', scale: '1'}, c: {m: '1', scale: '1'}, l: {m: '1', scale: '1'}};

const count = [];
const save = (file, content) => {
    const list = Array.isArray(content) ? `[\n${content.map((r) => JSON.stringify(r)).join(',\n')}\n]\n` :
        `{\n${Object.keys(content).map((k) => `"${k}": [\n${content[k].map((r) => JSON.stringify(r)).join(',\n')}\n]`).join(',\n')}\n}\n`;
    writeFileSync(new URL(`${file}.json`, out), list);
    count.push(`${file} ${Array.isArray(content) ? content.length : Object.keys(content).length}`);
};

// own: the parameters of the part itself that the board accepts.
const table = async(file, device, own, lines) => {
    const {model: every, own: all} = await help(device);
    const can = new Set(await settable(every.flatMap((p) => p.names), ...lines[0]));
    const model = every.map((p) => Object.assign(p, {names: p.names.filter((n) => can.has(n))})).filter((p) => p.names.length);
    const values = [];
    for (const [line, text] of lines) {
        values.push(await defaults(file, line, text));
    }
    const has = new Set(model.flatMap((p) => p.names));
    const list = model.concat(all.filter((p) => own.includes(p.names[0]) && !p.names.some((n) => has.has(n))));
    save(file, list.map((p) => {
        const [first] = p.names;
        const value = values.map((v) => {
            const shown = (FIXED[file] || {})[first] || p.names.map((n) => v[n]).find((x) => x !== undefined);
            if (/^t(nom|ref)$/.test(first)) {
                return '27';
            }
            if ((MISSING[file] || []).includes(first)) {
                return '';
            }
            return shown === '1e99' || (NOLIMIT[file] || []).includes(first) ? '\u221e' : shown || '';
        });
        const pick = (from) => p.names.map((n) => from(n)).find((x) => x) || '';
        return [p.names.map((n) => n.toUpperCase()).join(' '), ...describe(p.text, first), pick((n) => units[`${file} ${n}`]),
            value.length > 1 && value[0] !== value[1] ? value : value[0], pick((n) => (examples[file] || {})[n])];
    }));
};

mkdirSync(out, {recursive: true});
const RCL = ['ac', 'temp', 'dtemp', 'w', 'l', 'm', 'scale', 'ic', 'nt'];
await table('r', 'resistor', RCL, [['R1 a 0 1k m', '.model m R']]);
await table('c', 'capacitor', RCL, [['C1 a 0 1u m', '.model m C']]);
await table('l', 'inductor', RCL, [['L1 a l 1m m\nR2 l 0 1', '.model m L']]);
await table('d', 'diode', [], [['D1 a 0 m', '.model m D']]);
await table('vdmos', 'vdmos', [], [['M1 a g 0 m', '.model m VDMOS NCHAN'], ['M1 a g 0 m', '.model m VDMOS PCHAN']]);
await table('sw', 'switch', [], [['S1 a 0 g 0 m', '.model m SW']]);
await table('csw', 'cswitch', [], [['W1 a 0 VG m', '.model m CSW']]);
await table('urc', 'urc', ['l', 'n'], [['U1 a g 0 m L=1', '.model m URC']]);
await table('ltra', 'ltra', [], [['O1 a 0 g 0 m', '.model m LTRA(R=0.1 L=250n C=100p LEN=10)']]);
await table('txl', 'transline', [], [['Y1 a 0 g 0 m', '.model m TXL(R=0.1 L=250n G=0 C=100p LENGTH=10)']]);
const DEVICE = {mesa: 'mesa', mes: 'mes'};
for (const [n, p, line] of [['NMOS4', 'PMOS4', 'M1 a g 0 0'], ['NPN', 'PNP', 'Q1 a g 0'], ['NJF', 'PJF', 'J1 a g 0'],
    ['NMF', 'PMF', 'Z1 a g 0']]) {
    const done = new Set();
    for (const {key, text} of Devices.levels(n)) {
        const file = LEVELS[n][key];
        if (done.has(file)) {
            continue;
        }
        done.add(file);
        const mos = n === 'NMOS4';
        const level = (text.match(/(LEVEL|VERSION)=\S+/g) || []).join(' ');
        const size = mos ? ' W=20u L=2u' : '';
        const lines = [n, p].filter((type) => Devices.levels(type).some((l) => l.key === key)).map((type) => {
            const kind = type.replace('4', '');
            const flag = type === 'PMF' && Number(key) > 4 ? ' PHFET=1' : '';
            const soi = file === 'soi3' ? ` TB=0.3u NSUB=1e17 VTO=1${kind === 'PMOS' ? ' PSOI=1' : ''}` : '';
            return [`${line}${file === 'soi3' ? ' 0 0' : ''} m${size}`, `.model m ${kind}(${level}${flag}${soi})`];
        });
        await table(file, DEVICE[file] || file, mos || n === 'NMF' && key !== '1' ? ['w', 'l'] : [], lines);
    }
}
Object.keys(parts).forEach((name) => save(name, parts[name]));

// 4. The XSPICE blocks.
const words = (text) => Array.from(text.matchAll(/"((?:[^"\\]|\\.)*)"|\[[^\]]*\]|\S+/g),
    (m) => (m[1] === undefined ? m[0] : m[1].replace(/\s+/g, ' ').trim()));
const blocks = {};
const icm = `${source}/src/xspice/icm`;
const folders = (path) => readdirSync(path).map((f) => `${path}/${f}`).filter((f) => statSync(f).isDirectory());
for (const path of folders(icm).flatMap(folders).map((f) => `${f}/ifspec.ifs`).filter(existsSync)) {
    const text = readFileSync(path, 'latin1').replace(/\/\*[^]*?\*\//g, '');
    const name = /Spice_Model_Name:\s*(\S+)/.exec(text)[1].toLowerCase();
    if (!Devices.BLOCKS[name]) {
        continue;
    }
    blocks[name] = text.split('PARAMETER_TABLE:').slice(1).flatMap((part) => {
        const body = part.split(/STATIC_VAR_TABLE:|PORT_TABLE:/)[0];
        const row = (key) => words((new RegExp(`${key}:([^]*?)(?=\\n\\s*[A-Z]\\w+:|$)`).exec(body) || [])[1] || '');
        const [ids, about, types, values] = ['Parameter_Name', 'Description', 'Data_Type', 'Default_Value'].map(row);
        if ([about, types, values].some((l) => l.length !== ids.length)) {
            throw new Error(path);
        }
        // Texts such as names of files can not be written on a board, except the table of a look-up block.
        return ids.filter((id, i) => types[i] !== 'string' || id === Devices.BLOCKS[name].text).map((id) => {
            const i = ids.indexOf(id);
            const value = types[i] === 'boolean' ? String(/true/i.test(values[i])) : values[i].replace(/\.0+$/, '');
            return [id.toLowerCase(), ...describe(about[i], id), units[`* ${id.toLowerCase()}`] || '', value === '-' ? '' : value, ''];
        });
    });
}
const lost = Object.keys(Devices.BLOCKS).filter((name) => !blocks[name]);
if (lost.length) {
    throw new Error(`No definition of ${lost}`);
}
save('blocks', Object.fromEntries(Object.keys(blocks).sort().map((k) => [k, blocks[k]])));
process.stdout.write(`${count.join(', ')}\n`);
