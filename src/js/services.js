import { playCue } from "./sound.js";

export function initServices() {
  const items = [...document.querySelectorAll(".services .service")];
  function show(active) {
    for (const item of items) {
      const open = item === active;
      item.classList.toggle("is-open", open);
      item.querySelector("button").setAttribute("aria-expanded", String(open));
      item.querySelector(".service__panel").hidden = !open;
    }
  }

  for (const item of items) {
    const button = item.querySelector("button");
    button.disabled = false;
    button.addEventListener("click", (event) => {
      const top = button.getBoundingClientRect().top;
      show(item.classList.contains("is-open") ? null : item);
      // Keep the chosen heading under the pointer when a preceding panel closes.
      const shift = button.getBoundingClientRect().top - top;
      if (shift) window.scrollBy({ top: shift, behavior: "instant" });
      playCue("open", event);
    });
  }
  show(items[0]);
}
