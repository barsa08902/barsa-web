// El pie es transparente: los textos se desvanecen justo antes de pasar por detrás de él. Las fotos no.
const pie=document.querySelector("footer"),textos=document.querySelectorAll("main:not(.ficha),.ficha h1,.texto");
let pedido=0;
function recortar(){
 pedido=0;const fijo=getComputedStyle(pie).position==="fixed",y=pie.getBoundingClientRect().top;
 for(const t of textos){const r=t.getBoundingClientRect(),c=y-r.top,
  m=fijo&&r.bottom>y&&r.top<innerHeight?`linear-gradient(#000 ${c-24}px,transparent ${c}px)`:"";
  t.style.webkitMaskImage=m;t.style.maskImage=m}
}
const pedir=()=>{pedido||=requestAnimationFrame(recortar)};
addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);addEventListener("load",pedir);recortar();
