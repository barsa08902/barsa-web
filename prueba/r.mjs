import sharp from "sharp";import fs from "fs";
const u="https://s3.amazonaws.com/webflow-prod-assets/599721d8ab717100012c0909/69160ed67b7944ea18962ef7_Captura%20de%20pantalla%202025-07-19%20a%20las%2019.46.07.png";
const b=Buffer.from(await (await fetch(u)).arrayBuffer());const m=await sharp(b).metadata();
const i=await sharp(b).resize({width:1290,withoutEnlargement:true}).webp({quality:82,effort:6}).toFile("prueba/ligeras/about-fondo.webp");console.log(m.width,m.height,m.hasAlpha,i.width,i.height,i.size);
