// Grandma's Birthday: the card, the wiring, and that vault files are scrambled as the TV expects.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const dir='hub/grandma/vault/',files=fs.readdirSync(dir),info=JSON.parse(fs.readFileSync(dir+'vault.json','utf8'));
assert.deepEqual(Object.keys(info).filter(k=>k!=='key').sort(),['index','rounds','salt']);if(info.key)assert.equal(Buffer.from(info.key,'base64').length,32);assert(info.rounds>=600000);assert(files.includes(info.index));
for(const f of files.filter(f=>f!=='vault.json')){assert(/^[0-9a-f]{16}\.bin$/.test(f),'plain name: '+f);
 const b=fs.readFileSync(dir+f);for(const mark of ['JFIF','ftyp','moov','PNG','"films"'])assert(!b.subarray(0,4096).includes(mark),f+' looks readable');
 const n=new Array(256).fill(0);b.subarray(0,65536).forEach(x=>n[x]++);const len=Math.min(b.length,65536);assert(-n.reduce((s,x)=>s+(x?x/len*Math.log2(x/len):0),0)>7.9,f+' is not encrypted');}
assert.deepEqual(fs.readdirSync('hub/grandma').sort(),['card.jpg','home-card.js','home.jpg','style.css','vault']);
const c={};vm.runInNewContext(fs.readFileSync('hub/grandma/home-card.js','utf8'),{window:c});const G=c.FOSGrandmaCard,cards=[{dest:'home'},{dest:'academy'}];
G.place(cards);G.place(cards);assert.equal(cards.map(x=>x.dest).join(),'home,grandma,academy');for(const p of [G.card.img,G.card.hero])assert(fs.existsSync('.'+p),p);
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosGrandmaKey'",'window.fosGrandmaCleanup()','window.fosGrandmaOpen(opts)','dest.eq.grandma',"'view-grandma'"])assert(s.includes(t),t);
console.log('PASS: Grandma card and wiring; '+(files.length-1)+' vault files, '+(info.key?'opens with no code.':'family code needed.'));
