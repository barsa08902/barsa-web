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
 let pedido=0,actual;
 const centro=s=>{const r=s.getBoundingClientRect();return r.top+r.height/2};
 const seguir=()=>{
  pedido=0;const max=document.documentElement.scrollHeight-innerHeight,y=Math.min(Math.max(scrollY,0),max);
  const ini=centro(shows[0])+y,fin=centro(shows.at(-1))+y-max,linea=max>0?ini+(fin-ini)*y/max:ini;
  let n=0;shows.forEach((s,i)=>{if(Math.abs(centro(s)-linea)<Math.abs(centro(shows[n])-linea))n=i});
  if(n===actual)return;actual=n;
  shows.forEach((s,i)=>s.classList.toggle("on",i===n));activar(shows[n]);
  for(const v of[shows[n+1],shows[n-1],shows[n+2]])if(v)cargar(fondo(v));
 };
 const pedir=()=>{pedido||=requestAnimationFrame(seguir)};
 for(const s of shows)s.onmouseenter=s.onmouseleave=s.onfocus=s.onblur=null;
 addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);addEventListener("pageshow",pedir);pedir();
}else{
 // Al volver atrás en el navegador, la home empieza limpia.
 addEventListener("pageshow",()=>activar(null));
 // Las imágenes se cargan de una en una cuando la página ya se ve.
 addEventListener("load",async()=>{for(const i of fondos.children){cargar(i);await i.decode().catch(()=>{})}});
}
