// You Showed Up: the card, the wiring and the locked film.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/showedup/home-card.js','utf8'),{window:c});const L=c.FOSShowedUpCard,cards=[{dest:'home'},{dest:'academy'}];
L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,showedup,academy');for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const j=JSON.parse(fs.readFileSync('hub/showedup/lock.json','utf8')),b=fs.readFileSync('hub/showedup/'+j.film);
assert.deepEqual(Object.keys(j).sort(),['check','film','rounds','salt','size'],'lock.json must never hold the key or the code');assert.equal(b.length,j.size);assert(b.length<50e6);assert.equal(b.subarray(0,64).indexOf('ftyp'),-1,'the film must be scrambled');
assert(!fs.readdirSync('hub/showedup').some(f=>/\.(mp4|m4v|webm)$/.test(f)),'no open copy of the film');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosShowedupKey'",'window.fosShowedupCleanup()','window.fosShowedupOpen(opts)','dest.eq.showedup',"'view-showedup'"])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-showedup-r\d+\.js/,/showedup\/style\.css/,/showedup\/home-card\.js/,/FOSShowedUp\.busy/])assert(t.test(i),String(t));
console.log('PASS: You Showed Up card, wiring and locked film.');
