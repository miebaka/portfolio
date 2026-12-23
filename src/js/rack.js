export function initRacks(){
 document.querySelectorAll(".rack").forEach(rack=>{
 const list=rack.querySelector("ol"), btn=rack.querySelector("button"), items=[...list.children];
 let active=0;
 function layout(i){
   active=i;
   const width=list.clientWidth, w=Math.min(width-32,Math.max(360,width*.4));
   const pitch=Math.max(48,(width-w)/(items.length-1));
   list.style.setProperty("--pitch",pitch+"px");
   items.forEach((el,j)=>{
     el.style.width=(j===i?w:pitch)+"px";
     el.style.setProperty("--x",(j*pitch+(j>i?w-pitch:0))+"px");
     el.style.clipPath=j===i?"none":"inset(0)";
     el.classList.toggle("is-active",i===j);
   });
 }
 btn.hidden=false;
 btn.onclick=()=>{
   const index=rack.classList.toggle("as-index");
   btn.firstElementChild.textContent=index?"▥　":"☷　";
   btn.querySelector("[data-view-label]").textContent=index?"Folder view":"Index view";
   list.scrollLeft=0;
   layout(0);
 };
 items.forEach((el,i)=>{
   const link=el.querySelector(".folder__link");
   let preview=false;
   link.onpointerenter=e=>{if(e.pointerType==="mouse"&&!rack.classList.contains("as-index"))layout(i)};
   link.onpointerdown=e=>{preview=e.pointerType!=="mouse"&&active!==i};
   link.onfocus=()=>{if(!rack.classList.contains("as-index"))layout(i)};
   link.onclick=e=>{
     if(preview&&e.detail&&!rack.classList.contains("as-index")){
       e.preventDefault();layout(i);list.scrollLeft=i*parseFloat(list.style.getPropertyValue("--pitch"));
     }
     preview=false;
   };
 });
 layout(0);
 new ResizeObserver(()=>layout(active)).observe(list);
 });
}