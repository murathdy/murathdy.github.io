/* Bağımsız uygulama kabuğu: ana ekrana ekle / yükle + internetsiz çalışma */
(function(){
var me=document.currentScript,NAME=(me&&me.dataset.name)||document.title,ICON=(me&&me.dataset.iconUrl)||"icon-192.png";
var URL0=location.href.split("#")[0].split("?")[0];
var standalone=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
if("serviceWorker" in navigator){addEventListener("load",function(){navigator.serviceWorker.register((me&&me.dataset.sw)||"/sw.js",{scope:"/"}).catch(function(){})})}
var deferred=null;
function directBtn(){var b=document.getElementById("__apBtn");if(!b||!deferred||standalone)return;b.textContent="💻 Uygulama olarak yükle";b.style.display="";b.style.background="#2a1534";b.style.color="#fff";b.style.fontSize="16px";b.style.minHeight="48px";
  b.onclick=function(){if(!deferred)return;deferred.prompt();deferred.userChoice.then(function(r){deferred=null;if(r&&r.outcome==="accepted")b.style.display="none"})}}
addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;var b=document.getElementById("__apInst");if(b)b.hidden=false;directBtn()});
addEventListener("appinstalled",function(){var b=document.getElementById("__apBtn");if(b)b.style.display="none"});
function boot(){
if(!window.__ms){var ms=document.createElement("script");ms.src="/msync.js";document.head.appendChild(ms)}
var st=document.createElement("style");st.textContent="#__apBtn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:#ffb703;color:#2a1534;font:600 14px/1 system-ui,sans-serif;box-shadow:0 4px 14px #0003;cursor:pointer}#__apTop{display:flex;align-items:center;gap:8px;background:#2a1534;color:#fff;padding:calc(env(safe-area-inset-top) + 6px) 12px 6px;font:600 15px/1 system-ui,sans-serif;position:relative;z-index:2147482999}#__apTop a{color:#fff;text-decoration:none;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px 0 8px;border-radius:999px;background:rgba(255,255,255,.12)}#__apTop a:focus-visible{outline:3px solid #ffb703;outline-offset:2px}#__apOv{position:fixed;inset:0;z-index:2147483001;background:#000a;display:none;place-items:center;padding:16px}#__apOv.show{display:grid}#__apBox{background:#fff;color:#222;border-radius:18px;padding:20px;max-width:440px;width:100%;max-height:90vh;overflow-y:auto;font:15px/1.5 system-ui,sans-serif}#__apBox h2{margin:0 0 8px;font-size:20px;display:flex;align-items:center;gap:10px}#__apBox h2 img{width:44px;height:44px;border-radius:11px}#__apBox ol{padding-left:20px;margin:6px 0}#__apBox input{flex:1 1 200px;font:16px system-ui,sans-serif;min-height:44px;border-radius:10px;border:1.5px solid #ccc;padding:0 10px;background:#f6f6f6;color:#222}#__apBox button{min-height:44px;border-radius:999px;border:0;padding:0 16px;font:600 15px system-ui,sans-serif;background:#ffb703;color:#2a1534;cursor:pointer}#__apBox .pc{background:#f1f5f9;border-radius:12px;padding:12px;margin:12px 0}#__apInst{background:#2a1534!important;color:#fff!important;width:100%;margin-top:8px}";
document.head.appendChild(st);
var w=document.createElement("div");
w.innerHTML='<button id="__apBtn" type="button">📲 Uygulama olarak ekle</button><div id="__apOv" role="dialog" aria-label="Ana ekrana ekle"><div id="__apBox"><h2><img alt="" src="'+ICON+'"><span id="__apName"></span></h2><p style="margin:0 0 6px"><b>Uygulamanın linki</b> (kopyala, tarayıcının adres çubuğuna yapıştır):</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="__apLink" readonly aria-label="Uygulama linki"><button id="__apCopy" type="button">Linki kopyala</button></div><p id="__apMsg" style="font-size:13px;color:#666;margin:6px 0 0">Claude hesabı gerekmez. Bir kez açtıktan sonra internetsiz de çalışır.</p><div class="pc"><b>💻 Bilgisayar (Chrome / Edge)</b><div style="font-size:14px;margin-top:4px">Adres çubuğunun sağındaki <b>Yükle</b> simgesine bas ya da ⋮ menü → <b>Yayınla, kaydet ve paylaş</b> → <b>Sayfayı uygulama olarak yükle</b>. Kendi penceresi ve simgesiyle açılır.</div><button id="__apInst" type="button" hidden>💻 Şimdi uygulama olarak yükle</button></div><p style="margin:0"><b>📱 iPhone (Safari):</b></p><ol><li>Linki Safari\'de aç.</li><li>Alttaki <b>Paylaş</b> düğmesine dokun.</li><li><b>Ana Ekrana Ekle</b> → <b>Ekle</b>.</li></ol><p style="margin:0"><b>Android (Chrome):</b> ⋮ menü → <b>Ana ekrana ekle</b> / <b>Uygulamayı yükle</b>.</p><p style="font-size:13px;color:#666">Verilerin bu cihazda saklanır.</p><button id="__apClose" type="button" style="width:100%">Tamam</button><button id="__apPre" type="button" style="width:100%;margin-top:8px;background:#e8f5ee;color:#14532d">📥 İnternetsiz kullanım için hepsini indir</button><div id="__apPreMsg" style="font-size:13px;color:#14532d;margin-top:4px"></div><button id="__apLock" type="button" style="width:100%;margin-top:8px;background:#eee;color:#333">🔒 Bu cihazda kilitle (şifre tekrar sorulsun)</button></div></div>';
while(w.firstChild)document.body.appendChild(w.firstChild);
var HOME=location.pathname!=="/"&&location.pathname!=="/index.html";
if(HOME){var tb=document.createElement("div");tb.id="__apTop";tb.innerHTML='<a href="/" aria-label="Uygulamalarım ana sayfasına dön">‹ 🏠 Uygulamalarım</a><button type="button" id="__apOff" style="margin-left:auto;color:#fff;background:rgba(255,255,255,.12);border:0;border-radius:999px;min-height:36px;padding:0 12px;font:600 14px system-ui,sans-serif;cursor:pointer">📥 İnternetsiz</button>';document.body.insertBefore(tb,document.body.firstChild)}
var $=function(i){return document.getElementById(i)},ov=$("__apOv"),open=function(){ov.classList.add("show")};
$("__apLink").value=URL0;$("__apName").textContent=NAME;
if(deferred){$("__apInst").hidden=false;setTimeout(directBtn,0)}
var isNative=function(e){return e.id!=="__apBtn"&&!ov.contains(e)&&/ana\s*ekran/i.test((e.textContent||"")+" "+(e.getAttribute("aria-label")||"")+" "+(e.getAttribute("title")||""))};
if(standalone||[].some.call(document.querySelectorAll("button,a,[role=button]"),isNative))$("__apBtn").style.display="none";
$("__apBtn").onclick=open;
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("button,a,[role=button]");if(t&&isNative(t)){e.preventDefault();e.stopImmediatePropagation();open()}},true);
window.__apPrecache=function(pre,show){var c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!c){show("Önce sayfayı bir kez yenile, sonra tekrar bas.");return}
  show("İndiriliyor…");navigator.serviceWorker.addEventListener("message",function h(e){var d=e.data;if(d&&d.type==="precache"){show(d.done>=d.total?"✅ Hazır! "+(pre==="/"?"Bütün uygulamalar":"Bu uygulama")+" artık internetsiz de çalışır.":"İndiriliyor… "+d.done+" / "+d.total)}});
  c.postMessage({type:"precache",prefix:pre})};
