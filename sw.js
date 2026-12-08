const C='internados-v1';
const LOCAL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const FONTS='https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,500;700&display=swap';
const LIBS=['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js','https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js'];
async function pre(){
  const c=await caches.open(C);
  await c.addAll(LOCAL);
  try{
    const r=await fetch(FONTS),t=await r.clone().text();
    await c.put(FONTS,r);
    await Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m=>fetch(m[1]).then(x=>c.put(m[1],x)).catch(()=>{})));
  }catch(e){}
  await Promise.all(LIBS.map(u=>fetch(u,{mode:'no-cors'}).then(x=>c.put(u,x)).catch(()=>{})));
}
self.addEventListener('install',e=>{e.waitUntil(pre().then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith('http'))return;
  const nav=r.mode==='navigate',key=nav?'index.html':r;
  e.respondWith(caches.match(key,{ignoreVary:true,ignoreSearch:nav}).then(hit=>{
    const net=fetch(r).then(res=>{
      if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}
      return res;
    }).catch(()=>hit);
    return hit||net;
  }));
});
