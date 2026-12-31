// New Year 2027: the card, the wiring, the locked opening and characters, and scrambled boards.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
const c={};vm.runInNewContext(fs.readFileSync('hub/newyear/home-card.js','utf8'),{window:c});const L=c.FOSNewYearCard,cards=[{dest:'home'},{dest:'academy'}];
L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,newyear,academy');for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const pack=JSON.parse(fs.readFileSync('hub/newyear/pack.json','utf8'));assert.deepEqual(Object.keys(pack),['opener','daddy','mummy','elsie','emma']);
for(const f of Object.values(pack)){const b=fs.readFileSync('hub/newyear/'+f).subarray(0,64).toString('latin1');assert(!/ftyp|WEBP/.test(b),'must be scrambled');}
assert(!fs.readdirSync('hub/newyear').some(f=>/\.(mp4|webp|png)$/.test(f)),'no open copy of the opening or the characters');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosNewyearKey'",'window.fosNewyearCleanup()','window.fosNewyearOpen(opts)','dest.eq.newyear',"'view-newyear'"])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-newyear-r\d+\.js/,/newyear\/style\.css/,/newyear\/home-card\.js/,/newyear\/boards\.js/,/FOSNewYear\.busy/])assert(t.test(i),String(t));
// A picture leaves scrambled, and comes back only with the key and only under its own name.
const store={},w={crypto,atob,btoa,URL:{createObjectURL:b=>b}};
const fetch=async(u,o)=>{const n=u.split('/').pop();if(o.method==='POST'){store[n]=o.body;return {ok:true,json:async()=>({})};}return {ok:true,arrayBuffer:async()=>store[n].slice().buffer};};
vm.runInNewContext(fs.readFileSync('hub/newyear/boards.js','utf8'),{window:w,fetch,crypto,atob,btoa,Uint8Array,TextEncoder,TextDecoder,URL:w.URL,Blob,Promise});
const V=w.FOSBoards,mk=()=>crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),k=await mk();
const it=await V.add(k,'elsie','W',new TextEncoder().encode('Paint every day'));assert.match(it.name,/^elsie-\d{13}-[a-z0-9]{8}\.bin$/);
assert(!Buffer.from(store[it.name]).includes('Paint'));assert.equal((await V.get(k,it)).words,'Paint every day');
await assert.rejects(V.get(await mk(),it));store['emma-1'+it.name.slice(7)]=store[it.name];await assert.rejects(V.get(k,{name:'emma-1'+it.name.slice(7)}));
const all=fs.readFileSync('hub/newyear/index.html','utf8')+fs.readFileSync('hub/fos-newyear.js','utf8');assert(!/fosRoundupOpen|id="code"|#k=/.test(all),'no code is asked for');
console.log('PASS: New Year 2027 card, wiring, no code, and boards that come back.');
})();
