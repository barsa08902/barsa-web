import {webkit,devices} from "playwright";import fs from "fs";
const b=await webkit.launch(),out=[];fs.mkdirSync("prueba/c",{recursive:true});
const U=JSON.parse(fs.readFileSync("prueba/urls.json"));
for(const [n,u] of Object.entries(U)){
 const c=await b.newContext({...devices["iPhone 15 Pro"]}),p=await c.newPage(),log=[];
 p.on("console",m=>log.push(m.text().slice(0,200)));p.on("pageerror",e=>log.push("ERR "+e));
 const pesos=[];p.on("response",async r=>{const u=r.url();if(/ERDL|camuflaje|69160ed6|about-fondo/.test(u))try{pesos.push([u.slice(-45),r.status(),(await r.body()).length])}catch(e){pesos.push([u.slice(-45),String(e).slice(0,60)])}});
 await p.goto(u,{waitUntil:"load"});await p.waitForTimeout(5000);
 await p.screenshot({path:`prueba/c/${n}.png`});
 out.push({n,pesos,log:log.filter(x=>/ERR|rror/.test(x)),i:await p.evaluate(()=>{const s=getComputedStyle(document.body,"::before"),h=getComputedStyle(document.documentElement);return{cls:document.documentElement.className,y:scrollY,ih:innerHeight,bg:s.backgroundImage.slice(0,200),pos:s.position,w:s.width,hh:s.height,z:s.zIndex,htmlbg:h.backgroundColor,body:getComputedStyle(document.body).overflow,bodyh:document.body.getBoundingClientRect().height,col:document.querySelector(".column-left").getBoundingClientRect().width,f:document.querySelector("#camo")?.getBoundingClientRect().toJSON()}})});
 if(n==="nuevo"){await p.waitForTimeout(500);await p.evaluate(()=>{(document.querySelector("#rollo")||document.scrollingElement).scrollTop=1500});await p.waitForTimeout(1500);await p.screenshot({path:`prueba/c/${n}-bajo.png`});
  await p.touchscreen.tap(25,65);await p.waitForTimeout(1800);await p.screenshot({path:`prueba/c/${n}-about.png`});await p.evaluate(()=>{const a=document.querySelector(".about-div");a.scrollTop=1e6;a.querySelectorAll("*").forEach(e=>{if(e.scrollHeight>e.clientHeight+4)e.scrollTop=1e6})});await p.waitForTimeout(500);await p.screenshot({path:`prueba/c/${n}-about-fin.png`});}
}
fs.writeFileSync("prueba/c/datos.json",JSON.stringify(out,null,1));await b.close();
