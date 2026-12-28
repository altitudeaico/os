// Leave the Lights On, the music video: the card, the wiring and the film file.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/lightsvideo/home-card.js','utf8'),{window:c});const L=c.FOSLightsVideoCard;
const cards=[{dest:'home'},{dest:'lightson'}];L.place(cards);L.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,lightsvideo,lightson');
for(const p of [L.card.img,L.card.hero])assert(fs.existsSync('.'+p),p);
const b=fs.readFileSync('hub/lightsvideo/film.mp4');assert(b.length<50e6,'film over 50 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosLightsvideoKey'",'window.fosLightsvideoCleanup()','window.fosLightsvideoOpen()',"'view-lightsvideo'",'dest.eq.lightsvideo'])assert(s.includes(t),t);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-lightsvideo-r\d+\.js/,/lightsvideo\/style\.css/,/lightsvideo\/home-card\.js/,/FOSLightsvideo\.busy/])assert(t.test(i),String(t));
console.log('PASS: Leave the Lights On music video card, wiring and film.');
