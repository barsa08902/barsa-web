const shows=[...document.querySelectorAll(".show")],fondos=document.getElementById("fondos");
const fondo=s=>s.dataset.fondo&&document.getElementById(s.dataset.fondo);
const cargar=i=>{if(i&&!i.src){i.src=i.dataset.src}return i};
function activar(s){
 const f=s&&cargar(fondo(s));
 for(const i of fondos.children)i.classList.toggle("on",i===f);
 document.body.classList.toggle("oscuro",!!f&&"oscuro"in s.dataset);
}
for(const s of shows){s.onmouseenter=s.onfocus=()=>activar(s);s.onmouseleave=s.onblur=()=>activar(null)}
const tactil=matchMedia("(hover:none)").matches;
if(tactil){
 // Móvil, sin ratón: una línea invisible baja de la primera exposición a la última según se avanza por la página,
 // y se activa la más cercana. Así todas, también la primera y la última, enseñan su imagen.
 const raiz=document.documentElement,ios=CSS.supports("-webkit-touch-callout","none");let rollo=document.scrollingElement;
 if(ios){
  const SALTO=70,pie=document.querySelector("footer"),main=document.querySelector("main");
  rollo=document.createElement("div");rollo.id="rollo";main.replaceWith(rollo);rollo.append(main);raiz.classList.add("ios");
  const medir=()=>rollo.style.setProperty("--pie",pie.getBoundingClientRect().top+scrollY+"px");
  // La página se queda siempre bajada SALTO píxeles, para que haya foto detrás de la barra de la hora.
  let espera,tocando=false;const colocar=()=>{clearTimeout(espera);espera=setTimeout(()=>{if(!tocando&&scrollY!==SALTO)scrollTo(0,SALTO)},80)};
  history.scrollRestoration="manual";scrollTo(0,SALTO);medir();
  addEventListener("scroll",colocar,{passive:true});addEventListener("resize",()=>{medir();colocar()});
  addEventListener("load",()=>{medir();colocar()});addEventListener("pageshow",colocar);
  addEventListener("touchstart",()=>{tocando=true},{passive:true});
  for(const e of["touchend","touchcancel"])addEventListener(e,()=>{tocando=false;colocar()},{passive:true});
  // El logo y los enlaces del pie están encima de la lista: si el dedo empieza en ellos, también la mueven.
  for(const e of document.querySelectorAll("#logo,footer a")){let y;
   e.addEventListener("touchstart",t=>{y=t.touches[0].clientY},{passive:true});
   e.addEventListener("touchmove",t=>{t.preventDefault();const n=t.touches[0].clientY;rollo.scrollTop+=y-n;y=n},{passive:false});
  }
  // Al volver de una ficha, la lista sigue donde estaba.
  try{if(performance.getEntriesByType("navigation")[0]?.type==="back_forward")rollo.scrollTop=+sessionStorage.rollo||0;
   addEventListener("pagehide",()=>{try{sessionStorage.rollo=rollo.scrollTop}catch{}})}catch{}
 }
 let pedido=0,actual;
 const centro=s=>{const r=s.getBoundingClientRect();return r.top+r.height/2};
 const seguir=()=>{
  pedido=0;const max=rollo.scrollHeight-rollo.clientHeight,y=Math.min(Math.max(rollo.scrollTop,0),max);
  const ini=centro(shows[0])+y,fin=centro(shows.at(-1))+y-max,linea=max>0?ini+(fin-ini)*y/max:ini;
  let n=0;shows.forEach((s,i)=>{if(Math.abs(centro(s)-linea)<Math.abs(centro(shows[n])-linea))n=i});
  if(n===actual)return;actual=n;
  if(ios)raiz.style.backgroundColor=fondo(shows[n])?.dataset.arriba??"";
  shows.forEach((s,i)=>s.classList.toggle("on",i===n));activar(shows[n]);
  for(const v of[shows[n+1],shows[n-1],shows[n+2]])if(v)cargar(fondo(v));
 };
 const pedir=()=>{pedido||=requestAnimationFrame(seguir)};
 for(const s of shows)s.onmouseenter=s.onmouseleave=s.onfocus=s.onblur=null;
 addEventListener("scroll",pedir,{passive:true,capture:true});addEventListener("resize",pedir);addEventListener("pageshow",pedir);pedir();
}else{
 // Al volver atrás en el navegador, la home empieza limpia.
 addEventListener("pageshow",()=>activar(null));
 // Las imágenes se cargan de una en una cuando la página ya se ve.
 addEventListener("load",async()=>{for(const i of fondos.children){cargar(i);await i.decode().catch(()=>{})}});
}
