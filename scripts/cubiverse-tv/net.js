/* ---------- each phone's own view (runs inside the game) ----------
   The TV plays the game. A phone that wants its own view opens this same page with ?mirror=1, builds the
   same world from the same random seed, and is then told where everything is. It draws; it decides nothing. */
const NET=window.CUBI_NET=(()=>{
 const MIRROR=!!window.CUBI_MIRROR,real=Math.random,DKS=()=>typeof DK!=='undefined'?DK:[];
 const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
 let seed=0,gid=0,tick=0,list=[],nid=0;
 /* Same seed, same world. Pictures that are drawn once and kept must not use up numbers from the seed. */
 function seeded(fn){if(!MIRROR){seed=1+Math.floor(real()*2147483000);gid=(gid+1)%1e6}let s=seed;Math.random=()=>{s=(s*48271)%2147483647;return (s-1)/2147483646};try{return fn()}finally{Math.random=real}}
 function apart(fn){const r=Math.random;Math.random=real;try{return fn()}finally{Math.random=r}}
 /* Everything in the world that could move, in build order, leaving out players, names, lights and weather. */
 function scan(){const no=new Set([blob,scene.userData.dome]);ENTS.forEach(e=>{no.add(e.A.g);no.add(e.tag);no.add(e.bub);no.add(e.jobTag)});
  list=scene.children.filter(o=>!no.has(o)&&o.layers.mask===1&&!o.isLight&&!o.isPoints&&!o.isLine&&!o.userData.cubiMerged&&o!==sun.target);
  if(MIRROR)return;nid=0;ENTS.forEach(e=>{e.nid=++nid});spin=new Map();(G.starL||[]).forEach(s=>spin.set(s.m,[s,0]));(G.cs||[]).forEach(s=>spin.set(s.m,[s,1]));
  state=list.map(read);sig=state.map(String);dirty=new Set();spin.forEach((v,o)=>{if(v[1])dirty.add(list.indexOf(o))});peers.forEach(p=>{p.fresh=true});avs=new Map();ents='';hud=''}

 /* ---- TV side ---- */
 let spin=new Map(),state=[],sig=[],dirty=new Set(),avs=new Map(),ents='',hud='',entMsg=null,hudMsg=null,at=0;const peers=new Map();let fxq=[];
 function read(o){const on=o.visible&&o.parent===scene?1:0,sp=spin.get(o);if(!on)return [0];if(sp)return sp[1]?[1,r2(sp[0].x),r2(sp[0].y),r2(sp[0].z)]:[1];
  const p=o.position,r=o.rotation,s=o.scale,m=o.material,a=[1,r2(p.x),r2(p.y),r2(p.z),r3(r.x),r3(r.y),r3(r.z),r2(s.x),r2(s.y),r2(s.z)];
  if(m&&m.color)a.push(m.color.getHex(),m.emissive?m.emissive.getHex():0,m.emissiveIntensity===undefined?1:r2(m.emissiveIntensity));return a}
 function look(e){let a=avs.get(e.av);if(!a){a={k:avs.size+1,j:JSON.stringify(e.av)};avs.set(e.av,a)}return a.k}
 function pid(e){const h=MP.test.all().find(h=>h.e===e);return h&&h.id?h:null}
 function entList(){return ENTS.map(e=>{if(!e.nid)e.nid=++nid;const h=pid(e);return [e.nid,look(e),e.name||'',e.tagC||'',r2(e.A.g.scale.y),h?h.id:'',h?h.i:-1]})}
 function flags(e){return (!e.ground&&!e.fakeGround?1:0)|(e.dance>0?4:0)|(e.cheer>0?8:0)|(e.wave>0?16:0)|(e.sit?32:0)|(e.clap>0?64:0)|(e.laugh>0?128:0)|(e.handUp?256:0)|(e.point>0?512:0)}
 function put(p,m){const s=JSON.stringify(m);if(s.length<12000){p.send(s);return}const n=Math.ceil(s.length/11000),id=Math.floor(real()*1e9);for(let i=0;i<n;i++)p.send(JSON.stringify({k:'c',c:id,i,n,d:s.slice(i*11000,(i+1)*11000)}))}
 function host(){if(MIRROR||!peers.size||!scene||!G)return;const now=performance.now();if(now-at<30)return;at=now;tick++;
  /* Things that have never moved are looked at every fourth time, which is easier on the TV. */
  for(let i=0;i<list.length;i++){if((i+tick)%4&&!dirty.has(i))continue;const a=read(list[i]),s=String(a);if(s!==sig[i]){sig[i]=s;state[i]=a;dirty.add(i);peers.forEach(p=>p.pend.add(i))}}
  const L=entList(),es=JSON.stringify(L);if(es!==ents){ents=es;entMsg={k:'e',l:L};peers.forEach(p=>{p.ents=true})}
  const b=$('banner'),g=G,clock=g.id==='color'?(g.phase==='pick'?Math.max(0,g.pt).toFixed(1):''):g.left!==undefined?Math.max(0,Math.ceil(g.left)):'';
  const hm={k:'h',b:[b.textContent,b.style.background,b.style.color],c:clock,v:MP.test.all().filter(h=>h.id).map(h=>[h.id,MP.test.score(h)[0]])},hs=JSON.stringify(hm);if(hs!==hud){hud=hs;hudMsg=hm;peers.forEach(p=>{p.hud=true})}
  const snap=ENTS.filter(e=>e.A.g.visible).map(e=>[e.nid,r2(e.p.x),r2(e.p.y),r2(e.p.z),r2(e.yaw),r2(e.v.x),r2(e.v.z),flags(e)]);
  const fx=fxq;fxq=[];
  peers.forEach(p=>{if(fx.length&&p.fx.length<40)p.fx.push(...fx);if(now-p.at<p.every||p.busy())return;p.at=now;
   if(p.fresh){p.fresh=false;p.avs=new Set();p.pend=new Set(dirty);p.ents=p.hud=true;p.fx=[];put(p,{k:'start',g:gid,id:G.id,s:seed,n:list.length})}
   if(p.ents){p.ents=false;const by={};avs.forEach(a=>{by[a.k]=a});const A=[...new Set(L.map(e=>e[1]))].filter(k=>!p.avs.has(k));A.forEach(k=>{p.avs.add(k);put(p,{k:'a',a:k,j:by[k].j})});put(p,entMsg)}
   if(p.hud){p.hud=false;put(p,hudMsg)}
   const o=[];p.pend.forEach(i=>o.push([i].concat(state[i])));p.pend.clear();const m={k:'s',t:Math.round(now),p:snap,o};if(p.fx.length){m.f=p.fx;p.fx=[]}put(p,m)})}
 function join(id,send,every,busy){peers.set(id,{send,every:every||30,busy:busy||(()=>false),at:0,fresh:true,pend:new Set(),avs:new Set(),fx:[]})}
 function leave(id){peers.delete(id)}
 function stop(){if(MIRROR){map.clear();buf=[];return}if(G)peers.forEach(p=>{p.fresh=true;try{p.send('{"k":"stop"}')}catch(e){}})}
 function fx(k,a){if(!MIRROR&&peers.size&&gameOn&&fxq.length<20)fxq.push([k].concat(a.map(v=>typeof v==='number'?r2(v):v)))}

 /* ---- phone side ---- */
 const map=new Map(),looks=new Map();let buf=[],off=null,delay=80,cur=0,parts={},want=[],bad=false,view={yaw:0,id:''},rings=new Map(),mats=new Map(),onHud=null,camOK=false;
 function recv(m){
  if(m.k==='c'){const q=parts[m.c]||(parts[m.c]=[]);q[m.i]=m.d;if(q.filter(x=>x!==undefined).length===m.n){delete parts[m.c];recv(JSON.parse(q.join('')))}return}
  if(m.k==='start'){if(m.g===cur&&gameOn)return;if(gameOn)stopGame();cur=m.g;seed=m.s;map.clear();looks.clear();rings.clear();mats.clear();buf=[];off=null;camOK=false;view.yaw=0;startGame(m.id);bad=list.length!==m.n;if(bad)console.warn('Cubiverse view: world differs',list.length,m.n);want=[];spare=ENTS.slice();return}
  if(m.k==='stop'){cur=0;if(gameOn)stopGame();return}
  if(m.k==='h'){if(onHud)onHud(m);return}
  if(!gameOn)return;
  if(m.k==='a'){looks.set(m.a,m.j);return}
  if(m.k==='e'){sync(m.l);return}
  if(m.k==='s'){const now=performance.now(),d=now-m.t;off=off===null||d<off?d:off+(d-off)*.02;buf.push({t:m.t,p:new Map(m.p.map(a=>[a[0],a]))});if(buf.length>30)buf.shift();if(!bad)m.o.forEach(object);(m.f||[]).forEach(effect)}}
 let spare=[];
 function dress(e,av,mine){scene.remove(e.A.g);HAIRLITE=!mine;e.A=makeAvatar(av);HAIRLITE=false;e.av=av;scene.add(e.A.g)}
 function gone(e){scene.remove(e.A.g);if(e.tag)scene.remove(e.tag);if(e.bub)scene.remove(e.bub);const i=ENTS.indexOf(e);if(i>=0)ENTS.splice(i,1)}
 function sync(L){const seen=new Set();L.forEach(a=>{const [n,k,name,col,scale,id,seat]=a,j=looks.get(k);if(!j)return;seen.add(n);let e=map.get(n);
   if(!e){e=spare.shift();const av=JSON.parse(j);if(!e)e=ent(av,0,-500,0,true);else if(JSON.stringify(e.av)!==j)dress(e,av,id===view.id);e.lk=k;e.kin=true;e.bot=true;map.set(n,e);e.nid=n;e.ground=null}
   else if(e.lk!==k){dress(e,JSON.parse(j),id===view.id);e.lk=k}
   e.A.g.scale.setScalar(scale);if(e.nm2!==name+col){nameTag(e,name,col);e.nm2=name+col}e.pid=id;
   if(id&&!rings.has(n))rings.set(n,MP.ring(seat));if(!id&&rings.has(n)){scene.remove(rings.get(n));rings.delete(n)}});
  map.forEach((e,n)=>{if(!seen.has(n)){gone(e);map.delete(n);if(rings.has(n)){scene.remove(rings.get(n));rings.delete(n)}}});spare.forEach(gone);spare=[];
  me=[...map.values()].find(e=>e.pid&&e.pid===view.id)||[...map.values()][0]||me}
 function paint(o,c,e,i){const b=o.userData.m0||(o.userData.m0=o.material);if(!b||!b.color)return;const k=b.uuid+c+'|'+e+'|'+i;let m=mats.get(k);
  if(!m){if(b.color.getHex()===c&&(!b.emissive||b.emissive.getHex()===e))m=b;else{m=b.clone();m.color.setHex(c);if(m.emissive){m.emissive.setHex(e);m.emissiveIntensity=i}}mats.set(k,m)}o.material=m}
 function object(a){const o=list[a[0]];if(!o)return;if(!a[1]){o.visible=false;o.userData.go=null;return}const was=o.visible;o.visible=true;if(a.length<3){o.userData.spin=1;return}
  if(a.length===5){o.userData.spin=2;o.userData.at=[a[2],a[3],a[4]];o.position.set(a[2],a[3],a[4]);return}
  const p=o.position,far=!was||Math.abs(p.x-a[2])+Math.abs(p.y-a[3])+Math.abs(p.z-a[4])>8;o.scale.set(a[8],a[9],a[10]);if(a.length>11)paint(o,a[11],a[12],a[13]);
  if(far){p.set(a[2],a[3],a[4]);o.rotation.set(a[5],a[6],a[7]);o.userData.go=null}else{if(!o.userData.go)want.push(o);o.userData.go=a}}
 function effect(f){const k=f[0],a=f.slice(1);if(k==='b')burst(...a);else if(k==='f')floatEmoji(...a);else if(k==='s'){const e=map.get(a[0]);if(e){if(e.bub)scene.remove(e.bub);e.bub=textSprite(a[1],{tail:true,fs:38,scr:.036,maxW:380});e.bubT=5.5;scene.add(e.bub)}}}
 function place(e,a,b,t,dt){const far=Math.hypot(b[1]-a[1],b[2]-a[2],b[3]-a[3])>7,k=far?1:t,L=(i)=>a[i]+(b[i]-a[i])*k;e.p.set(L(1),L(2),L(3));e.yaw=lerpAng(a[4],b[4],k);e.v.set(b[5],0,b[6]);const f=b[7];
  e.fakeGround=!(f&1);e.dance=f&4?1:0;e.cheer=f&8?.3:0;e.wave=f&16?.3:0;e.sit=!!(f&32);e.clap=f&64?.3:0;e.laugh=f&128?.3:0;e.handUp=!!(f&256);e.point=f&512?.3:0;e.A.g.visible=true}
 function frame(dt){const now=performance.now()-(off||0)-delay;while(buf.length>2&&buf[1].t<=now)buf.shift();const A=buf[0],B=buf[1]||A;
  if(A)map.forEach((e,n)=>{const a=A.p.get(n)||B.p.get(n),b=B.p.get(n);if(!b){e.A.g.visible=false;return}place(e,a,b,A===B?1:Math.max(0,Math.min(1,(now-A.t)/(B.t-A.t))),dt)});
  const k=Math.min(1,dt*18);want=want.filter(o=>{const g=o.userData.go;if(!g)return false;const p=o.position,r=o.rotation;p.x+=(g[2]-p.x)*k;p.y+=(g[3]-p.y)*k;p.z+=(g[4]-p.z)*k;r.x=lerpAng(r.x,g[5],k);r.y=lerpAng(r.y,g[6],k);r.z=lerpAng(r.z,g[7],k);
   if(Math.abs(g[2]-p.x)+Math.abs(g[3]-p.y)+Math.abs(g[4]-p.z)+Math.abs(lerpAng(0,g[6]-r.y,1))<.004){o.userData.go=null;return false}return true});
  list.forEach((o,i)=>{const s=o.userData.spin;if(!s||!o.visible)return;o.rotation.y=T*3+(s===2?i:0);if(s===2)o.position.y=o.userData.at[1]+Math.sin(T*3+i)*.25});
  if(!me||!map.size)return;ENTS.forEach(e=>{if(e.A.g.visible)animate(e,dt)});fxUpdate(dt);tagsUpdate(dt);snowTick(dt);rainTick(dt);
  rings.forEach((r,n)=>{const e=map.get(n);if(e){r.position.set(e.p.x,e.p.y+.12,e.p.z);r.visible=e.A.g.visible}});
  if(blob){const gy=groundBelow(me.p.x,me.p.z,me.p.y);blob.visible=gy>-1e8&&me.A.g.visible;if(blob.visible){blob.position.set(me.p.x,gy+.04,me.p.z);blob.scale.setScalar(Math.max(.35,1-(me.p.y-gy)/16))}}
  /* Out of the game: watch someone who is still in. */
  const F=me.A.g.visible?me:[...map.values()].filter(e=>e.A.g.visible).sort((a,b)=>(b.pid?1:0)-(a.pid?1:0))[0];if(!F)return;
  const tall=innerHeight>innerWidth,slide=G.id==='obby'||G.id==='xobby';if(G.id==='tower')MP.turn({get y(){return view.yaw},set y(v){view.yaw=v}},F.p);
  camYaw=slide?0:view.yaw;camPitch=slide?.5:.44;camDist=(slide?22:19)+(tall?3:0);cam.fov=tall?76:62;
  const to=new THREE.Vector3(F.p.x,F.p.y+(tall?3.2:4.2),F.p.z);if(!camOK||camT.distanceTo(to)>25){camT.copy(to);camOK=true}else camT.lerp(to,Math.min(1,dt*14));camSolve(dt);cam.updateProjectionMatrix();
  sun.position.set(F.p.x+35,F.p.y+70,F.p.z+25);sun.target.position.copy(F.p);if(scene.userData.dome)scene.userData.dome.position.copy(cam.position);R.render(scene,cam)}
 if(MIRROR)window.CubiMirror={recv,view,slow(v){delay=v?260:80},set onHud(f){onHud=f},test:{map,get list(){return list},get bad(){return bad},get me(){return me},get cam(){return cam},get on(){return gameOn}}};
 return {mirror:MIRROR,seeded,apart,scan,host,join,leave,stop,fx,frame,test:{peers,get list(){return list},get ENTS(){return ENTS}}}
})();
