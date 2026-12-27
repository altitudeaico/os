// Leave the Lights On: the card, the slide, the wiring and the film file.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/lightson/home-card.js','utf8'),{window:c});const L=c.FOSLightsOn,d=l=>l.map(x=>x.dest).join();
const cards=[{dest:'home'},{dest:'louder'}];L.place(cards);L.place(cards);assert.equal(d(cards),'home,lightson,louder');
const s1=[{welcome:true,dest:null},{dest:'cubiverse'}];L.placeSlide(s1);L.placeSlide(s1);assert.equal(d(s1),',lightson,cubiverse');
const s2=[{welcome:true,dest:null},{dest:'christmas',action:'atmosphere'},{dest:'cubiverse'}];L.placeSlide(s2);assert.equal(d(s2),',christmas,lightson,cubiverse');
const js=fs.readFileSync('hub/fos-lightson.js','utf8');for(const p of [L.card.img,L.card.hero,L.slide.thumb,'/hub/lightson/title.jpg',...[...js.matchAll(/i:'([^']+)'/g)].map(m=>'/hub/lightson/'+m[1])])assert(fs.existsSync('.'+p),p);
const b=fs.readFileSync('hub/lightson/film.mp4');assert(b.length<50e6,'film over 50 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosLightsonKey'",'window.fosLightsonCleanup()','window.fosLightsonOpen(opts)',"'view-lightson'"])assert(s.includes(t),t);assert.equal(s.split('dest.eq.lightson').length,3);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-lightson-r\d+\.js/,/lightson\/style\.css/,/lightson\/home-card\.js/,/FOSLightsonView\.busy/])assert(t.test(i),String(t));
console.log('PASS: Leave the Lights On card, slide, wiring and film.');
