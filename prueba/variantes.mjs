import fs from "node:fs";
const base=fs.readFileSync("dist/index.html","utf8");
const cover=h=>h.replace("initial-scale=1","initial-scale=1,viewport-fit=cover");
// desplaza la página solo para la prueba (?y=)
const mover=`<script>addEventListener("load",()=>{const y=new URLSearchParams(location.search).get("y");if(y)setTimeout(()=>scrollTo({top:y==="fin"?1e6:+y,behavior:"smooth"}),1200)})</script>`;
const pie=`<style>footer{inset:auto 0 20px!important;padding-bottom:0!important}</style>`;
const pin=`<style>#fondos{position:absolute;left:0;top:0;width:100%;height:100%;overflow:clip;z-index:0;pointer-events:none}
#fondos img{position:absolute!important;inset:auto!important;left:0!important;top:-120px!important;width:100%;height:calc(100lvh + 240px)!important}</style>
<script>{const f=document.getElementById("fondos");const s=()=>{for(const i of f.children)i.style.transform="translateY("+scrollY+"px)"};addEventListener("scroll",s,{passive:true});s()}</script>`;
const runway=`<style>main{padding-top:calc(5vh + 180px)!important}</style><script>history.scrollRestoration="manual";addEventListener("load",()=>scrollTo(0,120))</script>`;
const v={a:base,b:cover(base),c:cover(base)+pie+pin,d:cover(base)+pie,e:cover(base)+pie+pin+runway,
 f:cover(base)+pie+`<style>#fondos img{inset:-120px 0!important;height:calc(100% + 240px)!important}</style>`};
for(const[k,h]of Object.entries(v))fs.writeFileSync(`dist/${k}.html`,h+mover);