$("__apPre").onclick=function(){__apPrecache(location.pathname.replace(/[^/]*$/,""),function(t){$("__apPreMsg").textContent=t})};
var off=$("__apOff");if(off)off.onclick=function(){var t0=off.textContent;__apPrecache(location.pathname.replace(/[^/]*$/,""),function(t){off.textContent=t.length>28?t.slice(0,2)+" "+t.replace(/^\S+\s/,"").slice(0,26)+"…":t;if(t.indexOf("✅")===0)setTimeout(function(){off.textContent="✅ İnternetsiz hazır"},1500)})};
$("__apLock").onclick=function(){var c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!c){location.href="/";return}
  navigator.serviceWorker.addEventListener("message",function(e){if(e.data==="locked")location.href="/"});c.postMessage("lock");setTimeout(function(){location.href="/"},1500)};
$("__apClose").onclick=function(){ov.classList.remove("show")};
ov.onclick=function(e){if(e.target===ov)ov.classList.remove("show")};
$("__apCopy").onclick=function(){var i=$("__apLink"),ok=function(){$("__apMsg").textContent="Kopyalandı! Tarayıcının adres çubuğuna yapıştır."};
  try{navigator.clipboard.writeText(i.value).then(ok,function(){i.select();try{document.execCommand("copy");ok()}catch(e){}})}catch(e){i.select();try{document.execCommand("copy");ok()}catch(e2){}}};
$("__apInst").onclick=function(){if(!deferred)return;deferred.prompt();deferred.userChoice.then(function(){deferred=null;$("__apInst").hidden=true})};
function fit(){var b=$("__apBtn");if(!b)return;var h=0;b.style.visibility="hidden";
  document.body.querySelectorAll("nav,footer,div,section,header").forEach(function(e){if(e.closest("#__apOv")||e.id==="__apTop")return;var s=getComputedStyle(e);
    if((s.position==="fixed"||s.position==="sticky")&&s.display!=="none"&&s.visibility!=="hidden"){var r=e.getBoundingClientRect();
      if(r.bottom>=innerHeight-2&&r.top>innerHeight*.55&&r.width>innerWidth*.4)h=Math.max(h,innerHeight-r.top)}});
  var bt=h?(h+10)+"px":"";b.style.bottom=bt;b.style.visibility="";}
setTimeout(fit,800);setTimeout(fit,2500);addEventListener("resize",fit);
}
if(document.body)boot();else document.addEventListener("DOMContentLoaded",boot);
})();
