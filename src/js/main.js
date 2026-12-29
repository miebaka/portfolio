/* Entry: each behaviour is independent, so one failing never blocks the rest. */
import { initPreferences, initIndex, initMasthead, initProgress, initPrint } from "./shell.js";
import { initSound } from "./sound.js";
import { initPointerLight } from "./experience.js";

const run = (name, fn) => { try { fn(); } catch (e) { console.error(`[portfolio] ${name}`, e); } };
function enhance(name, module, method) {
  module.then((exports) => run(name, exports[method]))
    .catch((error) => console.error(`[portfolio] ${name}`, error));
}
run("preferences", initPreferences);
run("sound", initSound);
run("index", initIndex);
run("masthead", initMasthead);
run("progress", initProgress);
run("print", initPrint);
if (document.querySelector('.rack')) enhance("rack", import("./rack.js"), "initRacks");
if (document.querySelector('.services')) enhance("services", import("./services.js"), "initServices");
if (document.querySelector('.contact__form')) enhance("form", import("./form.js"), "initForm");
if (document.querySelector('a[href^="mailto:"]')) enhance("copy-email", import("./copy-email.js"), "initCopyEmail");
if (document.querySelector('main figure.shot')) enhance("viewer", import("./viewer.js"), "initViewer");
if (document.querySelector('.toc')) enhance("toc", import("./toc.js"), "initToc");
if (document.querySelector('[data-lab]')) enhance("lab", import("./lab.js"), "initLab");
if (document.querySelector('.clients')) enhance("clients", import("./clients.js"), "initClients");
run("pointer-light", initPointerLight);
