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
  try { if (localStorage.getItem("large-captions") === "true") root.setAttribute("data-large-captions", ""); } catch (e) {}
  var mode = "system";
  try { mode = localStorage.getItem("motion-preference") || "system"; } catch (e) {}
  root.dataset.motion = mode === "reduce" || (mode !== "full" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? "reduced" : "full";
})(document.documentElement);

/* Register native navigation before the first rendering opportunity. A deferred
   module can miss pagereveal on a fast new document, losing the shared cover. */
(function (root) {
  const enabled = () => root.dataset.motion === "full";
  const pagePath = (url) => {
    if (!url) return "";
    try { return new URL(url, location.href).pathname.replace(/\/$/, "").replace(/\.html$/, ""); }
    catch { return ""; }
  };

  /* The selected cover is the physical thread between pages. Match by authored
     asset ID, never by the filename a responsive picture happens to select. */
  const isProject = (url) => /\/work\/[^/]+$/.test(pagePath(url));
  const visibleArea = (element) => {
    const r = element.getBoundingClientRect();
    return Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0))
      * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
  };

  function availableArtwork(owner) {
    if (!owner?.dataset.art) return null;
    if (owner.matches(".folder__link") && !owner.closest(".as-index") && !owner.closest(".is-active")) return null;
    const image = owner.querySelector("img");
    // The cover may still be decoding during pagereveal; its reserved dimensions are enough.
    if (!image || !visibleArea(image) || getComputedStyle(image).visibility === "hidden") return null;
    return { image, name: `art-${owner.dataset.art}`, area: visibleArea(image) };
  }

  function matchingArtwork(url, preferred) {
    const path = pagePath(url);
    const links = [...document.querySelectorAll("a[data-art]")].filter((link) => pagePath(link.href) === path);
    const chosen = links.includes(preferred) && availableArtwork(preferred);
    if (chosen) return chosen;
    return links.map(availableArtwork).filter(Boolean).sort((a, b) => b.area - a.area)[0] || null;
  }

  function initNavigationMotion() {
    if (!("ViewTransition" in window)) return;
    let assigned = null, preferred = null;
    const clear = () => {
      assigned?.image.style.removeProperty("view-transition-name");
      assigned = null;
    };
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      preferred = event.target instanceof Element ? event.target.closest("a[data-art]") : null;
    });
    /* The chosen cover is the box the next page opens from. Its place is handed over once, for this navigation only. */
    const BOX = "portfolio-reveal-box";
    const handOver = (image) => {
      const r = image.getBoundingClientRect();
      const sides = [r.top / innerHeight, 1 - r.right / innerWidth, 1 - r.bottom / innerHeight, r.left / innerWidth];
      try { sessionStorage.setItem(BOX, JSON.stringify(sides.map((side) => Math.max(0, Math.min(.98, side))))); } catch {}
    };
    const takeOver = (transition, artwork) => {
      let sides = null;
      try { sides = JSON.parse(sessionStorage.getItem(BOX)); sessionStorage.removeItem(BOX); } catch {}
      if (!artwork || !Array.isArray(sides) || sides.length !== 4 || !sides.every(Number.isFinite)) return;
      const names = ["--box-top", "--box-side-end", "--box-bottom", "--box-side-start"];
      names.forEach((name, i) => root.style.setProperty(name, `${(sides[i] * 100).toFixed(2)}%`));
      const clear = () => names.forEach((name) => root.style.removeProperty(name));
      transition.finished.then(clear, clear);
    };
    const share = (transition, url, arriving) => {
      clear();
      if (!transition) return;
      if (!enabled()) { transition.skipTransition(); return; }
      const current = pagePath(location.href);
      const other = pagePath(url);
      if (isProject(current) || isProject(other)) transition.types?.add("project");
      assigned = matchingArtwork(url, arriving ? null : preferred);
      if (!assigned && isProject(current) && (arriving || other === "" || other === "/index" || other === "/work")) assigned = availableArtwork(document.querySelector(".cover[data-art]"));
      preferred = null;
      if (arriving) takeOver(transition, assigned);
      else try { sessionStorage.removeItem(BOX); } catch {}
      if (!assigned) return;
      if (!arriving) handOver(assigned.image);
      const selected = assigned;
      selected.image.style.viewTransitionName = selected.name;
      transition.types?.add("artwork");
      const finish = () => { if (assigned === selected) clear(); };
      transition.finished.then(finish, finish);
    };
    addEventListener("pageswap", (event) => share(event.viewTransition, event.activation?.entry?.url, false));
    addEventListener("pagereveal", (event) => share(event.viewTransition, window.navigation?.activation?.from?.url, true));
    addEventListener("pageshow", (event) => { if (event.persisted) { clear(); preferred = null; } });
  }

  initNavigationMotion();
})(document.documentElement);
