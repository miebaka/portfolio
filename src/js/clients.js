/* Client marquee: offer a pause control (WCAG 2.2.2) once scripting is on. */
export function initClients() {
  const wrap = document.querySelector(".clients");
  const button = wrap?.querySelector(".clients__pause");
  if (!button) return;
  const track=wrap.querySelector(".clients__track"), group=track.firstElementChild;
  function fill(){
    const width=group.getBoundingClientRect().width;
    if(!width || document.documentElement.dataset.motion==="reduced") return;
    const count=Math.ceil(wrap.clientWidth/width)+1;
    while(track.children.length<count) track.append(track.children[1].cloneNode(true));
    while(track.children.length>count) track.lastElementChild.remove();
    track.style.setProperty("--loop",-width+"px");
    track.style.animationDuration=width/38+"s";
  }
  const observer=new ResizeObserver(fill);
  observer.observe(group);observer.observe(wrap);
  fill();
  button.hidden = false;
  button.addEventListener("click", () => {
    const paused = wrap.classList.toggle("is-paused");
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Resume logo scrolling" : "Pause logo scrolling";
  });
}
