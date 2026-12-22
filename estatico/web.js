const shows=[...document.querySelectorAll(".show")],fondos=document.getElementById("fondos");
const fondo=s=>s.dataset.fondo&&document.getElementById(s.dataset.fondo);
const cargar=i=>{if(i&&!i.src){i.src=i.dataset.src}return i};
function activar(s){
 const f=s&&cargar(fondo(s));
 for(const i of fondos.children)i.classList.toggle("on",i===f);
 document.body.classList.toggle("ver",!!f);
}
for(const s of shows){s.onmouseenter=s.onfocus=()=>activar(s);s.onmouseleave=s.onblur=()=>activar(null)}
// Al volver atrás en el navegador, la home empieza limpia.
addEventListener("pageshow",()=>activar(null));
// Las imágenes se cargan de una en una cuando la página ya se ve.
addEventListener("load",async()=>{for(const i of fondos.children){cargar(i);await i.decode().catch(()=>{})}});
// Móvil, sin ratón: se activa la exposición que pasa por el centro de la pantalla.
if(matchMedia("(hover:none)").matches){
 const o=new IntersectionObserver(es=>{es.forEach(e=>e.target.classList.toggle("on",e.isIntersecting));activar(shows.find(s=>s.classList.contains("on")))},{rootMargin:"-49% 0px -50% 0px"});
 shows.forEach(s=>o.observe(s));
}
// Marca los títulos que quedan debajo del pie fijo.
const pie=document.querySelector("footer");
const bajo=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("bajo",e.isIntersecting)),{rootMargin:`${pie.offsetHeight-innerHeight}px 0px 0px 0px`});
shows.forEach(s=>bajo.observe(s));
