export function initRacks() {
  document.querySelectorAll(".rack").forEach(rack => {
    const list = rack.querySelector(".rack__list");
    const button = rack.querySelector(".view-toggle");
    const items = [...list.children];
    if (items.length < 2) return;
    const desktop = matchMedia("(min-width: 56em) and (hover: hover) and (pointer: fine)");
    const key = "rack-view";
    let active = 0;
    let preference;
    try { preference = sessionStorage.getItem(key); } catch {}

    function layout(i) {
      if (rack.classList.contains("as-index")) return;
      active = i;
      const width = list.clientWidth;
      const open = Math.min(width - 32, Math.max(360, width * .48));
      const pitch = Math.max(48, (width - open) / (items.length - 1));
      list.style.setProperty("--pitch", pitch + "px");
      items.forEach((item, j) => {
        item.style.width = (j === i ? open : pitch) + "px";
        item.style.setProperty("--x", (j * pitch + (j > i ? open - pitch : 0)) + "px");
        item.style.clipPath = j === i ? "none" : "inset(0)";
        item.classList.toggle("is-active", i === j);
      });
    }

    function render() {
      const index = preference ? preference === "index" : !desktop.matches;
      rack.classList.toggle("as-index", index);
      button.firstElementChild.textContent = index ? "▥　" : "☷　";
      button.querySelector("[data-view-label]").textContent = index ? "Folder view" : "Index view";
      list.scrollLeft = 0;
      layout(0);
    }

    button.onclick = () => {
      preference = rack.classList.contains("as-index") ? "folders" : "index";
      render();
      try { sessionStorage.setItem(key, preference); } catch {}
    };
    items.forEach((item, i) => {
      const link = item.querySelector("a");
      link.onpointerenter = event => {
        // Sliding folders can move beneath a stationary pointer during keyboard navigation.
        if (desktop.matches && event.pointerType === "mouse" && !list.matches(":focus-within")) layout(i);
      };
      link.onfocus = () => {
        layout(i);
        if (!rack.classList.contains("as-index")) {
          list.scrollLeft = i * parseFloat(list.style.getPropertyValue("--pitch"));
        }
      };
    });
    render();
    button.hidden = false;
    desktop.addEventListener("change", () => { if (!preference) render(); });
    new ResizeObserver(() => layout(active)).observe(list);
  });
}
