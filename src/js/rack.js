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
    const phone = matchMedia("screen and (width < 48em)");
    const views = document.createElement("div");
    views.className = "rack__views";
    views.setAttribute("role", "group");
    views.setAttribute("aria-label", "Project view");
    const choices = ["Gallery", "Index", "Folders"];
    let mobileView = choices.includes(saved?.mobileView) ? saved.mobileView : "Gallery";
    let wideIndex = saved?.index ?? (rack.dataset.defaultView === "index");
    function renderView() {
      toggle.hidden = phone.matches;
      views.hidden = !phone.matches;
      rack.classList.toggle("as-gallery", phone.matches && mobileView === "Gallery");
      setIndex(phone.matches ? mobileView === "Index" : wideIndex);
      for (const button of views.children) {
        button.setAttribute("aria-pressed", String(button.textContent === mobileView));
      }
    }
    if (folders.some((item) => item.dataset.slug === saved?.slug)) {
      folders.forEach((item) => item.classList.toggle("is-active", item.dataset.slug === saved.slug));
    }
    // Keep the preference local to this history entry. The browser restores scroll.
    const remember = (item) => {
      try {
        history.replaceState({ ...history.state, portfolioRack: {
          index: wideIndex, mobileView,
          slug: (item || rack.querySelector(".is-active"))?.dataset.slug
        } }, "");
      } catch { /* Native links still work when history access is restricted. */ }
    };
    for (const choice of choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.setAttribute("aria-controls", toggle.getAttribute("aria-controls"));
      button.addEventListener("click", (event) => {
        if (choice === mobileView) return;
        mobileView = choice;
        renderView();
        remember();
        playCue("switch", event);
      });
      views.append(button);
    }
    toggle.after(views);
    renderView();
    phone.addEventListener("change", renderView);
    toggle.addEventListener("click", (event) => {
      wideIndex = !wideIndex;
      renderView();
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
