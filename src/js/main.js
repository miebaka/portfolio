/* Entry: each behaviour is independent, so one failing never blocks the rest. */
import { initPreferences, initIndex, initMasthead, initProgress, initPrint } from "./shell.js";
import { initSound } from "./sound.js";
import { initRacks } from "./rack.js";
import { initServices } from "./services.js";
import { initForm } from "./form.js";
import { initCopyEmail } from "./copy-email.js";
import { initViewer } from "./viewer.js";
import { initToc } from "./toc.js";
import { initLab } from "./lab.js";
import { initClients } from "./clients.js";
import { initPointerLight } from "./experience.js";

const run = (name, fn) => { try { fn(); } catch (e) { console.error(`[portfolio] ${name}`, e); } };
run("preferences", initPreferences);
run("sound", initSound);
run("index", initIndex);
run("masthead", initMasthead);
run("progress", initProgress);
run("print", initPrint);
run("racks", initRacks);
run("services", initServices);
run("form", initForm);
run("copy-email", initCopyEmail);
run("viewer", initViewer);
run("toc", initToc);
run("lab", initLab);
run("clients", initClients);
run("pointer-light", initPointerLight);
