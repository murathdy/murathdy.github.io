const C="murat-apps-48514f";
const ENC=new Set(["/eurojackpot/index.html", "/ezan/index.html", "/ezber/files/konusma_iki.pdf", "/ezber/files/konusma_nl.pdf", "/ezber/files/konusma_sahne.pdf", "/ezber/files/konusma_sahne_nl.pdf", "/ezber/files/konusma_tr.pdf", "/ezber/index.html", "/film/index.html", "/hemi-sync/index.html", "/hemi-sync/sounds/binaural_129Hz_fark_200-329Hz_10dk.mp3", "/index.html", "/kamera-100mp/index.html", "/kamera/index.html", "/karate/index.html", "/muzik/index.html", "/nt2/books/brief.json", "/nt2/books/leven.json", "/nt2/index.html", "/okuma/index.html", "/okuma/pdf/De-brief-onder-de-vloer-A0.pdf", "/okuma/pdf/De-brief-onder-de-vloer-A1.pdf", "/okuma/pdf/De-brief-onder-de-vloer-A2.pdf", "/okuma/pdf/De-brief-onder-de-vloer-B1.pdf", "/okuma/pdf/De-brief-onder-de-vloer-B2.pdf", "/okuma/pdf/De-brief-onder-de-vloer-C1.pdf", "/resimli-ezber/files/resimli_ezber.pdf", "/resimli-ezber/index.html", "/sesim/index.html", "/telkin/audio/nl01.mp3", "/telkin/audio/nl02.mp3", "/telkin/audio/nl03.mp3", "/telkin/audio/nl04.mp3", "/telkin/audio/nl05.mp3", "/telkin/audio/nl06.mp3", "/telkin/audio/nl07.mp3", "/telkin/audio/nl08.mp3", "/telkin/audio/nl09.mp3", "/telkin/audio/nl10.mp3", "/telkin/audio/nl11.mp3", "/telkin/audio/nl12.mp3", "/telkin/audio/nl13.mp3", "/telkin/audio/nl14.mp3", "/telkin/audio/nl15.mp3", "/telkin/audio/nl16.mp3", "/telkin/audio/nl17.mp3", "/telkin/audio/nl18.mp3", "/telkin/audio/nl19.mp3", "/telkin/audio/nl20.mp3", "/telkin/audio/nl21.mp3", "/telkin/audio/nl22.mp3", "/telkin/audio/nl23.mp3", "/telkin/audio/sp01.mp3", "/telkin/audio/sp02.mp3", "/telkin/audio/sp03.mp3", "/telkin/audio/sp04.mp3", "/telkin/audio/sp05.mp3", "/telkin/audio/sp06.mp3", "/telkin/audio/sp07.mp3", "/telkin/audio/sp08.mp3", "/telkin/audio/sp09.mp3", "/telkin/audio/sp10.mp3", "/telkin/audio/sp11.mp3", "/telkin/audio/sp12.mp3", "/telkin/audio/sp13.mp3", "/telkin/audio/sp14.mp3", "/telkin/audio/sp15.mp3", "/telkin/audio/sp16.mp3", "/telkin/audio/sp17.mp3", "/telkin/audio/sp18.mp3", "/telkin/audio/sp19.mp3", "/telkin/audio/sp20.mp3", "/telkin/audio/sp21.mp3", "/telkin/audio/sp22.mp3", "/telkin/audio/sp23.mp3", "/telkin/audio/sp24.mp3", "/telkin/audio/sp25.mp3", "/telkin/audio/sp26.mp3", "/telkin/audio/sp_full.mp3", "/telkin/audio/tr01.mp3", "/telkin/audio/tr02.mp3", "/telkin/audio/tr03.mp3", "/telkin/audio/tr04.mp3", "/telkin/audio/tr05.mp3", "/telkin/audio/tr06.mp3", "/telkin/audio/tr07.mp3", "/telkin/audio/tr08.mp3", "/telkin/audio/tr09.mp3", "/telkin/audio/tr10.mp3", "/telkin/audio/tr11.mp3", "/telkin/audio/tr12.mp3", "/telkin/audio/tr13.mp3", "/telkin/audio/tr14.mp3", "/telkin/audio/tr15.mp3", "/telkin/audio/tr16.mp3", "/telkin/audio/tr17.mp3", "/telkin/audio/tr18.mp3", "/telkin/audio/tr19.mp3", "/telkin/audio/tr20.mp3", "/telkin/audio/tr21.mp3", "/telkin/audio/tr22.mp3", "/telkin/audio/tr23.mp3", "/telkin/index.html"]);
const TYPES={html:"text/html; charset=utf-8",json:"application/json",pdf:"application/pdf",mp3:"audio/mpeg",js:"text/javascript"};
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open("murat-lock",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function getKey(){try{const d=await idb();return await new Promise(res=>{const q=d.transaction("k").objectStore("k").get("key");q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){return null}}
async function delKey(){try{const d=await idb();await new Promise(res=>{const t=d.transaction("k","readwrite");t.objectStore("k").delete("key");t.oncomplete=res;t.onerror=res})}catch(e){}}
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function netFirst(req){
  try{const res=await fetch(req,{cache:"no-cache"});if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(req,c))}return res}
  catch(e){const m=await caches.match(req);if(m)return m;throw e}
}
async function serveEnc(path,req){
  const key=await getKey();
  if(!key) return null;
  let buf;
  try{const res=await netFirst(new Request(path+".enc"));if(!res.ok)return null;buf=new Uint8Array(await res.arrayBuffer())}catch(e){return null}
  let plain;
  try{plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:buf.slice(0,12)},key,buf.slice(12)))}
  catch(e){await delKey();return null}
  const ext=path.split(".").pop(),type=TYPES[ext]||"application/octet-stream";
  const range=req.headers.get("range");
  if(range){const m=/bytes=(\d*)-(\d*)/.exec(range);if(m){let s=m[1]===""?plain.length-(+m[2]):+m[1],e2=m[1]===""||m[2]===""?plain.length-1:Math.min(+m[2],plain.length-1);
    if(s<0)s=0;return new Response(plain.slice(s,e2+1),{status:206,headers:{"Content-Type":type,"Content-Range":`bytes ${s}-${e2}/${plain.length}`,"Content-Length":String(e2-s+1),"Accept-Ranges":"bytes"}})}}
  return new Response(plain,{status:200,headers:{"Content-Type":type,"Content-Length":String(plain.length),"Accept-Ranges":"bytes","Cache-Control":"no-store"}});
}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  let p=decodeURIComponent(u.pathname);if(p.endsWith("/"))p+="index.html";
  if(ENC.has(p)){
    e.respondWith((async()=>{const res=await serveEnc(p,r);if(res)return res;
      if(p.endsWith(".html"))return netFirst(r).catch(()=>new Response("Bağlantı yok",{status:503}));
      return new Response("Kilitli",{status:403})})());
    return}
  if(r.headers.get("range")||r.destination==="audio"||r.destination==="video")return;
  e.respondWith(netFirst(r).catch(()=>r.mode==="navigate"?caches.match(u.pathname.replace(/[^/]*$/,"")):undefined));
});
self.addEventListener("message",async e=>{if(e.data==="lock"){await delKey();const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));e.source&&e.source.postMessage("locked")}});
