// Elsie's World and Emma's World: rows from real content, nothing empty shown, remote words, lighter pictures, wiring.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={fosButterfliiOpen(){},FOSCubiverse:{}};w.window=w;const saved=JSON.parse(fs.readFileSync('hub/butterflii/works.json','utf8'));
const ctx=vm.createContext(Object.assign(w,{document:{},setTimeout,clearTimeout,fetch:async()=>({ok:true,json:async()=>saved})}));
for(const f of ['world','emma','elsie'])vm.runInContext(fs.readFileSync(`hub/fos-${f}.js`,'utf8').replace("g.FOSWorld = { define: function (id, def) { defs[id] = def; }","g.defs=defs;g.FOSWorld = { define: function (id, def) { defs[id] = def; }"),ctx);
const {light,word}=w.FOSWorld.test;
assert.equal(light('https://olatoyefamily.com/hub/assets/emma/emma-03.png',true),'/hub/worlds/emma/photo-03-s.jpg');
assert.equal(light('https://x.co/a/emma-03.png'),'https://x.co/a/emma-03.png');
for(let i=1;i<10;i++)for(const s of ['','-s'])assert(fs.existsSync(`hub/worlds/emma/photo-0${i}${s}.jpg`));
for(const [k,c,x] of [['Escape',27,'back'],['GoBack',4,'back'],['',23,'ok'],['Enter',13,'ok'],['ArrowUp',38,'up'],['MediaPlayPause',179,'playpause'],['a',65,'']])assert.equal(word(k,c),x);
(async()=>{
 const none=async()=>[],e=await w.defs.elsie.load(none,none);assert.equal(e.art.length,saved.length);
 for(const n of ['elsie','emma']){const d=w.defs[n];assert(fs.existsSync('.'+d.scene));const data=await d.load(none,none);
  for(const row of d.rows(Object.assign({photos:[],art:[],cheer:[],music:[],news:[],reels:[],plan:[]},data)))for(const it of row.items){assert(it.title&&it.verb&&it.run,row.id);if(it.img&&it.img[0]==='/')assert(fs.existsSync('.'+it.img),it.img);}}
 const html=fs.readFileSync('hub/index.html','utf8'),at=n=>html.search(new RegExp(`/hub/fos-${n}-r\\d+\\.js`));
 assert(at('world')>0&&at('world')<at('emma')&&at('emma')<at('elsie'));assert(html.includes('FOSWorld.busy()')&&html.includes('/hub/worlds/style.css'));
 for(const f of ['openEmmaWorld','emmaHandleKey','emmaCleanup','openElsieWorld','elsieHandleKey','elsieCleanup'])assert.equal(typeof w[f],'function',f);
 console.log('PASS: World rows, saved paintings, picture copies, remote words and wiring.');
})().catch(e=>{console.error(e);process.exit(1);});
