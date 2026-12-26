// The browser files are plain scripts, so the tests run them the way a page does.
import { readFileSync } from "node:fs";
import vm from "node:vm";
const context = vm.createContext({ window: {}, structuredClone });
for (const f of ["config.js", "voice.js"]) vm.runInContext(readFileSync(new URL(`../../public/${f}`, import.meta.url), "utf8"), context);
export const C = context.window.RR_CONFIG, V = context.window.RR_VOICE;
/** Plays a conversation and returns Rosie's last answer. */
export const talk = (turns) => { let v = V.fresh(), r; for (const t of [].concat(turns)) { r = V.hear(t, v); v = r.v; } return r; };
