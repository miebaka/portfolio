/* Chapter bar / article contents: mark the section being read. */
export function initToc() {
  const toc = document.querySelector(".toc");
  const links = [...document.querySelectorAll(".toc a[href^='#']")];
  if (!links.length) return;
  const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const list = toc.querySelector("ol"), bar = toc.classList.contains("toc--bar");
  let last = -2;
  const update = () => {
    const line = innerHeight * 0.3;
    let current = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) current = i; });
    if (bar) toc.classList.toggle("is-stuck", toc.getBoundingClientRect().top <= parseFloat(getComputedStyle(toc).top) + 1);
    if (current === last) return;
    last = current;
    links.forEach((a, i) => i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    /* On small screens the bar scrolls sideways: keep the current chapter in sight. */
    if (bar && list.scrollWidth > list.clientWidth) list.scrollTo({ left: current < 0 ? 0 : links[current].offsetLeft - list.clientWidth / 2 + links[current].offsetWidth / 2, behavior: "auto" });
  };
  let frame = 0;
  addEventListener("scroll", () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); }, { passive: true });
  update();
}
