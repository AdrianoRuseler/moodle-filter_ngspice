// Loads the AMD modules of the plugin without Moodle.
import {readFileSync} from 'node:fs';
import {Simulation} from '../../vendor/eecircuit-engine.js';

export const load = (name) => {
    let made = null;
    const source = readFileSync(new URL(`../../amd/src/${name}.js`, import.meta.url), 'utf8');
    new Function('define', source)((needs, make) => {
        made = make();
    });
    return made;
};

let engine = null;

// Runs a netlist in the ngspice of the plugin. value(name) gives the last value of a signal.
export const simulate = async(netlist) => {
    if (!engine) {
        engine = new Simulation();
        await engine.start();
    }
    engine.setNetList(`${netlist}\n`);
    const result = await engine.runSim();
    const values = (name) => Array.from(result.data.find((d) => d.name === name).values);
    return {result, values, value: (name) => values(name).at(-1)};
};
