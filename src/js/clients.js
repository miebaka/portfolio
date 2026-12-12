/* Client marquee: offer a pause control (WCAG 2.2.2) once scripting is on. */
export function initClients() {
  const wrap = document.querySelector(".clients");
  const button = wrap?.querySelector(".clients__pause");
  if (!button) return;
  button.hidden = false;
  button.addEventListener("click", () => {
    const paused = wrap.classList.toggle("is-paused");
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Resume logo scrolling" : "Pause logo scrolling";
  });
}
