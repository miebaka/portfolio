/* Chapter bar / article contents: mark the section being read. */
export function initToc() {
  const toc = document.querySelector(".toc");
  const links = [...document.querySelectorAll(".toc a[href^='#']")];
  if (!links.length) return;
  const sections = links.map((a) => document.getElementById(a.hash.slice(1)));
  const list = toc.querySelector("ol"), bar = toc.classList.contains("toc--bar");
  // Retain the full link list until the native compact control is ready.
  let picker;
  if (bar || toc.closest(".article")) {
    picker = document.createElement("select");
    picker.className = "toc__picker wrap";
    picker.setAttribute("aria-label", toc.getAttribute("aria-label"));
    if (!bar) {
      const intro = new Option(toc.getAttribute("aria-label"), "");
      intro.disabled = true;
      picker.add(intro);
    }
    const count = String(links.length).padStart(2, "0");
    for (const link of links) {
      const number = link.querySelector("span").textContent;
      const label = link.textContent.slice(number.length).trim();
      picker.add(new Option(`${number} / ${count}   ${label}`, link.hash));
    }
    picker.addEventListener("change", () => {
      const section = sections[picker.selectedIndex - (bar ? 0 : 1)];
      if (!section) return;
      if (location.hash === picker.value) section.scrollIntoView();
      else location.hash = picker.value;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    });
    toc.prepend(picker);
  }
  let last = -2;
  const update = () => {
    const line = bar || picker?.offsetHeight ? Math.max(innerHeight * 0.3,
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) +
      (parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0) + 2) : innerHeight * 0.3;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) current = i; });
    // Short closing sections can reach the end of the page before the reading line.
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1 && sections.at(-1)) {
      current = sections.length - 1;
    }
    if (picker) {
      if (bar) current = Math.max(0, current);
      const selected = current + (bar ? 0 : 1);
      if (picker.selectedIndex !== selected) picker.selectedIndex = selected;
    }
    if (current === last) return;
    last = current;
    links.forEach((a, i) => i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    /* On small screens the bar scrolls sideways: keep the current chapter in sight. */
    if (bar && list.clientWidth && list.scrollWidth > list.clientWidth && !list.matches(":focus-within")) {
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
