/* Same-origin, CSP-safe early bootstrap: theme and JS flag before first paint. */
(function (root) {
  root.classList.replace("no-js", "has-js");
  root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try { var m = localStorage.getItem("motion-preference"); if (m === "reduce") root.dataset.motion = "reduced"; } catch (e) {}
})(document.documentElement);
