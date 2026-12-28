// Loads the AMD modules of the plugin without Moodle.
import {readFileSync} from 'node:fs';
import {Simulation} from '../../vendor/ngspice/engine.js';

const modules = {};
export const load = (name) => {
    if (modules[name]) {
        return modules[name];
    }
    const source = readFileSync(new URL(`../../amd/src/${name}.js`, import.meta.url), 'utf8');
    new Function('define', source)((needs, make) => {
        // Of the modules that others need, only these work without a page.
        modules[name] = make(...needs.map((need) => (/\/(logic|devices|opamps|models|schematic)$/.test(need) ? load(need.split('/')[1]) : null)));
    });
    return modules[name];
};

let engine = null;

// Runs a netlist in the ngspice of the plugin. value(name) gives the last value of a signal. The expressions of plot commands
// are calculated as in vendor/worker.js.
export const simulate = async(netlist, expressions = []) => {
    if (!engine) {
        engine = new Simulation();
        await engine.start();
    }
    engine.setNetList(`${netlist}\n`);
    engine.commandList.splice(engine.commandList.indexOf('write out.raw'), 0,
        ...[].concat(...expressions.map((e, i) => [`let ngplot${i} = ${e}`, `settype voltage ngplot${i}`])));
    const result = await engine.runSim();
    const values = (name) => Array.from(result.data.find((d) => d.name === name).values);
    return {result, errors: engine.getError(), info: engine.getInfo(), values, value: (name) => values(name).at(-1)};
};
