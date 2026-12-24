// Butterflii on Family TV: the saved gallery, safe reading of the live one, QR addresses, and the Home card.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={addEventListener(){}};vm.runInNewContext(fs.readFileSync('hub/fos-butterflii.js','utf8'),{window:w,document:{},fetch(){},setInterval(){},clearInterval(){}},{importModuleDynamically(){}});
const {clean,enquiry}=w.FOSButterflii.test,plain=x=>JSON.parse(JSON.stringify(x));
const saved=JSON.parse(fs.readFileSync('hub/butterflii/works.json','utf8')),works=plain(clean(saved,saved));
assert(works.length>=11);for(const x of works){for(const p of [x.image,x.card]){assert(p.startsWith('/hub/butterflii/art/'),p);assert(fs.existsSync('.'+p),p);}assert.equal(enquiry(x.slug),'https://butterfliiartstudio.com/commission-enquiry.html?reference='+x.slug);}
// A new painting comes from the shop; anything malformed, repeated or pointing elsewhere is dropped.
const live=plain(clean([...saved,{slug:'new-one',title:'New one',imageSrc:'assets/art-new-one.jpg'},{slug:'new-one',title:'Again'},{slug:'../x',title:'Bad'},{slug:'elsewhere',title:'Bad',imageSrc:'https://example.com/a.jpg'},{slug:'untitled'},null],saved));
assert.equal(live.length,works.length+1);assert.equal(live.at(-1).image,'https://butterfliiartstudio.com/assets/art-new-one.jpg');
assert.deepEqual(plain(clean('nonsense',saved)),[]);
assert(!/£|price:|stock/i.test(JSON.stringify(saved)));
// Home card: after Elsie's World, once only, pictures present, saved words win.
const c={};vm.runInNewContext(fs.readFileSync('hub/butterflii/home-card.js','utf8'),{window:c});const B=c.FOSButterfliiCard;
const cards=[{dest:'home'},{dest:'elsie'},{dest:'emma'}];B.place(cards);B.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,elsie,butterflii,emma');for(const p of [B.card.img,B.card.hero])assert(fs.existsSync('.'+p),p);
assert.equal(B.place([{dest:'butterflii',label:'Mine'}])[0].label,'Mine');
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosButterfliiKey'","window.fosButterfliiCleanup()","dest.eq.butterflii"])assert(s.includes(t),t);
// Movement stays off the labels and codes, stops when the studio closes, and respects reduced motion.
const css=fs.readFileSync('hub/butterflii/style.css','utf8'),src=fs.readFileSync('hub/fos-butterflii.js','utf8');
for(const rule of css.split('}'))if(/animation:/.test(rule))assert(!/bf-(plaque|qr|label|wall|bay|side|card|scan|menu|copy)\b/.test(rule.split('{').slice(0,-1).join('{')),rule);
for(const f of ['light-a.webp','light-b.webp'])assert(fs.existsSync('hub/butterflii/'+f));
assert.match(css,/prefers-reduced-motion:reduce/);assert.match(src,/function cleanup\(\)\{run\+\+;if\(air\)air\.stop\(\);/);
console.log('PASS: Butterflii gallery data, live additions, enquiry addresses Home card and still labels.');
