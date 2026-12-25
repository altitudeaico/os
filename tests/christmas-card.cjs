// The Christmas postcard at /christmas/: every file it names exists, and the film and link preview are fit to send.
const assert=require('node:assert/strict'),fs=require('node:fs');
const h=fs.readFileSync('christmas/index.html','utf8');
for(const p of new Set(h.match(/\/(?:christmas|hub)\/[\w\/-]+\.(?:jpg|webp|woff2|mp4)/g)))assert(fs.existsSync('.'+p),p);
for(const m of ['wav','run','azo','afr','two'])assert(fs.existsSync(`christmas/snowman-${m}.webp`),m);
const b=fs.readFileSync('christmas/film.mp4');assert(b.length<30e6,'phone film over 30 MB');assert(b.indexOf('moov')<b.indexOf('mdat'),'film must start before it has fully loaded');
assert(fs.statSync('christmas/preview.jpg').size<300e3,'link preview too heavy for WhatsApp');assert(/noindex/.test(h));
console.log('PASS: Christmas postcard files, film and link preview.');
