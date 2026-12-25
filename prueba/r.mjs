import sharp from "sharp";import fs from "fs";
const b=Buffer.from(await (await fetch(process.env.SVG)).arrayBuffer());
const s=sharp(b,{density:96,unlimited:true,limitInputPixels:false}).resize({width:2880}).flatten({background:"#fff"});
const p=await s.png().toBuffer();fs.mkdirSync("prueba/c",{recursive:true});
for(const q of[55,70,82]){const o=await sharp(p).webp({quality:q,effort:6}).toBuffer();fs.writeFileSync(`prueba/c/camuflaje-${q}.webp`,o);console.log(q,o.length)}
console.log(await sharp(p).metadata().then(m=>[m.width,m.height]));
