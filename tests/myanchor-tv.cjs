// Jesus, My Anchor: the card, the slide, the wiring and the film file.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/myanchor/home-card.js','utf8'),{window:c});const L=c.FOSMyanchorHome,d=l=>l.map(x=>x.dest).join();
const cards=[{dest:'home'},{dest:'louder'}];L.place(cards);L.place(cards);assert.equal(d(cards),'home,myanchor,louder');
const s1=[{welcome:true,dest:null},{dest:'cubiverse'}];L.placeSlide(s1);L.placeSlide(s1);assert.equal(d(s1),',myanchor,cubiverse');
const s2=[{welcome:true,dest:null},{dest:'christmas',action:'atmosphere'},{dest:'cubiverse'}];L.placeSlide(s2);assert.equal(d(s2),',christmas,myanchor,cubiverse');
const js=fs.readFileSync('hub/fos-myanchor.js','utf8');for(const p of [L.card.img,L.card.hero,L.slide.thumb,'/hub/myanchor/title.jpg',...[...js.matchAll(/i:'([^']+)'/g)].map(m=>'/hub/myanchor/'+m[1])])assert(fs.existsSync('.'+p),p);
const b=fs.readFileSync('hub/myanchor/film.mp4');assert(b.length<50e6,'film over 50 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosMyanchorKey'",'window.fosMyanchorCleanup()','window.fosMyanchorOpen(opts)',"'view-myanchor'"])assert(s.includes(t),t);assert.equal(s.split('dest.eq.myanchor').length,3);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-myanchor-r\d+\.js/,/myanchor\/style\.css/,/myanchor\/home-card\.js/,/FOSMyanchorView\.busy/])assert(t.test(i),String(t));
console.log('PASS: Jesus, My Anchor card, slide, wiring and film.');
