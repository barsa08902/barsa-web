import fs from "node:fs";
fs.mkdirSync("tmp",{recursive:true});const espera=t=>new Promise(r=>setTimeout(r,t));
for(const p of fs.readFileSync("scripts/archivo.txt","utf8").trim().split("\n")){
 const r=await fetch("https://www.contemporaryartlibrary.org/project/"+p),h=await r.text(),n=p.split("-").pop();
 console.log(p,r.status,h.length);fs.writeFileSync(`tmp/${n}.html`,h);
 for(const id of new Set([...h.matchAll(/library\/docs\/(\d+)/g)].map(m=>m[1]))){
  const d=await fetch("https://stacks.contemporaryartlibrary.org/api/v1/library/docs/"+id),b=Buffer.from(await d.arrayBuffer());
  console.log("  doc",id,d.status,d.headers.get("content-type"),b.length);fs.writeFileSync(`tmp/${n}-${id}.bin`,b);await espera(500)}
 await espera(1000);
}
