// Genera la web en dist/ a partir de contenido/ y fotos/.
import fs from "node:fs";
import path from "node:path";
import {parse} from "yaml";
import {marked} from "marked";
import sharp from "sharp";
const LIMITE=85,D="dist",C="contenido/exposiciones";
const h=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const aviso=m=>console.warn("AVISO:",m);
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D+"/f",{recursive:true});
fs.cpSync("estatico",D,{recursive:true});

const shows=fs.readdirSync(C).filter(f=>f.endsWith(".md")).map(f=>{
 const m=fs.readFileSync(path.join(C,f),"utf8").replace(/\r/g,"").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
 if(!m){aviso(f+" no se puede leer");return}
 const s=parse(m[1])||{};
 const slug=f.slice(0,-3).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9-]+/g,"-");
 if(!s.inicio)aviso(f+" no tiene fecha de inicio: irá al final");
 return{...s,slug,inicio:String(s.inicio??"").slice(0,10),galeria:[s.galeria??[]].flat().filter(Boolean),texto:m[2].trim()};
}).filter(s=>s&&!s.oculta).sort((a,b)=>b.inicio.localeCompare(a.inicio)||a.slug.localeCompare(b.slug));

// Cada foto se prepara en dos tamaños; el original no se publica.
const hechas=new Map();
async function foto(ruta){
 if(!ruta)return;
 if(hechas.has(ruta))return hechas.get(ruta);
 const org=path.join("fotos",path.normalize("/"+decodeURI(ruta).replace(/^\/?fotos\//,"")));let r;
 if(!fs.existsSync(org))aviso("falta la foto "+ruta);
 else try{
  const gif=/\.gif$/i.test(org); // los GIF conservan la animación y su tamaño
  const n=String(hechas.size+1)+"-"+path.parse(org).name.replace(/[^\w-]+/g,"-"),t=[];
  for(const w of[1000,2200]){
   const i=await (gif?sharp(org,{animated:true}):sharp(org).rotate()).resize({width:w,height:w,fit:"inside",withoutEnlargement:true}).webp({quality:80}).toFile(`${D}/f/${n}-${w}.webp`);
   t.push({u:`/f/${n}-${w}.webp`,w:i.width,h:i.pageHeight??i.height});
  }
  r={gif,src:t[1].u,w:t[1].w,h:t[1].h,set:t[0].w<t[1].w?`${t[0].u} ${t[0].w}w, ${t[1].u} ${t[1].w}w`:""};
 }catch(e){aviso("no se puede usar la foto "+ruta+": "+e.message)}
 hechas.set(ruta,r);return r;
}
const aj=parse(fs.readFileSync("contenido/ajustes.yml","utf8"));
const pie=`<footer>${(aj.direccion??[]).map(x=>`<span>${h(x)}</span>`).join("")}<a href="mailto:${h(aj.email)}"><span>${h(aj.email)}</span></a><a href="https://www.instagram.com/${h(aj.instagram)}"><span>@${h(aj.instagram)}</span></a><br>${h(aj.nota)}</footer>`;
const pagina=(titulo,desc,cuerpo,img)=>`<!DOCTYPE html>
<html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${h(titulo)}</title><meta name="description" content="${h(desc)}"><meta property="og:title" content="${h(titulo)}">${img?`<meta property="og:image" content="https://www.barsa08902.com${img}">`:""}
<link rel="stylesheet" href="/web.css"></head><body>
${cuerpo}
${pie}
<script type="module" src="/pie.js"></script>
</body></html>`;
const logo=`<a id="logo" href="/"><img src="/logo.png" alt="barsa"></a>`;
const titulo=s=>[h(s.artista),s.titulo&&`<em>${h(s.titulo)}</em>`,h(s.fechas)].filter(Boolean).join("<br>");

// Mide la franja central del fondo, donde van los títulos: si es oscura, la letra pasa a blanco.
async function oscuro(ruta){
 const {data}=await sharp(path.join("fotos",decodeURI(ruta).replace(/^\/?fotos\//,""))).rotate().resize(100,100,{fit:"fill"}).extract({left:35,top:0,width:30,height:100}).greyscale().raw().toBuffer({resolveWithObject:true});
 return data.reduce((a,b)=>a+b,0)/data.length;
}
// Color medio del borde de arriba y del de abajo: en iPhone rellena las barras de Safari donde la foto no puede llegar.
async function bordes(ruta){
 const {data:d,info}=await sharp(path.join("fotos",decodeURI(ruta).replace(/^\/?fotos\//,""))).rotate().flatten({background:"#fff"}).toColourspace("srgb").resize(40,40,{fit:"fill"}).raw().toBuffer({resolveWithObject:true});
 const c=info.channels,media=y=>"#"+[0,1,2].map(k=>{let t=0;for(let x=10;x<30;x++)t+=d[(y*40+x)*c+Math.min(k,c-1)];return Math.round(t/20).toString(16).padStart(2,"0")}).join("");
 return[media(1),media(38)];
}
const items=[],fondos=[];
for(const[i,s]of shows.entries()){
 const f=await foto(s.fondo),fotos=(await Promise.all(s.galeria.map(async g=>await foto(g)))).filter(Boolean);
 const ficha=fotos.length||s.texto;
 const luz=f?await oscuro(s.fondo):255;
 if(f){const[a,b]=await bordes(s.fondo);fondos.push(`<img id="f${i}" alt="" data-src="${f.src}" data-arriba="${a}" data-abajo="${b}">`)}
 items.push(`<a class="show ${i%2?"azul":"rojo"}"${ficha?` href="/${s.slug}"`:' tabindex="0"'}${f?` data-fondo="f${i}"${luz<LIMITE?" data-oscuro":""}`:""}>${titulo(s)}</a>`);
 if(ficha)fs.writeFileSync(`${D}/${s.slug}.html`,pagina(`${s.titulo} | ${s.artista}`,`${s.artista}, ${s.titulo}. ${s.fechas}. barsa, L'Hospitalet de Llobregat`,`${logo}
<main class="ficha"><h1>${titulo(s)}</h1>
${fotos.map((p,n)=>`<img class="foto${p.gif?" natural":""}" src="${p.src}"${p.set?` srcset="${p.set}" sizes="100vw"`:""} width="${p.w}" height="${p.h}" alt="${h(s.artista)}, ${h(s.titulo)}, ${n+1}"${n?' loading="lazy"':""}>`).join("\n")}
${s.texto?`<div class="texto">${marked.parse(s.texto)}</div>`:""}</main>`,(f??fotos[0])?.src));
}
fs.writeFileSync(D+"/index.html",pagina("barsa","barsa, espai d'art a L'Hospitalet de Llobregat",`<div id="fondos" aria-hidden="true">${fondos.join("")}</div>
${logo}
<main><h2>Current</h2>${items[0]??""}
<h2 id="past">Past</h2>${items.slice(1).join("\n")}
<div id="suport"><img src="/ajuntament.png" alt="Ajuntament de L'Hospitalet"><img src="/districte.png" alt="Districte Cultural L'H"></div></main>
<script type="module" src="/web.js"></script>`));
fs.writeFileSync(D+"/404.html",pagina("barsa","",`${logo}<main class="ficha"><h1>Pàgina no trobada<br><a href="/">barsa</a></h1></main>`));
console.log(`Web lista: ${shows.length} exposiciones, ${[...hechas.values()].filter(Boolean).length} fotos`);
