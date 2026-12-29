/* Services: a fullscreen accordion with exactly one panel open. All movement is CSS. */
import { playCue } from "./sound.js";

export function initServices() {
  const list = document.querySelector(".services");
  if (!list) return;
  const items = [...list.querySelectorAll(".service")];
  const button = (item) => item.querySelector("button");
  const open = (chosen) => items.forEach((item) => {
    const on = item === chosen;
    item.classList.toggle("is-open", on);
    button(item).setAttribute("aria-expanded", String(on));
    /* One panel always stays open, so the open one cannot be closed. */
    if (on) button(item).setAttribute("aria-disabled", "true"); else button(item).removeAttribute("aria-disabled");
  });
  items.forEach((item) => button(item).addEventListener("click", (e) => {
    if (item.classList.contains("is-open")) return;
    open(item);
    playCue("open", e);
    /* Side by side, the panels are as tall as the screen: opening one brings the whole set into view. */
    if (!matchMedia("(min-width: 64em)").matches) return;
    /* The masthead steps aside for the panel titles, also when the set is reached by moving up. */
    const tuck = () => document.querySelector(".masthead")?.classList.add("is-tucked");
    tuck();
    if (Math.abs(list.getBoundingClientRect().top) > 2) addEventListener("scrollend", tuck, { once: true });
    list.scrollIntoView({ block: "start", behavior: document.documentElement.dataset.motion === "full" ? "smooth" : "instant" });
  }));
  open(items[0]);
  /* Closed panels are clipped, so their lazy images would only start loading once opened. */
  const near = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    near.disconnect();
    list.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
  }, { rootMargin: "100% 0px" });
  near.observe(list);
}
