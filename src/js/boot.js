/* Same-origin, CSP-safe early bootstrap: theme, first gradient frame and JS flag before first paint. */
(function (root) {
  root.classList.replace("no-js", "has-js");
  var dark = matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "dark" : "light";
  var paint = (dark ? root.dataset.paintDark : root.dataset.paintLight || "").split(";");
  if (paint.length === 4) {
    root.style.setProperty("--page-top", paint[1]);
    root.style.setProperty("--page-bottom", paint[2]);
    root.style.setProperty("--bloom", paint[3]);
    root.dataset.ramp = paint[0];
  }
  var mode = "system";
  try { mode = localStorage.getItem("motion-preference") || "system"; } catch (e) {}
  root.dataset.motion = mode === "reduce" || (mode !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? "reduced" : "full";
})(document.documentElement);
