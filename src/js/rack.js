/* Folder rack: one folder is open at a time. Hover, focus or a first tap opens a folder;
   a click or a second tap follows its link. All movement is CSS, so nothing is measured here. */
import { playCue } from "./sound.js";

export function initRacks() {
  document.querySelectorAll(".rack").forEach((rack) => {
    const toggle = rack.querySelector(".view-toggle"), label = rack.querySelector("[data-view-label]");
    const folders = [...rack.querySelectorAll(".folder")];
    const asIndex = () => rack.classList.contains("as-index");
    const open = (folder) => folders.forEach((f) => f.classList.toggle("is-active", f === folder));

    toggle.hidden = false;
    toggle.addEventListener("click", (e) => {
      playCue("switch", e);
      label.textContent = rack.classList.toggle("as-index") ? "Folder view" : "Index view";
      if (document.documentElement.dataset.motion === "full" && rack.querySelector(".rack__list").animate) {
        rack.querySelector(".rack__list").animate([{ translate: "0 8px" }, { translate: "0 0" }], { duration: 320, easing: "cubic-bezier(.23, 1, .32, 1)" });
      }
    });

    folders.forEach((folder) => {
      const link = folder.querySelector(".folder__link");
      let firstTap = false;
      link.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && matchMedia("(min-width: 48em)").matches && !asIndex()) open(folder); });
      link.addEventListener("pointerdown", (e) => { firstTap = !asIndex() && !folder.classList.contains("is-active") && (e.pointerType !== "mouse" || !matchMedia("(min-width: 48em)").matches); });
      link.addEventListener("focus", () => open(folder));
      link.addEventListener("click", (e) => {
        if (firstTap && e.detail) { e.preventDefault(); open(folder); playCue("open", e); }
        firstTap = false;
      });
    });
  });
}
