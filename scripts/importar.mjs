// Trae una sola vez las fotos de Webflow a la carpeta fotos/. Las que ya existen se saltan.
import fs from "node:fs";
import sharp from "sharp";
const lista=JSON.parse(fs.readFileSync("scripts/importar.json","utf8"));let mal=0;
fs.mkdirSync("fotos",{recursive:true});
for(const {url,archivo} of lista){
 const destino="fotos/"+archivo;if(fs.existsSync(destino))continue;
 try{const r=await fetch(url);if(!r.ok)throw Error("HTTP "+r.status);
  const b=Buffer.from(await r.arrayBuffer());await sharp(b).metadata();
  fs.writeFileSync(destino,b);console.log("ok",archivo)}
 catch(e){mal++;console.error("FALLA",archivo,e.message)}
}
console.log(`${lista.length-mal} de ${lista.length} fotos`);if(mal)process.exitCode=1;
