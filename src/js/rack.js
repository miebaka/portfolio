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
    setIndex(rack.dataset.defaultView === "index");
    toggle.hidden = false;
    toggle.addEventListener("click", (event) => {
      setIndex(!rack.classList.contains("as-index"));
      playCue("switch", event);
    });

    for (const folder of folders) {
      const link = folder.querySelector("a");
      const open = () => {
        for (const item of folders) item.classList.toggle("is-active", item === folder);
      };
      link.addEventListener("focus", open);
      link.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && !rack.classList.contains("as-index") &&
            !rack.querySelector("a:focus-visible")) open();
      });
    }
  });
}
