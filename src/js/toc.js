/* Chapter bar / article contents: mark the section being read. */
export function initToc() {
  const toc = document.querySelector(".toc");
  const links = [...document.querySelectorAll(".toc a[href^='#']")];
  if (!links.length) return;
  const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
  const list = toc.querySelector("ol"), bar = toc.classList.contains("toc--bar");
  let last = -2;
  const update = () => {
    const line = innerHeight * 0.3;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) current = i; });
    if (current === last) return;
    last = current;
    links.forEach((a, i) => i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    /* On small screens the bar scrolls sideways: keep the current chapter in sight. */
    if (bar && list.scrollWidth > list.clientWidth && !list.matches(":focus-within")) {
      const bounds = list.getBoundingClientRect();
      const active = links[current]?.getBoundingClientRect();
      if (!active) list.scrollLeft = 0;
      else if (active.left < bounds.left || active.right > bounds.right) {
        list.scrollLeft += active.left - bounds.left + (active.width - bounds.width) / 2;
      }
    }
  };
  let frame = 0;
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); }, { passive: true });
  const refresh = () => { last = -2; update(); };
  addEventListener("resize", refresh);
  addEventListener("pageshow", refresh);
  document.fonts?.ready.then(refresh);
  update();
}
