// Runs ngspice (WebAssembly) outside the page, so that a long simulation can be stopped.
// Raise ?v= together with WORKER_VERSION in amd/src/viewer.js when ngspice or engine.js changes.
import {Simulation} from './ngspice/engine.js?v=7';

const sim = new Simulation();
const clean = (list) => list.map(String).filter((m) => m.trim());
// What ngspice wrote, also when it failed, and its version.
const log = () => ({info: sim.getInfo() || '', version: (/ngspice-[\w.+]+/.exec(sim.getInitInfo() || '') || [''])[0]});
const ready = sim.start();

self.onmessage = async(e) => {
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
        const result = await sim.runSim();
        self.postMessage({result, messages: clean(sim.getError()), ...log(), restart: !result});
    } catch (error) {
        // After a serious error, such as an unknown parameter, ngspice ends itself. The page then starts a new worker.
        const messages = clean(sim.getError());
        self.postMessage({result: null, messages: messages.length ? messages : clean([error && error.message || error]), ...log(),
            restart: true});
    }
};
