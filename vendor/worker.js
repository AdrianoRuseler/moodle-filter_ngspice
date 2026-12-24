// Runs ngspice (WebAssembly) outside the page, so that a long simulation can be stopped.
import {Simulation} from './eecircuit-engine.js';

const sim = new Simulation();
const clean = (list) => list.map(String).filter((m) => m.trim());

// After an error such as an unknown parameter, ngspice asks "Run Spice anyway? y/n ?" and waits for ever. The page gets the
// messages at once and ends this worker.
const nextInput = sim.getInput;
let asked = false;
// What ngspice wrote, also when it failed, and its version.
const log = () => ({info: sim.getInfo() || '', version: (/ngspice-[\w.+]+/.exec(sim.getInitInfo() || '') || [''])[0]});
sim.getInput = () => {
    if (!asked && /y\/n \?\s*$/.test(sim.getInfo() || '')) {
        asked = true;
        self.postMessage({result: null, messages: clean(sim.getError()), ...log(), restart: true});
    }
    return nextInput();
};
const ready = sim.start();

// Other serious errors can end ngspice without an answer. While ngspice works, nothing else runs
// here: when this timer runs several times and there is still no answer, ngspice has stopped.
const stopped = () => {
    let timer = 0;
    const promise = new Promise((resolve) => {
        let idle = 0;
        timer = setInterval(() => {
            idle++;
            if (idle > 5) {
                resolve(null);
            }
        }, 100);
    });
    return {promise, clear: () => clearInterval(timer)};
};

self.onmessage = async(e) => {
    const watch = {clear: () => null};
    try {
        await ready;
        sim.setNetList(e.data.netlist);
        // Expressions of plot commands are calculated by ngspice after the run and saved with the results. The type is only
        // needed because the reader leaves out results without one.
        const extra = [].concat(...(e.data.expressions || []).map((expression, i) => {
            const phase = /\b(c?ph|phase|[vi]p)\s*\(/i.test(expression);
            return [...(phase ? ['set units=degrees'] : []), `let ngplot${i} = ${expression}`, `settype voltage ngplot${i}`,
                ...(phase ? ['unset units'] : [])];
        }));
        sim.commandList.splice(sim.commandList.indexOf('write out.raw'), 0, ...extra);
        const run = sim.runSim();
        Object.assign(watch, stopped());
        const result = await Promise.race([run, watch.promise]);
        self.postMessage({result, messages: clean(sim.getError()), ...log(), restart: !result});
    } catch (error) {
        self.postMessage({result: null, messages: clean(Array.isArray(error) ? error : [error && error.message || error]), ...log(),
            restart: true});
    }
    watch.clear();
};
