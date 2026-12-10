/* Small, quiet behaviours: reading progress on essays, and a masthead that
   steps out of the way while scrolling down and returns on the way up. */
export function initReadingProgress(doc = document) {
  const body = doc.querySelector(".article-body");
  if (!body || doc.querySelector(".reading-progress")) return () => {};
  const bar = doc.createElement("div");
  bar.className = "reading-progress";
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = "<span></span>";
  doc.body.append(bar);
  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = body.getBoundingClientRect();
    const total = rect.height - doc.defaultView.innerHeight * 0.5;
    const done = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
    bar.style.setProperty("--progress", done.toFixed(4));
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();
  return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); bar.remove(); };
}

export function initMastheadAutoHide(doc = document) {
  const nav = doc.querySelector(".site-nav");
  if (!nav) return () => {};
  let last = scrollY, frame = 0;
  const update = () => {
    frame = 0;
    const y = scrollY;
    const indexOpen = doc.getElementById("site-index") && !doc.getElementById("site-index").hidden;
    const down = y > last + 6, up = y < last - 6;
    if (indexOpen || y < 120 || up || nav.contains(doc.activeElement)) nav.classList.remove("is-tucked");
    else if (down) nav.classList.add("is-tucked");
    if (down || up) last = y;
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener("scroll", onScroll, { passive: true });
  nav.addEventListener("focusin", () => nav.classList.remove("is-tucked"));
  return () => removeEventListener("scroll", onScroll);
}
