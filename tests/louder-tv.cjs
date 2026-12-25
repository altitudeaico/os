// Louder: the card, the wiring and the film file.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/louder/home-card.js','utf8'),{window:c});const L=c.FOSLouderCard,cards=[{dest:'home'},{dest:'academy'}];
L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,louder,academy');for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const f='hub/louder/louder.mp4',b=fs.readFileSync(f);assert(b.length<50e6,'film over 50 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosLouderKey'",'window.fosLouderCleanup()','window.fosLouderOpen(opts)','dest.eq.louder',"'view-louder'"])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-louder-r\d+\.js/,/louder\/style\.css/,/louder\/home-card\.js/,/FOSLouder\.busy/])assert(t.test(i),String(t));
console.log('PASS: Louder card, wiring and film.');
