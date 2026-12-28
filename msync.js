/* Uygulamalarım – cihazlar arası anlık senkron (GitHub'daki gizli murathdy-data deposu üzerinden, şifreli) */
(function(){
if(window.__ms)return;
var OWNER="murathdy",DATA="murathdy-data",SITE="murathdy.github.io",API="https://api.github.com";
var EXC=new Set(["murat-lock","radyo-muzik"]);
var LS=null;try{LS=window.localStorage;LS.getItem("x")}catch(e){LS=null}
var P=Storage.prototype,oSet=P.setItem,oRem=P.removeItem,oGet=P.getItem;
var isMeta=function(k){return String(k).indexOf("__ms")===0||String(k).indexOf("__sync")===0||k==="lkReload"};
function mget(k,d){try{var v=oGet.call(LS,k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function mset(k,v){try{oSet.call(LS,k,JSON.stringify(v))}catch(e){}}
var applying=false,timer=null,started=false,listeners=[];
var st={ok:false,msg:"Kurulmadı",last:mget("__msLast",0)};
function emit(){listeners.forEach(function(f){try{f(st)}catch(e){}})}
function setSt(o){Object.assign(st,o);emit()}
/* ---------- değişiklikleri yakala ---------- */
function now(){return Date.now()}
function touch(k,del){if(applying||!LS)return;var kts=mget("__msKts",{}),dl=mget("__msDel",{}),t=now();
  if(del){dl[k]=t;delete kts[k]}else{kts[k]=t;delete dl[k]}mset("__msKts",kts);mset("__msDel",dl);mset("__msLsDirty",1);schedule()}
if(LS){
  P.setItem=function(k,v){var old=this===LS?oGet.call(LS,k):null;oSet.call(this,k,v);if(this===LS&&!isMeta(k)&&old!==String(v))touch(k)};
  P.removeItem=function(k){var had=this===LS&&oGet.call(LS,k)!=null;oRem.call(this,k);if(had&&!isMeta(k))touch(k,true)};
}
function markDb(n){if(applying||EXC.has(n))return;var d=mget("__msDbDirty",{});d[n]=now();mset("__msDbDirty",d);var ts=mget("__msDbTs",{});ts[n]=now();mset("__msDbTs",ts);var k=mget("__msDbs",[]);if(k.indexOf(n)<0){k.push(n);mset("__msDbs",k)}schedule(4000)}
["put","add","delete","clear"].forEach(function(m){var o=IDBObjectStore.prototype[m];IDBObjectStore.prototype[m]=function(){var r=o.apply(this,arguments);try{markDb(this.transaction.db.name)}catch(e){}return r}});
["update","delete"].forEach(function(m){var o=IDBCursor.prototype[m];if(!o)return;IDBCursor.prototype[m]=function(){var r=o.apply(this,arguments);try{var s=this.source;markDb((s.objectStore||s).transaction.db.name)}catch(e){}return r}});
/* yeni açılışta, izlenmeden yapılmış değişiklikleri bul */
function hash(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h}
function scanLs(){if(!LS)return;var hs=mget("__msHash",null),kts=mget("__msKts",{}),dl=mget("__msDel",{}),first=!hs,nh={},t=now(),ch=false;
  for(var i=0;i<LS.length;i++){var k=LS.key(i);if(isMeta(k))continue;var h=hash(oGet.call(LS,k));nh[k]=h;
    if(first){if(!kts[k])kts[k]=1}else if(hs[k]!==h){kts[k]=t;delete dl[k];ch=true}}
  if(hs)Object.keys(hs).forEach(function(k){if(!(k in nh)&&!dl[k]){dl[k]=t;delete kts[k];ch=true}});
  mset("__msHash",nh);mset("__msKts",kts);mset("__msDel",dl);if(ch)mset("__msLsDirty",1)}
/* ---------- yardımcılar ---------- */
function b64e(buf){var u=new Uint8Array(buf),s="",C=32768;for(var i=0;i<u.length;i+=C)s+=String.fromCharCode.apply(null,u.subarray(i,i+C));return btoa(s)}
function b64d(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function lockDb(){return new Promise(function(res,rej){var r=indexedDB.open("murat-lock",1);r.onupgradeneeded=function(){r.result.createObjectStore("k")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function lget(k){return lockDb().then(function(d){return new Promise(function(res){var q=d.transaction("k").objectStore("k").get(k);q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
function lput(k,v){return lockDb().then(function(d){return new Promise(function(res,rej){var t=d.transaction("k","readwrite");t.objectStore("k").put(v,k);t.oncomplete=res;t.onerror=function(){rej(t.error)}})})}
var creds=null,dkey=null;
async function loadCreds(){
  if(creds)return creds;
  var c=await lget("sync");
  if(!c){var key=await lget("key");if(!key)return null;
    try{var r=await fetch("/sync.enc",{cache:"no-cache"});if(!r.ok)return null;var b=new Uint8Array(await r.arrayBuffer());
      c=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12))));await lput("sync",c)}catch(e){return null}}
  creds=c;dkey=await crypto.subtle.importKey("raw",b64d(c.dk),{name:"AES-GCM"},false,["encrypt","decrypt"]);return c}
async function enc(obj){var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},dkey,new TextEncoder().encode(JSON.stringify(obj))));var o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return o}
async function dec(u){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},dkey,u.slice(12))))}
function gh(method,path,body,accept,extra){var h={Authorization:"Bearer "+creds.token,Accept:accept||"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};if(extra)Object.assign(h,extra);
  return fetch(API+path,{method:method,headers:h,body:body?JSON.stringify(body):undefined,cache:"no-store"})}
var SHA=mget("__msSha",{});
async function listFiles(){var r=await gh("GET","/repos/"+OWNER+"/"+DATA+"/contents/data?ref=main");if(r.status===404)return {};if(!r.ok)throw new Error("GitHub "+r.status);
  var a=await r.json(),o={};a.forEach(function(f){o[f.name]=f.sha});return o}
async function getFile(name){var r=await gh("GET","/repos/"+OWNER+"/"+DATA+"/contents/data/"+name+"?ref=main",null,"application/vnd.github.raw");if(!r.ok)throw new Error("GitHub "+r.status);return new Uint8Array(await r.arrayBuffer())}
async function putFile(name,bytes,sha){
  var body={message:"senkron: "+name,content:b64e(bytes),branch:"main"};if(sha)body.sha=sha;
  var r=await gh("PUT","/repos/"+OWNER+"/"+DATA+"/contents/data/"+name,body);
  if(r.status===409||r.status===422){return null}
  if(!r.ok)throw new Error("GitHub "+r.status);var j=await r.json();SHA[name]=j.content.sha;mset("__msSha",SHA);return j.content.sha}
/* ---------- değer dönüştürme (IndexedDB) ---------- */
async function ser(v){
  if(v instanceof Blob)return {__t:"blob",type:v.type,d:b64e(await v.arrayBuffer())};
  if(v instanceof ArrayBuffer)return {__t:"ab",d:b64e(v)};
  if(ArrayBuffer.isView(v))return {__t:"ta",c:v.constructor.name,d:b64e(v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength))};
  if(v instanceof Date)return {__t:"date",d:v.toISOString()};
  if(Array.isArray(v)){var a=[];for(var i=0;i<v.length;i++)a.push(await ser(v[i]));return a}
  if(v&&typeof v==="object"){if(typeof CryptoKey!=="undefined"&&v instanceof CryptoKey)return null;var o={};for(var k in v)if(Object.prototype.hasOwnProperty.call(v,k))o[k]=await ser(v[k]);return o}
  return v}
function deser(v){
  if(Array.isArray(v))return v.map(deser);
  if(v&&typeof v==="object"){
    if(v.__t==="blob")return new Blob([b64d(v.d)],{type:v.type||""});
    if(v.__t==="ab")return b64d(v.d).buffer;
    if(v.__t==="ta"){var C=self[v.c]||Uint8Array,b=b64d(v.d).buffer;return new C(b)}
    if(v.__t==="date")return new Date(v.d);
    var o={};for(var k in v)o[k]=deser(v[k]);return o}
  return v}
function openDb(name,ver,up){return new Promise(function(res,rej){var r=ver?indexedDB.open(name,ver):indexedDB.open(name);if(up)r.onupgradeneeded=function(){up(r.result,r.transaction)};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)};r.onblocked=function(){}})}
function reqP(q){return new Promise(function(res,rej){q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})}
async function exportDb(name){
  var d=await openDb(name),out={version:d.version,stores:[]};
  for(var i=0;i<d.objectStoreNames.length;i++){var sn=d.objectStoreNames[i],s=d.transaction(sn).objectStore(sn);
    var idx=[];for(var j=0;j<s.indexNames.length;j++){var ix=s.index(s.indexNames[j]);idx.push({name:ix.name,keyPath:ix.keyPath,unique:ix.unique,multiEntry:ix.multiEntry})}
    var keys=await reqP(s.getAllKeys()),vals=await reqP(d.transaction(sn).objectStore(sn).getAll()),recs=[];
    for(var k=0;k<keys.length;k++)recs.push([keys[k],await ser(vals[k])]);
    out.stores.push({name:sn,keyPath:s.keyPath,autoIncrement:s.autoIncrement,indexes:idx,records:recs})}
  d.close();return out}
async function importDb(name,data){
  var exists=true;try{if(indexedDB.databases)exists=(await indexedDB.databases()).some(function(x){return x.name===name})}catch(e){}
  var mk=function(list){return function(db){list.forEach(function(s){if(db.objectStoreNames.contains(s.name))return;var o=db.createObjectStore(s.name,{keyPath:s.keyPath==null?undefined:s.keyPath,autoIncrement:!!s.autoIncrement});(s.indexes||[]).forEach(function(ix){try{o.createIndex(ix.name,ix.keyPath,{unique:ix.unique,multiEntry:ix.multiEntry})}catch(e){}})})}};
  var d=exists?await openDb(name):await openDb(name,data.version||1,mk(data.stores)),missing=data.stores.filter(function(s){return !d.objectStoreNames.contains(s.name)});
  if(missing.length){var v=Math.max(d.version+1,data.version);d.close();
    d=await openDb(name,v,mk(missing))}
  var names=data.stores.map(function(s){return s.name});
  await new Promise(function(res,rej){var t=d.transaction(names,"readwrite");
    data.stores.forEach(function(s){var o=t.objectStore(s.name);o.clear();s.records.forEach(function(r){var v=deser(r[1]);if(o.keyPath!=null)o.put(v);else o.put(v,r[0])})});
    t.oncomplete=res;t.onerror=function(){rej(t.error)};t.onabort=function(){rej(t.error)}});
  d.close()}
/* ---------- çekme / gönderme ---------- */
var changedRemote=false;
async function pullLs(remote){var kts=mget("__msKts",{}),dl=mget("__msDel",{}),ch=false,need=false;
  applying=true;
  Object.keys(remote.vals||{}).forEach(function(k){var rt=(remote.kts||{})[k]||1,lt=Math.max(kts[k]||0,dl[k]||0);if(rt>lt){if(oGet.call(LS,k)!==remote.vals[k]){oSet.call(LS,k,remote.vals[k]);ch=true}kts[k]=rt;delete dl[k]}});
  Object.keys(remote.del||{}).forEach(function(k){var rt=remote.del[k],lt=Math.max(kts[k]||0,dl[k]||0);if(rt>lt){if(oGet.call(LS,k)!=null){oRem.call(LS,k);ch=true}dl[k]=rt;delete kts[k]}});
  applying=false;
  Object.keys(kts).forEach(function(k){var rt=Math.max((remote.kts||{})[k]||0,(remote.del||{})[k]||0);if(kts[k]>rt)need=true});
  Object.keys(dl).forEach(function(k){var rt=Math.max((remote.kts||{})[k]||0,(remote.del||{})[k]||0);if(dl[k]>rt)need=true});
  mset("__msKts",kts);mset("__msDel",dl);
  var hs={};for(var i=0;i<LS.length;i++){var k=LS.key(i);if(!isMeta(k))hs[k]=hash(oGet.call(LS,k))}mset("__msHash",hs);
  if(need)mset("__msLsDirty",1);if(ch)changedRemote=true}
async function pushLs(sha){var kts=mget("__msKts",{}),dl=mget("__msDel",{}),vals={};
  for(var i=0;i<LS.length;i++){var k=LS.key(i);if(isMeta(k))continue;var v=oGet.call(LS,k);if(v!=null&&v.length<2000000){vals[k]=v;if(!kts[k])kts[k]=1}}
  mset("__msKts",kts);
  var ok=await putFile("ls.enc",await enc({ts:now(),vals:vals,kts:kts,del:dl}),sha);
  if(ok)oRem.call(LS,"__msLsDirty");return ok}
var busy=false,again=false;
async function cycle(){
  if(busy){again=true;return}busy=true;
  try{
    if(!(await loadCreds())){setSt({ok:false,msg:creds===null?"Kurulmadı":"Kilitli"});return}
    if(!navigator.onLine){setSt({ok:true,msg:"İnternet yok · değişiklikler cihazda bekliyor"});return}
    var files=await listFiles();
    // localStorage
    if(files["ls.enc"]&&files["ls.enc"]!==SHA["ls.enc"]){await pullLs(await dec(await getFile("ls.enc")));SHA["ls.enc"]=files["ls.enc"];mset("__msSha",SHA)}
    if(mget("__msLsDirty",0)){if(!(await pushLs(files["ls.enc"]||null))){SHA["ls.enc"]=null;mset("__msSha",SHA);again=true}}
    // IndexedDB
    var dbts=mget("__msDbTs",{}),dirty=mget("__msDbDirty",{}),known=mget("__msDbs",[]);
    var remoteDbs=Object.keys(files).filter(function(f){return f.indexOf("idb-")===0}).map(function(f){return decodeURIComponent(f.slice(4,-4))});
    for(var i=0;i<remoteDbs.length;i++){var n=remoteDbs[i],fn="idb-"+encodeURIComponent(n)+".enc";
      if(files[fn]===SHA[fn])continue;
      var data=await dec(await getFile(fn));
      if((data.ts||0)>(dbts[n]||0)&&!dirty[n]){applying=true;try{await importDb(n,data.db)}finally{applying=false}dbts[n]=data.ts;changedRemote=true;if(known.indexOf(n)<0)known.push(n)}
      else if((data.ts||0)>(dbts[n]||0)&&dirty[n]&&dirty[n]<data.ts){applying=true;try{await importDb(n,data.db)}finally{applying=false}dbts[n]=data.ts;delete dirty[n];changedRemote=true}
      SHA[fn]=files[fn]}
    mset("__msSha",SHA);mset("__msDbTs",dbts);mset("__msDbs",known);mset("__msDbDirty",dirty);
    for(var n2 in dirty){var fn2="idb-"+encodeURIComponent(n2)+".enc";var ts=dbts[n2]||now();
      var ok=await putFile(fn2,await enc({ts:ts,db:await exportDb(n2)}),files[fn2]||null);
      if(ok){var dd=mget("__msDbDirty",{});if(dd[n2]===dirty[n2])delete dd[n2];mset("__msDbDirty",dd)}else{SHA[fn2]=null;again=true}}
    st.last=now();mset("__msLast",st.last);setSt({ok:true,msg:"Senkron açık"});
    if(changedRemote){changedRemote=false;onRemote()}
  }catch(e){setSt({ok:!!creds,msg:"Senkron hatası: "+(e&&e.message||e)})}
  finally{busy=false;if(again){again=false;schedule(1500)}}}
function schedule(ms){clearTimeout(timer);timer=setTimeout(cycle,ms||2000)}
var loadedAt=now();
function onRemote(){
  if(now()-loadedAt<6000&&!sessionStorage.getItem("__msReloaded")){sessionStorage.setItem("__msReloaded","1");location.reload();return}
  var b=document.getElementById("__msBan");if(!b){b=document.createElement("div");b.id="__msBan";
    b.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 56px);z-index:2147483003;background:#2a1534;color:#fff;border-radius:999px;padding:8px 8px 8px 16px;font:600 14px system-ui,sans-serif;box-shadow:0 6px 20px #0005;display:flex;gap:10px;align-items:center";
    b.innerHTML='🔄 Diğer cihazda güncellendi <button type="button" style="border:0;border-radius:999px;background:#ffb703;color:#2a1534;font:700 14px system-ui;min-height:34px;padding:0 14px;cursor:pointer">Yenile</button>';
    b.querySelector("button").onclick=function(){location.reload()};document.body.appendChild(b)}}
/* ---------- kurulum (sadece bir kez, bilgisayarda) ---------- */
async function setup(token,password){
  token=String(token||"").trim();if(!token)throw new Error("Kodu yapıştır.");
  var h={Authorization:"Bearer "+token,Accept:"application/vnd.github+json"};
  var r=await fetch(API+"/repos/"+OWNER+"/"+DATA,{headers:h});if(!r.ok)throw new Error("Kod murathdy-data deposuna erişemiyor ("+r.status+"). Depoyu ve izinleri kontrol et.");
  var r2=await fetch(API+"/repos/"+OWNER+"/"+SITE,{headers:h});if(!r2.ok)throw new Error("Kod murathdy.github.io deposuna erişemiyor ("+r2.status+").");
  var cfg=await (await fetch("/lock.json",{cache:"no-cache"})).json();
  var pw=String(password||"").trim().toLowerCase().replace(/\s+/g,"-");
  var base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  var key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b64d(cfg.salt),iterations:cfg.iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  var c=b64d(cfg.check);try{await crypto.subtle.decrypt({name:"AES-GCM",iv:c.slice(0,12)},key,c.slice(12))}catch(e){throw new Error("Site şifresi yanlış.")}
  var old=null;try{var ex=await fetch("/sync.enc",{cache:"no-cache"});if(ex.ok){var eb=new Uint8Array(await ex.arrayBuffer());old=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:eb.slice(0,12)},key,eb.slice(12))))}}catch(e){}
  var cr={token:token,dk:old&&old.dk?old.dk:b64e(crypto.getRandomValues(new Uint8Array(32)))};
  var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,new TextEncoder().encode(JSON.stringify(cr))));
  var o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);
  var cur=await fetch(API+"/repos/"+OWNER+"/"+SITE+"/contents/sync.enc?ref=main",{headers:h});var sha=cur.ok?(await cur.json()).sha:undefined;
  var put=await fetch(API+"/repos/"+OWNER+"/"+SITE+"/contents/sync.enc",{method:"PUT",headers:h,body:JSON.stringify({message:"Senkron anahtarı",content:b64e(o),sha:sha,branch:"main"})});
  if(!put.ok)throw new Error("Kurulum kaydedilemedi ("+put.status+").");
  await lput("sync",cr);creds=null;
  // bu cihazdaki her şeyi ilk kez gönder
  mset("__msLsDirty",1);var all=mget("__msDbs",[]);try{if(indexedDB.databases){(await indexedDB.databases()).forEach(function(d){if(d.name&&!EXC.has(d.name)&&all.indexOf(d.name)<0)all.push(d.name)})}}catch(e){}
  mset("__msDbs",all);var dd=mget("__msDbDirty",{}),ts=mget("__msDbTs",{});all.forEach(function(n){dd[n]=dd[n]||now();ts[n]=ts[n]||now()});mset("__msDbDirty",dd);mset("__msDbTs",ts);
  await cycle();return true}
window.__ms={status:function(){return st},on:function(f){listeners.push(f);f(st)},setup:setup,syncNow:function(){return cycle()}};
function start(){if(started)return;started=true;scanLs();cycle();
  setInterval(function(){if(!document.hidden)cycle()},10000);
  addEventListener("online",function(){cycle()});document.addEventListener("visibilitychange",function(){if(!document.hidden)cycle()});
  addEventListener("pagehide",function(){if(mget("__msLsDirty",0))cycle()})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
