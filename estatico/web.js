const shows=[...document.querySelectorAll(".show")],fondos=document.getElementById("fondos");
const fondo=s=>s.dataset.fondo&&document.getElementById(s.dataset.fondo);
let suelo;
const cargar=i=>{if(i&&!i.src){i.src=i.dataset.src;const c=suelo?.querySelector(`[data-de="${i.id}"]`);if(c)c.src=i.src}return i};
function activar(s){
 const f=s&&cargar(fondo(s));
 for(const i of fondos.children)i.classList.toggle("on",i===f);
 if(suelo)for(const i of suelo.children)i.classList.toggle("on",!!f&&i.dataset.de===f.id);
 document.body.classList.toggle("oscuro",!!f&&"oscuro"in s.dataset);
}
for(const s of shows){s.onmouseenter=s.onfocus=()=>activar(s);s.onmouseleave=s.onblur=()=>activar(null)}
const tactil=matchMedia("(hover:none)").matches;
if(tactil){
 // Móvil, sin ratón: una línea invisible baja de la primera exposición a la última según se avanza por la página,
 // y se activa la más cercana. Así todas, también la primera y la última, enseñan su imagen.
 const raiz=document.documentElement,ios=CSS.supports("-webkit-touch-callout","none"),SALTO=ios?70:0;
 raiz.classList.add("tactil");raiz.classList.toggle("ios",ios);
 suelo=document.createElement("div");suelo.id="suelo";suelo.ariaHidden="true";
 for(const i of fondos.children){const c=i.cloneNode();c.removeAttribute("id");c.dataset.de=i.id;suelo.append(c)}
 fondos.before(suelo);
 // En iPhone la página empieza un poco bajada: así hay foto, y no vacío, detrás de la barra de la hora.
 const empezar=()=>{if(SALTO&&scrollY<SALTO)scrollTo(0,SALTO)};
 empezar();addEventListener("load",empezar);
 let pedido=0,actual;
 const centro=s=>{const r=s.getBoundingClientRect();return r.top+r.height/2};
 const seguir=()=>{
  pedido=0;const max=raiz.scrollHeight-innerHeight-SALTO,y=Math.min(Math.max(scrollY-SALTO,0),max);
  const ini=centro(shows[0])+scrollY-SALTO,fin=centro(shows.at(-1))+scrollY-SALTO-max,linea=max>0?ini+(fin-ini)*y/max:ini;
  let n=0;shows.forEach((s,i)=>{if(Math.abs(centro(s)-linea)<Math.abs(centro(shows[n])-linea))n=i});
  const f=fondo(shows[n]);raiz.style.backgroundColor=f?(y<max/2?f.dataset.arriba:f.dataset.abajo):"";
  if(n===actual)return;actual=n;
  shows.forEach((s,i)=>s.classList.toggle("on",i===n));activar(shows[n]);
  for(const v of[shows[n+1],shows[n-1],shows[n+2]])if(v)cargar(fondo(v));
 };
 const pedir=()=>{pedido||=requestAnimationFrame(seguir)};
 for(const s of shows)s.onmouseenter=s.onmouseleave=s.onfocus=s.onblur=null;
 const seguirSuelo=()=>{const t=`translateY(${scrollY}px)`;for(const i of suelo.children)i.style.transform=t};
 addEventListener("scroll",seguirSuelo,{passive:true});seguirSuelo();
 addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);addEventListener("pageshow",pedir);pedir();
}else{
 // Al volver atrás en el navegador, la home empieza limpia.
 addEventListener("pageshow",()=>activar(null));
 // Las imágenes se cargan de una en una cuando la página ya se ve.
 addEventListener("load",async()=>{for(const i of fondos.children){cargar(i);await i.decode().catch(()=>{})}});
}
