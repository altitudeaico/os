/* Vision boards: shared by the TV (fos-newyear.js) and the phone page (hub/newyear/index.html).
   No code is asked for (Bolaji's choice, 31 Dec 2026). Pictures are still scrambled in the public store, so they do
   not show up there as open photos, but the key below is public: anyone who finds the phone page can see the boards.
   Pictures sent before that change used the 2026 film's key; they still open where the film's code is known.
   File name: <who>-<time>-<random>.bin. What is inside: 1 byte (I picture, W words) then the content. */
(function(g){'use strict';
var U='https://fypwabbhxnnwcpfjwrda.supabase.co/storage/v1/',K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4';
var BUCKET='os-assets',DIR='visionboards2027',SAVED='fos-roundup-key',OPEN='m/3U8cXYsUKr/S/64qU2a9ka0L65JuHVgbBQB8X71nc=',S=g.crypto&&g.crypto.subtle;
var WHO=[{id:'daddy',name:'Daddy',c:'#F6B62F',ink:'#1C1411'},{id:'mummy',name:'Mummy',c:'#19A69F',ink:'#1C1411'},{id:'elsie',name:'Elsie',c:'#EF5B2B',ink:'#1C1411'},{id:'emma',name:'Emma',c:'#D8366B',ink:'#FFF1D8'},{id:'family',name:'All of us',c:'#FFF1D8',ink:'#1C1411'}];
var NAME=/^(daddy|mummy|elsie|emma|family)-(\d{13})-([a-z0-9]{8})\.bin$/;
function b64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0);});}
function key(){return S.importKey('raw',b64(OPEN),'AES-GCM',false,['encrypt','decrypt']);}
function filmKey(){var r=null;try{r=g.localStorage.getItem(SAVED);}catch(e){}return r?S.importKey('raw',b64(r),'AES-GCM',false,['decrypt']):Promise.reject(new Error('locked'));}
function open(k,b,name){var a={name:'AES-GCM',iv:b.subarray(0,12)};if(name)a.additionalData=new TextEncoder().encode(name);return S.decrypt(a,k,b.subarray(12)).then(function(x){return new Uint8Array(x);});}
function call(path,o){o=o||{};var h={apikey:K,Authorization:'Bearer '+K};Object.keys(o.headers||{}).forEach(function(n){h[n]=o.headers[n];});return fetch(U+path,{method:o.method||'GET',headers:h,body:o.body,cache:'no-store'}).then(function(r){if(!r.ok)return r.text().then(function(t){throw new Error(r.status+' '+t.slice(0,120));});return r;});}
function list(){var all=[];function page(n){return call('object/list/'+BUCKET,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefix:DIR+'/',limit:200,offset:n,sortBy:{column:'name',order:'asc'}})}).then(function(r){return r.json();}).then(function(j){j.forEach(function(o){var m=NAME.exec(o.name);if(m)all.push({name:o.name,who:m[1],at:+m[2]});});return j.length===200&&n<2000?page(n+200):all;});}
 return page(0).then(function(a){return a.sort(function(x,y){return x.at-y.at;});});}
function add(k,who,kind,bytes){var r=Array.from(g.crypto.getRandomValues(new Uint8Array(8)),function(x){return 'abcdefghijklmnopqrstuvwxyz234567'[x%32];}).join(''),name=who+'-'+Date.now()+'-'+r+'.bin',b=new Uint8Array(bytes.length+1),iv=g.crypto.getRandomValues(new Uint8Array(12));b[0]=kind.charCodeAt(0);b.set(bytes,1);
 return S.encrypt({name:'AES-GCM',iv:iv,additionalData:new TextEncoder().encode(name)},k,b).then(function(c){var o=new Uint8Array(12+c.byteLength);o.set(iv);o.set(new Uint8Array(c),12);return call('object/'+BUCKET+'/'+DIR+'/'+name,{method:'POST',headers:{'Content-Type':'application/octet-stream','x-upsert':'false','cache-control':'31536000'},body:o});}).then(function(){return {name:name,who:who,at:Date.now()};});}
function get(k,it){return call('object/public/'+BUCKET+'/'+DIR+'/'+it.name).then(function(r){return r.arrayBuffer();}).then(function(b){var u=new Uint8Array(b);return open(k,u,it.name).catch(function(){return filmKey().then(function(f){return open(f,u,it.name);});});}).then(function(b){return b[0]===87?{words:new TextDecoder().decode(b.subarray(1))}:{url:URL.createObjectURL(new Blob([b.subarray(1)],{type:'image/jpeg'}))};});}
function drop(it){return call('object/'+BUCKET,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:[DIR+'/'+it.name]})}).then(function(r){return r.json();}).then(function(j){if(!Array.isArray(j)||!j.length)throw new Error('not removed');});}
var packing=null;
function pack(k,name,type){packing=packing||fetch('/hub/newyear/pack.json',{cache:'no-store'}).then(function(r){return r.json();}).catch(function(e){packing=null;throw e;});return packing.then(function(p){return fetch('/hub/newyear/'+p[name]);}).then(function(r){if(!r.ok)throw new Error('missing');return r.arrayBuffer();}).then(function(b){return open(k,new Uint8Array(b));}).then(function(b){return URL.createObjectURL(new Blob([b],{type:type}));});}
g.FOSBoards={who:WHO,key:key,list:list,add:add,get:get,drop:drop,pack:pack,able:!!S};
})(window);
