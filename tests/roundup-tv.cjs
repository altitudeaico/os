// Look What We Made: the card, the wiring and the locked film.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/roundup2026/home-card.js','utf8'),{window:c});const L=c.FOSRoundupCard,cards=[{dest:'home'},{dest:'academy'}];
L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,roundup2026,academy');for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const j=JSON.parse(fs.readFileSync('hub/roundup2026/lock.json','utf8'));
assert.deepEqual(Object.keys(j).sort(),['check','parts','rounds','salt'],'lock.json must never hold the key or the code');for(const p of j.parts){const b=fs.readFileSync('hub/roundup2026/'+p.file);assert.equal(b.length,p.size);assert(b.length<50e6);assert.equal(b.subarray(0,64).indexOf('ftyp'),-1,'the film must be scrambled');}
assert(!fs.readdirSync('hub/roundup2026').some(f=>/\.(mp4|m4v|webm)$/.test(f)),'no open copy of the film');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosRoundupKey'",'window.fosRoundupCleanup()','window.fosRoundupOpen(opts)','dest.eq.roundup2026',"'view-roundup'"])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-roundup-r\d+\.js/,/roundup2026\/style\.css/,/roundup2026\/home-card\.js/,/FOSRoundup\.busy/])assert(t.test(i),String(t));
console.log('PASS: Look What We Made card, wiring and locked film.');
