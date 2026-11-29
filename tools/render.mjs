// Prints the theme file the plugin would write for a dms-colors.json, without
// Dux: `node tools/render.mjs ~/.cache/dms/dms-colors.json > dux.json`.
import { readFileSync } from "node:fs";
import { loadQmlScript } from "../tests/qml-script.mjs";

const [palettePath] = process.argv.slice(2);
if (!palettePath) {
    console.error("usage: node tools/render.mjs <dms-colors.json>");
    process.exit(2);
}
const rhoTheme = loadQmlScript(new URL("../rhoTheme.js", import.meta.url));
process.stdout.write(rhoTheme.themeFile(JSON.parse(readFileSync(palettePath, "utf8"))));
