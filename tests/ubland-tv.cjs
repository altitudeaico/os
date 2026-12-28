// Unicorn and Butterfly Land: the card, the slide, the wiring, the models and that every building can be paid for.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={};vm.runInNewContext(fs.readFileSync('hub/ubland/home-card.js','utf8'),{window:c});const L=c.FOSUblandHome,d=l=>l.map(x=>x.dest).join();
const cards=[{dest:'home'},{dest:'yesno'}];L.place(cards);L.place(cards);assert.equal(d(cards),'home,ubland,yesno');
const s1=[{welcome:true,dest:null},{dest:'christmas',action:'atmosphere'},{dest:'cubiverse'}];L.placeSlide(s1);L.placeSlide(s1);assert.equal(d(s1),',christmas,ubland,cubiverse');
for(const p of [L.card.img,L.card.hero,L.slide.thumb])assert(fs.existsSync('.'+p),p);
const s=fs.readFileSync('hub/surface.js','utf8');for(const t of ["handlerFn: 'fosUblandKey'",'window.fosUblandCleanup()','window.fosUblandOpen(opts)',"'view-ubland'",'ublandSaved = true'])assert(s.includes(t),t);assert.equal(s.split('dest.eq.ubland').length,3);
const i=fs.readFileSync('hub/index.html','utf8');for(const t of [/fos-ubland-r\d+\.js/,/ubland\/home-card\.js/,/FOSUbland\.busy/])assert(t.test(i),String(t));
for(const f of ['index.html','pad.html']){const h=fs.readFileSync('hub/ubland/'+f,'utf8');for(const m of h.matchAll(/(?:src|url)[=(]"?([^")?]+\.(?:js|woff2))/g))assert(fs.existsSync('hub/ubland/'+m[1]),f+' needs '+m[1])}
const b=fs.readFileSync('hub/ubland/kit.bin'),n=b.readUInt32LE(0),kit=JSON.parse(b.subarray(4,4+n)),have=new Set(kit.map(k=>k.n));for(const k of kit)assert(4+n+k.ix+k.i*(k.w32?4:2)<=b.length,k.n+' is cut short');
const g=fs.readFileSync('hub/ubland/game.js','utf8'),B=vm.runInNewContext('['+g.split('var B=[')[1].split('],BY={}')[0]+']'),ids=new Set(B.map(x=>x.id));
for(const x of B){assert(have.has(x.m),x.m);if(x.req)for(const r of x.req.split('|'))assert(ids.has(r),r)}
for(const m of g.split('var DECO=')[1].split(';')[0].matchAll(/\['(\w+)'/g))if(m[1]!=='pack')assert(have.has(m[1]),m[1]);
const w={};const wc={window:w,THREE:{Vector3:function(){}},Math};w.UBKit={};vm.runInNewContext(fs.readFileSync('hub/ubland/world.js','utf8'),wc);
for(const x of B){const p=x.pad||[x.x,x.z];assert(w.UBWorld.sd(...p)<-1.25,x.id+' cannot be walked to');if(x.gate)assert(.814*Math.abs(p[0])-.581*p[1]<13.2,x.id+' is behind its own clouds')}
console.log('PASS: Unicorn and Butterfly Land card, slide, wiring, models and '+B.length+' buildings.');
