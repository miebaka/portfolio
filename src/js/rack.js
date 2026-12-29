import { playCue } from "./sound.js";

export function initRacks() {
  document.querySelectorAll(".rack").forEach((rack) => {
    const toggle = rack.querySelector(".view-toggle");
    const label = toggle.querySelector("[data-view-label]");
    const folders = [...rack.querySelectorAll(".folder")];
    const setIndex = (index) => {
      rack.classList.toggle("as-index", index);
      label.textContent = index ? "Folder view" : "Index view";
    };
    // The static list remains usable if enhancement fails.
    for (const img of rack.querySelectorAll(".folder__peek img")) {
      const hidePreview = () => { img.hidden = true; };
      if (img.complete && !img.naturalWidth) hidePreview();
      else img.addEventListener("error", hidePreview, { once: true });
    }
    const saved = history.state?.portfolioRack;
    setIndex(saved?.index ?? (rack.dataset.defaultView === "index"));
    if (folders.some((item) => item.dataset.slug === saved?.slug)) {
      folders.forEach((item) => item.classList.toggle("is-active", item.dataset.slug === saved.slug));
    }
    // Keep the preference local to this history entry. The browser restores scroll.
    const remember = (item) => {
      try {
        history.replaceState({ ...history.state, portfolioRack: {
          index: rack.classList.contains("as-index"),
          slug: (item || rack.querySelector(".is-active"))?.dataset.slug
        } }, "");
      } catch { /* Native links still work when history access is restricted. */ }
    };
    toggle.hidden = false;
    toggle.addEventListener("click", (event) => {
      setIndex(!rack.classList.contains("as-index"));
      remember();
      playCue("switch", event);
    });

    for (const folder of folders) {
      const link = folder.querySelector("a");
      const open = () => {
        for (const item of folders) item.classList.toggle("is-active", item === folder);
      };
      link.addEventListener("click", () => remember(folder));
      link.addEventListener("focus", open);
      link.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && !rack.classList.contains("as-index") &&
            !rack.querySelector("a:focus-visible")) open();
      });
    }
  });
}
