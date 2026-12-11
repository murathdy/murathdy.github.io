/* Şifre ekranı: anahtarı bu cihazda saklar, sonra sayfayı şifresi çözülmüş hâliyle açar */
(function(){
var $=function(i){return document.getElementById(i)};
function idb(){return new Promise(function(res,rej){var r=indexedDB.open("murat-lock",1);r.onupgradeneeded=function(){r.result.createObjectStore("k")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function getKey(){return idb().then(function(d){return new Promise(function(res){var q=d.transaction("k").objectStore("k").get("key");q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}})}).catch(function(){return null})}
function putKey(k){return idb().then(function(d){return new Promise(function(res,rej){var t=d.transaction("k","readwrite");t.objectStore("k").put(k,"key");t.oncomplete=res;t.onerror=function(){rej(t.error)}})})}
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function show(id){["lkForm","lkWait","lkErr"].forEach(function(x){$(x).hidden=x!==id})}
/* Safari service worker'ı geç devreye alırsa: sayfayı burada çöz */
async function openInPage(key){var p=location.pathname;if(p.endsWith("/"))p+="index.html";
 var r=await fetch(p+".enc",{cache:"no-cache"});if(!r.ok)throw new Error("yok");var b=new Uint8Array(await r.arrayBuffer());
 var html=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12)));
 var d=new DOMParser().parseFromString(html,"text/html");document.title=d.title||document.title;
 var dh=document.head,db=document.body;dh.innerHTML="";db.innerHTML="";db.removeAttribute("style");
 [].forEach.call(d.head.childNodes,function(n){if(n.nodeName!=="SCRIPT")dh.appendChild(document.importNode(n,true))});
 [].forEach.call(d.body.childNodes,function(n){if(n.nodeName!=="SCRIPT")db.appendChild(document.importNode(n,true))});
 var ss=d.querySelectorAll("script");
 for(var i=0;i<ss.length;i++){var s=ss[i];await new Promise(function(res){var e=document.createElement("script");[].forEach.call(s.attributes,function(a){if(a.name!=="src")e.setAttribute(a.name,a.value)});
  if(s.getAttribute("src")){e.onload=e.onerror=res;e.src=s.getAttribute("src");db.appendChild(e)}else{e.textContent=s.textContent;db.appendChild(e);res()}})}}
async function main(){
  if(!("serviceWorker" in navigator)||!window.crypto||!crypto.subtle||!window.indexedDB){show("lkErr");$("lkErr").textContent="Bu tarayıcı desteklenmiyor. iPhone'da Safari, bilgisayarda Chrome ya da Edge kullan.";return}
  try{await navigator.serviceWorker.register("/sw.js",{scope:"/"})}catch(e){}
  await navigator.serviceWorker.ready;
  var key=await getKey();
  if(key){
    show("lkWait");
    var n=+(sessionStorage.getItem("lkReload")||0);
    if(n<2){sessionStorage.setItem("lkReload",String(n+1));location.reload();return}
    try{await openInPage(key);sessionStorage.removeItem("lkReload");return}catch(e){}
    $("lkWaitT").textContent="Açılamadı. İnternet bağlantını kontrol et, sonra tekrar dene.";$("lkRetry").hidden=false;return}
  show("lkForm");$("lkPw").focus();
}
$("lkRetry").onclick=function(){sessionStorage.removeItem("lkReload");location.reload()};
$("lkShow").onchange=function(){$("lkPw").type=this.checked?"text":"password"};
$("lkForm").onsubmit=async function(e){
  e.preventDefault();var btn=$("lkGo");btn.disabled=true;$("lkMsg").textContent="Kontrol ediliyor…";
  try{
    var cfg=await (await fetch("/lock.json",{cache:"no-cache"})).json();
    var pw=$("lkPw").value.trim().toLowerCase().replace(/\s+/g,"-");
    var base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
    var key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(cfg.salt),iterations:cfg.iter,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
    var c=b64(cfg.check);
    await crypto.subtle.decrypt({name:"AES-GCM",iv:c.slice(0,12)},key,c.slice(12));
    await putKey(key);sessionStorage.removeItem("lkReload");
    $("lkMsg").textContent="✅ Doğru! Açılıyor…";location.reload();
  }catch(err){$("lkMsg").textContent="❌ Şifre yanlış. Tekrar dene.";btn.disabled=false;$("lkPw").select()}
};
main();
})();
