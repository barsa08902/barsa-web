import fs from "node:fs";
import sharp from "sharp";
const P={107210:"slaves-2026",99455:"paramount-2026",90315:"squirrel-2026",75769:"the-biz-2026",69600:"astral-2026",65975:"dusk-2026"};
const espera=t=>new Promise(r=>setTimeout(r,t));let mal=0;
async function guardar(url,nombre){
 for(let k=0;k<3;k++)try{
  const r=await fetch(url);if(!r.ok)throw Error("HTTP "+r.status);
  await sharp(Buffer.from(await r.arrayBuffer())).rotate().resize({width:2400,height:2400,fit:"inside",withoutEnlargement:true}).jpeg({quality:88,mozjpeg:true}).toFile("fotos/"+nombre);
  return}catch(e){if(k==2){mal++;console.error("FALLA",nombre,e.message)}await espera(2000)}
}
for(const[id,n]of Object.entries(P)){
 const d=JSON.parse(fs.readFileSync(`tmp/${id}.html`,"utf8").match(/__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s)[1]).props.pageProps.projectObject;
 for(const[i,f]of d.images.entries()){await guardar(f.original_jpeg,`${n}-${String(i+1).padStart(2,"0")}.jpg`);await espera(250)}
 console.log(n,d.images.length);
}
const h=await(await fetch("https://www.albertrieragalceran.com/")).text();fs.writeFileSync("tmp/albert.html",h);
const b=h.slice(h.search(/w-dyn-item/),h.search(/tenir llei/i));
const lack=[...new Set([...b.slice(0,b.lastIndexOf("LACK")).matchAll(/(?:src="|url\((?:&quot;|["'])?)(https:\/\/[^"'&) ]+\.(?:jpe?g|png|webp))/gi)].map(m=>m[1]))];
console.log("LACK",lack);for(const[i,u]of lack.entries())await guardar(u,`lack-2026-${String(i+1).padStart(2,"0")}.jpg`);
if(mal)process.exitCode=1;
