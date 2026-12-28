// Cubiverse on the TV: remote buttons, Back, saves per girl, and the copy staying offline and in step.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const page=fs.readFileSync('hub/cubiverse/index.html','utf8'),layer=fs.readFileSync('scripts/cubiverse-tv/tv.js','utf8');
assert(page.includes(layer)&&page.includes(fs.readFileSync('scripts/cubiverse-tv/tv.css','utf8')),'Rebuild: node scripts/cubiverse-tv/build.cjs <game.html>');
assert(page.includes('src="/hub/cubiverse/three.min.js"'));assert(!page.includes('cdnjs'));
for(const f of ['three.min.js','tile.jpg'])assert(fs.existsSync('hub/cubiverse/'+f));
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const [,n] of layer.matchAll(/^ \['([^']+)','/gm))assert(page.includes(`n:'${n}'`),'Game missing: '+n);
// Saves stay separate for each girl, and touch, chat and online buttons are hidden.
assert.match(layer,/'tv-'\+who\+'-'/);assert(!/localStorage\.(get|set)Item\(k[,)]/.test(page));
for(const id of ['#chatBar','#callB','#phoneB','#chatB'])assert(fs.readFileSync('scripts/cubiverse-tv/tv.css','utf8').includes(id));
// Hub side: opening, Back before and after the game is ready, and leaving once only.
const on={},el=()=>({style:{},appendChild(c){c.parentNode=this},removeChild(c){c.parentNode=null}});let exits=0;const calls=[];
const win={focus(){},CubiTV:{back(){calls.push('back')},down(k){calls.push(k)},up(){}}};
const w={location:{origin:'x'},addEventListener:(t,f)=>on[t]=f};
vm.runInNewContext(fs.readFileSync('hub/fos-cubiverse.js','utf8'),{window:w,document:{createElement:t=>Object.assign(el(),t==='iframe'?{contentWindow:win}:{})},encodeURIComponent});
const C=w.FOSCubiverse;assert.equal(C.keys('Enter',13),false);
C.open(el(),'emma',()=>exits++);assert(C.busy());assert.equal(C.keys('GoBack',4),true);assert.equal(exits,1);assert(!C.isOpen());
C.open(el(),'elsie',()=>exits++);on.message({origin:'x',source:win,data:{type:'cubiverse:ready'}});C.keys('ArrowUp',38);C.keys('GoBack',4);assert.equal(calls.join(),'ArrowUp,back');assert.equal(exits,1);
on.message({origin:'evil',source:win,data:{type:'cubiverse:exit'}});assert.equal(exits,1);on.message({origin:'x',source:win,data:{type:'cubiverse:exit'}});assert.equal(exits,2);assert(!C.isOpen());
const hub=fs.readFileSync('hub/index.html','utf8');assert.match(hub,/fos-cubiverse-r\d+\.js/);assert.match(hub,/FOSCubiverse\.busy\(\)/);
for(const n of ['emma','elsie'])assert.match(fs.readFileSync(`hub/fos-${n}.js`,'utf8'),new RegExp(`FOSCubiverse\\.open\\([^,]+, '${n}'`));
assert.match(layer,/tvMulti/);assert.match(layer,/function remoteSeat/);assert.match(layer,/if\(!s\|\|s\.remote\)return/);
// Phone controller: codes, private session, allowed keys only, and a stick that stops if the phone drops out.
const L={};L.window=L;vm.runInNewContext(fs.readFileSync('hub/cubiverse/link.js','utf8'),{window:L,crypto:require('node:crypto').webcrypto,Uint32Array});
for(let i=0;i<200;i++){const c=L.CubiLink.newCode();assert.equal(L.CubiLink.clean(c),c);assert.equal(c.length,5);}assert.equal(L.CubiLink.clean(' ab-2<c>d9 '),'AB2CD');
assert.match(fs.readFileSync('hub/cubiverse/link.js','utf8'),/persistSession:false/);
new vm.Script(fs.readFileSync('hub/cubiverse/pad.js','utf8'));for(const f of ['vendor/supabase.js','vendor/qrcode.js','pad.html'])assert(fs.existsSync('hub/cubiverse/'+f));
assert.match(layer,/if\(i<0\)return;var me=seat\[i\]/);assert.match(layer,/n-s\.inAt>1200\)still\(i\)/);
// Multiplayer and the new look are the versions in scripts/, and the game calls them.
for(const f of ['mp.js','gfx.js'])assert(page.includes(fs.readFileSync('scripts/cubiverse-tv/'+f,'utf8')),'Rebuild: '+f);
for(const c of ['MP.begin()','MP.control(dt)','MP.render(dt)','MP.hold()','MP.end()','if(e.human)return false','Math.max(0,Math.min(.05'])assert(page.includes(c),c);
assert(page.includes('set joy(v){joy=v}'));
// Soundtrack: every TV game has a song, every file is there, and loops are the right way round.
for(const f of ['music.js'])assert(page.includes(fs.readFileSync('scripts/cubiverse-tv/'+f,'utf8')),'Rebuild: '+f);
const mw={document:{addEventListener(){}},CUBI_STORE:{getItem:()=>null}};mw.window=mw;vm.runInNewContext(fs.readFileSync('scripts/cubiverse-tv/music.js','utf8'),mw);
for(const g of ['hub','obby','race','coins','tower','color','rlgl','tag']){assert(mw.CUBI_MUSIC.songs[g],g);for(const f of mw.CUBI_MUSIC.songs[g]){assert(fs.existsSync(`hub/cubiverse/music/${f}.mp3`),f);const l=mw.CUBI_MUSIC.loops[f];assert(f==='hub-1'||l[1]-l[0]>15,f);}}
// Each phone's own view: same world on both, seated phones only, and a choice of what the TV shows.
assert(page.includes(fs.readFileSync('scripts/cubiverse-tv/net.js','utf8')),'Rebuild: net.js');
for(const t of ['NET.seeded(()=>startGame0(id))','NET.frame(dt)','NET.host()','NET.stop()','NET.scan()','const Math=Object.create(window.Math)'])assert(page.includes(t),t);
const pad=fs.readFileSync('hub/cubiverse/pad.html','utf8'),padjs=fs.readFileSync('hub/cubiverse/pad.js','utf8');for(const i of padjs.match(/\$\('([a-zA-Z]+)'\)/g).map(x=>x.slice(3,-2)))assert(pad.includes('id="'+i+'"'),'pad.html is missing '+i);
assert(padjs.includes('?mirror=1'));assert(fs.readFileSync('hub/cubiverse/link.js','utf8').includes('answer:function(sdp,send'));
// Home: one card after Emma's World, one slide after the welcome, pictures present, saved rows win.
const hc={};vm.runInNewContext(fs.readFileSync('hub/cubiverse/home-card.js','utf8'),{window:hc});const HC=hc.FOSCubiverseHome;
const cs=[{dest:'home'},{dest:'elsie'},{dest:'emma'},{dest:'watch'}];HC.place(cs);HC.place(cs);assert.equal(cs.map(c=>c.dest).join(),'home,elsie,emma,cubiverse,watch');
const sl=[{welcome:true,dest:null},{dest:'emma'}];HC.placeSlide(sl);HC.placeSlide(sl);assert.equal(sl.map(c=>c.dest).join(),',cubiverse,emma');for(const f of [HC.card.img,HC.card.hero,HC.slide.thumb])assert(fs.existsSync('.'+f),f);
const sx=[{welcome:true,dest:null},{dest:'christmas',action:'atmosphere'},{dest:'emma'}];HC.placeSlide(sx);assert.equal(sx.map(c=>c.dest).join(),',christmas,cubiverse,emma');assert.match(fs.readFileSync('control/index.html','utf8'),/lrNavigate\('cubiverse'\)/);
const sf=fs.readFileSync('hub/surface.js','utf8');for(const x of ["viewId: 'view-cubiverse'","dest === 'cubiverse' && typeof window.fosCubiverseOpen",'if (!cubiverseSaved && next.length'])assert(sf.includes(x),x);
console.log('PASS: Cubiverse build in step, games present, separate saves, open, Back, exit and origin check.');
