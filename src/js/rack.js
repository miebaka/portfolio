export function initRacks() {
  document.querySelectorAll(".rack").forEach((rack) => {
    const list = rack.querySelector("ol");
    const toggle = rack.querySelector(".view-toggle");
    const items = [...list.children];
    let active = 0;
    let pitch = 0;
    const inIndex = () => rack.classList.contains("as-index");

    function layout(index) {
      if (inIndex()) return;
      active = index;
      const width = list.clientWidth;
      const openWidth = Math.min(width - 32, Math.max(360, width * .4));
      pitch = Math.max(48, (width - openWidth) / Math.max(1, items.length - 1));
      list.style.setProperty("--pitch", pitch + "px");
      items.forEach((item, i) => {
        const selected = i === active;
        const x = i * pitch + (i > active ? openWidth - pitch : 0);
        item.style.width = (selected ? openWidth : pitch) + "px";
        item.style.setProperty("--x", x + "px");
        item.style.clipPath = selected ? "none" : "inset(0)";
        item.classList.toggle("is-active", selected);
      });
    }

    toggle.hidden = false;
    toggle.onclick = () => {
      const index = rack.classList.toggle("as-index");
      toggle.firstElementChild.textContent = index ? "▥" : "☷";
      toggle.querySelector("[data-view-label]").textContent = index ? "Folder view" : "Index view";
      layout(active);
      list.scrollLeft = index ? 0 : active * pitch;
    };

    items.forEach((item, i) => {
      const link = item.querySelector(".folder__link");
      let preview = false;
      link.onpointerenter = (event) => {
        if (event.pointerType === "mouse") layout(i);
      };
      link.onpointerdown = (event) => {
        preview = event.pointerType !== "mouse" && active !== i && !inIndex();
      };
      link.onfocus = () => {
        if (inIndex()) active = i;
        else {
          layout(i);
          list.scrollLeft = i * pitch;
        }
      };
      link.onclick = (event) => {
        if (preview && event.detail && !inIndex()) {
          event.preventDefault();
          layout(i);
          list.scrollLeft = i * pitch;
        }
        preview = false;
      };
    });
    layout(active);
    new ResizeObserver(() => layout(active)).observe(list);
  });
}
