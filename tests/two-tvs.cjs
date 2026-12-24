// Two TVs: each has its own id and name, and acts only on commands meant for it.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto').webcrypto;
function tv(){const st={},sent=[];let hear;const ch={on(a,b,f){hear=f;return ch},subscribe(f){f('SUBSCRIBED');return ch},send(m){sent.push(m.payload)}};
 const el=()=>({style:{},children:[],appendChild(c){this.children.push(c);return c}});
 const w={crypto,localStorage:{getItem:k=>k in st?st[k]:null,setItem(k,v){st[k]=String(v)}},getComputedStyle:()=>({display:'none'})};w.parent=w;w.window=w;
 const load=()=>vm.runInNewContext(fs.readFileSync('hub/fos-tv-name.js','utf8'),{window:w,document:{getElementById:()=>null,createElement:el,body:el(),addEventListener(){}},setInterval(){},setTimeout(){},clearTimeout(){},Uint32Array});
 load();w.FOSTv.start({channel:()=>ch,removeChannel(){}});return {w,st,sent,load,hear:m=>hear({payload:m})}}
const a=tv(),b=tv(),A=a.w.FOSTv,B=b.w.FOSTv;assert.notEqual(A.id,B.id);assert.equal(a.sent[0].t,'here');
assert(A.mine({payload:{}})&&B.mine({})&&A.mine({payload:{tv:A.id}}));assert(!B.mine({payload:{tv:A.id}}));
for(const t of [a,b])t.hear({t:'name',id:A.id,name:' <b>Living  Room</b> '});assert.equal(A.name(),'bLiving Roomb');assert.match(B.name(),/^New TV/);
a.hear({t:'name',id:A.id,name:'<>'});assert.equal(A.name(),'bLiving Roomb');const id=A.id;a.load();assert.equal(a.w.FOSTv.id,id);assert.equal(a.w.FOSTv.name(),'bLiving Roomb');
const s=fs.readFileSync('hub/surface.js','utf8');assert.match(s,/FOSTv\.mine\(cmd\)\) return;/);assert(s.indexOf('FOSTv.mine')<s.indexOf("cmd.command_type === 'announcement'"));assert.match(s,/FOSTv\.start\(_sb\)/);
assert.match(fs.readFileSync('hub/index.html','utf8'),/fos-tv-name-r\d+\.js/);
for(const f of ['control/index.html','hub/reels-control.html']){const p=fs.readFileSync(f,'utf8');assert.match(p,/tv-picker\.js/);assert.match(p,/FOSTvs\.mount/);assert.match(p,/FOSTvs\.payload/);}
assert.match(fs.readFileSync('hub/home-control.html','utf8'),/payload:\{\}/);
console.log('PASS: two TVs keep their own names and act only on their own commands.');
