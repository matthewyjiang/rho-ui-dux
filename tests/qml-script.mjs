import { readFileSync } from "node:fs";
import vm from "node:vm";

// Loads a QML JavaScript library (`.pragma library`, no exports) the way
// QML does: its top-level functions and constants become properties of the
// returned object.
export function loadQmlScript(url) {
    const source = readFileSync(url, "utf8").replace(/^\.pragma.*$/m, "");
    const constants = Array.from(source.matchAll(/^const\s+(\w+)/gm), match => match[1]);
    const context = vm.createContext({});
    vm.runInContext(`${source}\nObject.assign(globalThis, { ${constants.join(", ")} });`, context);
    return context;
}
