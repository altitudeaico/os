// Anchor Still Holds: the card, the wiring and the film file.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/anchor/home-card.js','utf8'),{window:c});const L=c.FOSAnchorCard,cards=[{dest:'home'},{dest:'academy'}];
L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,anchor,academy');for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const b=fs.readFileSync('hub/anchor/film.mp4');assert(b.length<50e6,'film over 50 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosAnchorKey'",'window.fosAnchorCleanup()','window.fosAnchorOpen(opts)','dest.eq.anchor',"'view-anchor'"])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-anchor-r\d+\.js/,/anchor\/style\.css/,/anchor\/home-card\.js/,/FOSAnchor\.busy/])assert(t.test(i),String(t));
console.log('PASS: Anchor Still Holds card, wiring and film.');
