/* Kitaplarım – Claude'suz sürüm: Claude'un veritabanı/dosya özelliklerinin yerine bu cihazda çalışan karşılıkları */
(function(){
var SEED=[{"id": "de-brief-onder-de-vloer", "addedAt": "2026-11-18T18:55:00Z", "chapters": 30, "contentAssetId": "fa1d92ec014098a1af160b08e348b520", "description": "İzmirli Elif, Amsterdam'ın Jordaan semtindeki eski evinin döşemesinin altında kırmızı bir kutu ve içinde savaş yıllarından kalma bir mektup bulur. Mektubun izini sürerken komşusu Kees'le, Johanna de Vries'in hikâyesiyle ve kendi ailesinin suskunluklarıyla yüzleşir. Hollandaca A0 seviyesinde kısa cümlelerle başlar, C1 seviyesinde biter. Her bölümde kelime listesi, dil bilgisi notu ve Türkçe ana fikir var; ileri bölümlerde \"Uit de krant\" okuma metinleri de bulunuyor.\nBu kitapta cümle cümle Türkçe çeviri yok: bir kelimeye dokunarak anlamını görebilirsin.", "language": "Hollandaca → Türkçe", "levelRange": "A0–C1", "levels": ["A0", "A1", "A2", "B1", "B2", "C1"], "pdfAssetId": "8e142aff0781594f139b0783993a210c", "subtitle": "Döşemenin altındaki mektup · Elif'in günlüğü", "title": "De brief onder de vloer", "words": 32652}, {"id": "het-leven-begint-opnieuw", "addedAt": "2026-11-18T18:40:00Z", "chapters": 100, "contentAssetId": "4ab40716422c6021ee7a49679f5d5218", "description": "Türkiye'den Hollanda'ya gelen 42 yaşındaki Daniel'in sıfırdan kurduğu yeni hayatı. İş, dil, gönüllülük, ayrımcılık, aile ve babasıyla son yüzleşme. Hollandaca A0 seviyesinde kısa cümlelerle başlar ve C1 seviyesinde deyimlerle zenginleşmiş edebî bir dille biter. Her cümlenin altında Türkçe çevirisi, bölüm sonlarında kelime listesi ve deyimler, kısım sonlarında cevaplı sorular var.\nBölüm 56–100, 18 Kasım 2026'da C1'e ulaşacak şekilde yeniden yazıldı.", "language": "Hollandaca → Türkçe", "levelRange": "A0–C1", "levels": ["A0", "A1", "A2", "B1", "B2", "C1"], "pdfAssetId": "c8097b7e039c97ed71a9aa8899d9a2e9", "subtitle": "Hayat yeniden başlıyor", "title": "Het leven begint opnieuw", "words": 25356}];
function open(){return new Promise(function(res,rej){var r=indexedDB.open("kit-local",1);r.onupgradeneeded=function(){r.result.createObjectStore("docs");r.result.createObjectStore("meta")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
var dbp=open();
function tx(store,mode,fn){return dbp.then(function(d){return new Promise(function(res,rej){var t=d.transaction(store,mode),s=t.objectStore(store),out;var r=fn(s);if(r)r.onsuccess=function(){out=r.result};t.oncomplete=function(){res(out)};t.onerror=function(){rej(t.error)}})})}
function blobDb(){return new Promise(function(res,rej){var r=indexedDB.open("kit-blobs",1);r.onupgradeneeded=function(){r.result.createObjectStore("b")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
var listeners=[];
function notify(){listeners.slice().forEach(function(l){l()})}
function allDocs(){return tx("docs","readonly",function(s){return s.getAll()}).then(function(vals){return tx("docs","readonly",function(s){return s.getAllKeys()}).then(function(keys){return keys.map(function(k,i){return [k,vals[i]]})})})}
function mkSnap(id,v){return {id:id,exists:v!==undefined&&v!==null,data:function(){return v==null?undefined:JSON.parse(JSON.stringify(v))}}}
function DocRef(path){var p=path.split("/"),id=p[p.length-1];
  return {id:id,path:path,
    get:function(){return tx("docs","readonly",function(s){return s.get(path)}).then(function(v){return mkSnap(id,v)})},
    set:function(data){return tx("docs","readwrite",function(s){s.put(JSON.parse(JSON.stringify(data)),path)}).then(notify)},
    update:function(data){var self=this;return self.get().then(function(sn){return self.set(Object.assign({},sn.data()||{},data))})},
    delete:function(){return tx("docs","readwrite",function(s){s.delete(path)}).then(notify)},
    onSnapshot:function(cb,err){var run=function(){tx("docs","readonly",function(s){return s.get(path)}).then(function(v){try{cb(mkSnap(id,v))}catch(e){}},function(e){err&&err(e)})};listeners.push(run);setTimeout(run,0);return function(){listeners=listeners.filter(function(x){return x!==run})}}}}
function ColRef(path){var pre=path+"/";
  function snap(){return allDocs().then(function(all){var docs=all.filter(function(kv){var k=kv[0];return k.indexOf(pre)===0&&k.slice(pre.length).indexOf("/")<0}).map(function(kv){return mkSnap(kv[0].slice(pre.length),kv[1])});
    return {docs:docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false},forEach:function(f){docs.forEach(f)}}})}
  return {path:path,doc:function(id){return DocRef(pre+(id||Math.random().toString(36).slice(2)))},
    get:snap,
    onSnapshot:function(cb,err){var run=function(){snap().then(function(s){try{cb(s)}catch(e){}},function(e){err&&err(e)})};listeners.push(run);setTimeout(run,0);return function(){listeners=listeners.filter(function(x){return x!==run})}}}}
var ready=tx("meta","readonly",function(s){return s.get("seeded")}).then(function(v){if(v)return;
  return tx("docs","readwrite",function(s){SEED.forEach(function(b){var d=Object.assign({},b);delete d.id;s.put(d,"books/"+b.id)})}).then(function(){return tx("meta","readwrite",function(s){s.put(true,"seeded")})})});
var db={collection:function(p){return ColRef(p)},doc:function(p){return DocRef(p)}};
var user={id:function(){return Promise.resolve("me")},canEdit:function(){return Promise.resolve(true)},name:function(){return Promise.resolve("Murat")}};
var assets={upload:function(blob){var id="u"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
    return blobDb().then(function(d){return new Promise(function(res,rej){var t=d.transaction("b","readwrite");t.objectStore("b").put(blob,id);t.oncomplete=function(){res({id:id,url:"/_blob/"+id,sizeBytes:blob.size,contentType:blob.type})};t.onerror=function(){rej(t.error)}})})},
  list:function(){return Promise.resolve({assets:[],usage:{}})},
  delete:function(id){return blobDb().then(function(d){return new Promise(function(res){var t=d.transaction("b","readwrite");t.objectStore("b").delete(id);t.oncomplete=res;t.onerror=res})})}};
var map={db:db,user:user,assets:assets};
window.claude={use:function(n){return ready.then(function(){return map[n]||null},function(){return map[n]||null})}};
})();
