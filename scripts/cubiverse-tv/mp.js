/* ---------- TV multiplayer (runs inside the game) ----------
   Player 1 is the game's own "me". Players 2 to 4 either take over a computer player (arena games)
   or run the course beside player 1, with the game's rules applied to each of them in turn. */
const MP=window.CUBI_MP=(()=>{
 const COL=['#FF4F93','#2F9BFF','#22C55E','#FFB020'],P=[null,null,null,null];
 const ARENA={coins:1,color:1,rlgl:1,tag:1};
 const KEEP={race:['done','spawn','saveT','bk','stars'],obby:['won','t0','stars','boost','slow','spd','cpPos','bk','cps'],tower:['won','max','cp','bk']};
 let run=null,cur=null,inUp=false,view={},own=[0,0,0,0],views=[],hidden=[],order=0,firstAt=0,final=false;
 const looks=store.get('cube-looks',{});
 const others=()=>P.slice(1).filter(Boolean),multi=()=>others().length>0,all=()=>[{i:0,id:P[0]?P[0].id:'',e:me,name:(P[0]&&P[0].name)||NAME||'You',d:run?run.d0:{}}].concat(others());
 const course=()=>!!(G&&KEEP[kind()]),kind=()=>G?(G.id==='xobby'?'obby':G.id):'';
 function by(h,fn){const g=G,k=KEEP[kind()],me0=me,cur0=cur,b0=g.bots,r0=g.rb,s0={};k.forEach(x=>{s0[x]=g[x];g[x]=h.st[x]});g.bots=[];g.rb=null;me=h.e;cur=h;
  try{return fn()}finally{if(G===g||g){k.forEach(x=>{h.st[x]=g[x];g[x]=s0[x]});g.bots=b0;g.rb=r0}if(me===h.e)me=me0;cur=cur0}}
 function reskin(e,av){scene.remove(e.A.g);HAIRLITE=true;e.A=makeAvatar(av);HAIRLITE=false;e.av=av;scene.add(e.A.g)}
 function ring(i){const r=new THREE.Mesh(new THREE.TorusGeometry(1.5,.16,8,32),new THREE.MeshBasicMaterial({color:COL[i]}));r.rotation.x=Math.PI/2;scene.add(r);return r}
 function put(h){if(!scene||!run)return;h.d={};h.jq=0;h.e=null;
  if(ARENA[kind()]){const b=G.bots.find(b=>!b.human&&b.alive&&!b.fin);if(!b)return;h.was=b.name;h.e=b;b.human=h;b.kin=false;b.dance=0;reskin(b,h.av);if(G.id==='tag')b.nm=h.name}
  else if(course()){const late=T>4,o=[0,-2.6,2.6,-4.6][h.i],x=me.p.x+(late?0:G.id==='tower'?0:o),z=me.p.z+(!late&&G.id==='tower'?o:0);
   const e=ent(h.av,x,me.p.y,z,true);e.human=h;h.e=e;e.own=true;h.st={};KEEP[kind()].forEach(k=>{const v=run.st0[k];h.st[k]=v&&v.clone?v.clone():Array.isArray(v)?v.map(c=>Object.assign({},c)):v});
   if(kind()==='race')h.st.spawn=e.p.clone();if(kind()==='obby')h.st.t0=T}
  if(h.e){nameTag(h.e,h.name,COL[h.i]);h.ring=ring(h.i);if(G.id==='tag'&&G.it===h.e)G.setIt(h.e,null)}}
 function off(h){if(h.ring&&scene)scene.remove(h.ring);h.ring=null;const e=h.e;h.e=null;if(!e||!scene)return;e.human=null;if(e.own){e.alive=false;e.A.g.visible=false;if(e.tag)scene.remove(e.tag);const i=ENTS.indexOf(e);if(i>=0)ENTS.splice(i,1);scene.remove(e.A.g)}else{if(G.id==='race')e.kin=true;nameTag(e,h.was||'Player')}}
 function tagMe(){if(!me||!scene)return;const p=P[0];if(multi()||p){nameTag(me,p?p.name:NAME||'You',COL[0]);if(!run.ring)run.ring=ring(0)}}

 function begin(){run={d0:{},ring:null,st0:{},vx:[]};order=0;firstAt=0;final=false;const g=G,k=KEEP[kind()];if(k)k.forEach(x=>{const v=g[x];run.st0[x]=v&&v.clone?v.clone():Array.isArray(v)?v.map(c=>Object.assign({},c)):v});
  CUBI_GFX.light(scene,sun,R);const skip=(g.tiles||[]).map(t=>t.m).concat((g.clouds||[]).map(c=>c.s.m),(typeof OBS!=='undefined'?OBS:[]).map(o=>o.m||o.g));
  hidden=CUBI_GFX.merge(scene,skip);CRC.layers.enable(1);views=[0,1,2,3].map(()=>({t:me.p.clone(),y:0,c:17}));
  const up=g.update,tc=g.touch;
  g.update=function(dt){const b=g.done||g.won;inUp=true;try{up.call(g,dt)}finally{inUp=false}if(G!==g||!me)return;if(!b&&(g.done&&g.id==='race'))g.placeCount++;
   if(course()&&!g.frozen)others().forEach(h=>{if(!h.e)return;const w=h.st.done;by(h,()=>up.call(g,dt));if(!w&&h.st.done&&g.id==='race')g.placeCount++});after()};
  if(tc)g.touch=function(s,e){const h=e.human;if(h&&course())return by(h,()=>tc.call(g,s,e));return tc.call(g,s,e)};
  NET.scan();others().forEach(put);tagMe();hud(true)}

 function control(dt){if(!run||!me)return;const fz=G.frozen;
  others().forEach(h=>{const e=h.e;if(!e||!e.alive)return;h.jq-=dt;
   const S=own[h.i]||split()?views[h.i].y:camYaw,ix=h.x||0,iy=h.y||0,m=Math.min(1,Math.hypot(ix,iy));
   if(e.hop){by(h,()=>hopTick(dt));return}
   if(fz||h.d.done&&!ARENA[kind()]&&kind()!=='obby'||e.fin||(G.id==='tag'&&G.it===e&&G.freeze>0)){e.v.x=e.v.z=0;return}
   if(G.ctrl)by(h,()=>{const y=camYaw;G.ctrl(dt,ix,iy);if(!split())camYaw=y});
   else if(m>.12){const c=Math.cos(S),s=Math.sin(S),dx=ix*c+iy*s,dz=-ix*s+iy*c,l=Math.hypot(dx,dz);const b=e.boost>0?1.6:1;e.boost=(e.boost||0)-dt;e.v.x=dx/l*SPEED*m*b;e.v.z=dz/l*SPEED*m*b;e.dance=0}else e.v.x=e.v.z=0;
   if(e.ground)e.coy=.12;else e.coy=(e.coy||0)-dt;
   if((h.h||h.jq>0)&&e.coy>0&&!e.jumping){if(kind()==='tower'&&by(h,()=>{const f=jumpFind()||jumpFind(true);if(!f)return false;JT=f;jumpOnto();return true})){h.jq=0;h.h=0;return}
    e.v.y=JUMP;h.jq=0;e.coy=0;e.jumping=true}
   if(e.ground&&e.v.y<=0)e.jumping=false;
   if(course()&&e.p.y<G.killY)by(h,()=>G.fall(e))});
  const n=all();
  if(!split()&&multi()&&showing()==='all'){const L=n.filter(h=>h.e&&h.e.alive&&h.e.A.g.visible);if(L.length>1){let r=0;const c=mid(L);L.forEach(h=>r=Math.max(r,Math.hypot(h.e.p.x-c.x,(h.e.p.z-c.z)*1.3)));camDist+=(Math.max(20,Math.min(74,18+r*1.35))-camDist)*Math.min(1,dt*2);if(kind()!=='obby')camPitch+=(.62-camPitch)*Math.min(1,dt*2)}}
  if(kind()==='tower'&&!split()){const t=target()||me;turn({get y(){return camYaw},set y(v){camYaw=v}},t.p)}}
 function turn(o,p){let d=Math.atan2(p.x,p.z)-o.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.y+=d*.08}
 function mid(L){const c={x:0,y:0,z:0};L.forEach(h=>{c.x+=h.e.p.x/L.length;c.y+=h.e.p.y/L.length;c.z+=h.e.p.z/L.length});return c}
 /* views: everyone, split screen, or behind one player */
 function list(){return ['all','split'].concat(all().map(h=>'p'+h.i))}
 function showing(){if(!multi())return 'p0';const c=course(),v=view[c];return list().indexOf(v)<0?(c?'split':'all'):v}
 function split(){return gameOn&&showing()==='split'}
 function name(){const v=showing();if(v==='all')return 'Everyone';if(v==='split')return 'Split screen';const h=all().find(h=>'p'+h.i===v);return h?h.name:''}
 function next(){if(!multi())return;const L=list(),i=L.indexOf(showing());view[course()]=L[(i+1)%L.length];if(gameOn&&showing()!=='all'&&!split()){camDist=20;camPitch=.44}hud(true);toast('👁 '+name(),1.4)}
 /* What the TV shows, picked by name. "auto" is split screen on courses and everyone together elsewhere. */
 function options(){return [['auto','Automatic'],['all','Everyone'],['split','Split screen']].concat(all().filter(h=>!h.i||P[h.i]).map(h=>['p'+h.i,h.name]))}
 function chosen(){return view[course()]||'auto'}
 function pick(v){if(!options().some(o=>o[0]===v))return;view=v==='auto'?{}:{true:v,false:v};if(gameOn){if(showing()!=='all'&&!split()){camDist=20;camPitch=.44}hud(true);toast('👁 '+name(),1.4)}}
 function target(){if(!multi())return null;const v=showing();if(v==='all'){const L=all().filter(h=>h.e&&h.e.alive&&h.e.A.g.visible);return L.length?{p:mid(L)}:null}const h=all().find(h=>'p'+h.i===v);return h&&h.e||null}
 function render(dt){const c=R.domElement,W=innerWidth,H=innerHeight;
  if(!split()){if(run&&run.was){R.setScissorTest(false);R.setViewport(0,0,W,H);cam.aspect=W/H;cam.updateProjectionMatrix();run.was=0}R.render(scene,cam);return}
  const L=all().filter(h=>h.e),n=L.length,cols=n>1?2:1,rows=n>2?2:1,w=W/cols,h0=H/rows;run.was=1;R.setScissorTest(true);cam.aspect=w/h0;cam.updateProjectionMatrix();
  const s={y:camYaw,c:camCur,t:camT.clone(),d:camDist,p:camPitch};
  L.forEach((h,j)=>{const v=views[h.i],x=(j%cols)*w,y=H-h0-Math.floor(j/cols)*h0;if(kind()==='tower'&&!own[h.i])turn(v,h.e.p);camYaw=kind()==='obby'?0:v.y;camCur=v.c;camT.copy(v.t).lerp(new THREE.Vector3(h.e.p.x,h.e.p.y+4.2,h.e.p.z),Math.min(1,dt*10));v.t.copy(camT);camDist=kind()==='obby'?22:20;camPitch=.46;
   camSolve(dt);v.c=camCur;sun.position.set(h.e.p.x+35,h.e.p.y+70,h.e.p.z+25);sun.target.position.copy(h.e.p);sun.target.updateMatrixWorld();if(scene.userData.dome)scene.userData.dome.position.copy(cam.position);
   R.setViewport(x,y,w,h0);R.setScissor(x,y,w,h0);R.render(scene,cam)});
  camCur=s.c;camT.copy(s.t);camDist=s.d;camPitch=s.p;camYaw=views[0].y}

 function score(h){const g=G,e=h.e;if(!g||!e)return ['',0];const st=h.i?h.st||{}:g;switch(kind()){
  case 'coins':{const s=h.i?e.score:g.score;return ['🪙 '+s,s]}
  case 'color':return e.alive?['Round '+g.round,1000]:['Out',h.d.out||0];
  case 'rlgl':{const f=h.i?e.fin:g.meFin;const m=Math.max(0,Math.round(e.p.z+58));return f?['🏁',1000-(h.d.n||0)]:[m+'m to go',-m]}
  case 'tag':return [g.it===e?"🔴 IT!":'IT for '+Math.floor(h.d.it||0)+'s',-(h.d.it||0)];
  case 'race':{const p=Math.max(0,Math.min(100,Math.round(-e.p.z/-g.finishZ*100)));return st.done?['🏁',1000-(h.d.n||0)]:[p+'%',p]}
  case 'obby':{const p=Math.max(0,Math.min(100,Math.round(-e.p.z/-g.finishZ*100)));return st.won?['🏁 ⭐ '+st.stars,1000-(h.d.n||0)]:[p+'%  ⭐ '+st.stars,p]}
  case 'tower':{const p=Math.max(0,Math.min(100,Math.round(e.p.y/g.topY*100)));return st.won?['🏆',1000-(h.d.n||0)]:[p+'% up',p]}}return ['',0]}
 function done(h){if(!h.d.done){h.d.done=1;h.d.n=order++;if(!firstAt)firstAt=T}}
 /* Called every frame after the rules have run */
 function after(){const g=G;if(!g||!multi())return;const A=all();
  A.forEach(h=>{if(!h.e)return;if(g.id==='color'&&!h.e.alive&&!h.d.done){h.d.out=g.round;done(h);toast(h.name+' is out!',1.4)}if(g.id==='rlgl'&&h.i&&h.e.fin)done(h);if(g.id==='tag'&&g.it===h.e)h.d.it=(h.d.it||0)+(1/60)});
  if(ended||final)return;const L=A.filter(h=>h.e),left=L.filter(h=>!h.d.done);
  if(!left.length||(firstAt&&course()&&T-firstAt>45)||(g.id==='rlgl'&&g.left<=0)||(g.id==='color'&&(g.round>=20||left.length===1&&L.length>1&&!g.bots.some(b=>b.alive&&!b.human))))end();
  if(run.ring){run.ring.position.set(me.p.x,me.p.y+.12,me.p.z);run.ring.visible=me.alive}others().forEach(h=>{if(h.ring&&h.e){h.ring.position.set(h.e.p.x,h.e.p.y+.12,h.e.p.z);h.ring.visible=h.e.alive}})}
 function end(){final=true;const L=all().filter(h=>h.e).map(h=>({h,s:score(h)})).sort((a,b)=>b.s[1]-a.s[1]);const tie=L.length>1&&L[0].s[1]===L[1].s[1];
  finish(tie?"It's a draw!":L[0].h.name+' wins! 🏆',L.map((o,i)=>(i+1)+'. '+o.h.name+(o.s[0]?'  '+o.s[0]:'')).join('\n'),20,null)}
 /* The game calls finish() for one player; hold it until everyone is done. */
 function hold(){if(!multi()||final)return false;done(cur||{d:run.d0});if(G&&(G.id==='coins'||G.id==='tag')){end();return true}return true}
 function say(t){if(t&&multi()&&/got the most|time up!|at the end!/i.test(t))return '';if(!t||!multi()||!(cur||inUp)||!/\b(you|bonk|boing|poof|bump|speed|checkpoint|slide)\b/i.test(t))return t;const n=cur?cur.name:all()[0].name;return n+': '+t}

 let H=null,hudT=0;
 function hud(now){if(!now&&performance.now()-hudT<250)return;hudT=performance.now();if(!H){H=document.createElement('div');H.id='tvMP';document.body.appendChild(H)}
  const on=gameOn&&multi()&&run;H.style.display=on?'flex':'none';const n=on&&split()?all().filter(h=>h.e).length:0,B=document.body.classList;B.toggle('tv-multi',!!on);B.toggle('tv-split2',n===2);B.toggle('tv-split4',n>2);if(!on)return;H.innerHTML='';const g=G,t=g.id==='color'?(g.phase==='pick'?Math.max(0,g.pt).toFixed(1):''):g.left!==undefined?Math.max(0,Math.ceil(g.left)):'';
  if(t!==''){const b=document.createElement('strong');b.textContent=t;H.appendChild(b)}
  all().forEach(h=>{const s=document.createElement('span');s.style.background=COL[h.i];s.textContent=h.name+'  '+score(h)[0];H.appendChild(s)});
  const v=document.createElement('em');v.textContent='👁 '+name();H.appendChild(v)}

 return {COL,options,chosen,pick,ring,turn,yaw0(){return own[0]&&views[0]&&(joy.x||joy.y)?views[0].y:camYaw},
  /* A phone with its own view steers by its own camera, whatever the TV is showing. */
  face(i,y,on){own[i]=on?1:0;if(!on||!views[i])return;views[i].y=y;if(gameOn&&!split()&&showing()==='p'+i)camYaw=y},
  begin,control,render,target,hold,hud,say,next,multi,view:name,get quiet(){return multi()},
  set(i,p){own[i]=0;const o=P[i];if(!p){if(o){if(i)off(o);P[i]=null;if(!i&&me&&run)tagMe()}hud(true);return}
   const h=P[i]={i,id:p.id,name:p.name,x:0,y:0,h:0,jq:0,d:{},av:null};if(i){h.av=looks[p.id]||(looks[p.id]=randomAv(false));store.set('cube-looks',looks);if(gameOn)put(h)}if(gameOn)tagMe();hud(true)},
  rename(i,n){if(P[i]){P[i].name=n;if(P[i].e)nameTag(P[i].e,n,COL[i]);if(!i&&gameOn)tagMe()}},
  input(i,x,y,h){const p=P[i];if(p){p.x=x;p.y=y;p.h=h}},jump(i){const p=P[i];if(p)p.jq=.18},
  look(i,d){if(split())views[i].y+=d;else if(!multi()||showing()==='p'+i)camYaw+=d;if(split()&&!i)camYaw=views[0].y},
  newLook(i){const p=P[i];if(!p||!i)return;p.av=looks[p.id]=randomAv(false);store.set('cube-looks',looks);if(p.e)reskin(p.e,p.av)},
  end(){others().forEach(h=>{h.e=null;h.ring=null;h.x=h.y=h.h=0});run=null;R.setScissorTest(false);R.setViewport(0,0,innerWidth,innerHeight);hud(true);if(H)H.style.display='none';document.body.classList.remove('tv-multi','tv-split2','tv-split4')},
  test:{get P(){return P},score,all,get hidden(){return hidden},split,showing}}
})();
CUBI_GFX.renderer(R);CUBI_GFX.renderer(PR);PS.environment=CUBI_GFX.env(PR);
/* Rounded trees. The square ones stay underneath, unseen, so bumping into a tree works as before. */
tree=function(x,z,s=1,y=0){const hide=b=>{b.m.layers.set(1);b.m.userData.cubiStatic=0};hide(box(x,y,z,1.4*s,4.5*s,1.4*s,'#8B5A3C'));hide(box(x,y+4*s,z,5.5*s,4*s,5.5*s,'#3FAE4F'));
 const add=(g,c,a,b,d,k)=>{const m=new THREE.Mesh(g,mat(c));m.position.set(x+a*s,y+b*s,z+d*s);m.scale.setScalar(k*s);m.rotation.y=x+a;m.castShadow=true;m.receiveShadow=true;m.userData.cubiStatic=1;scene.add(m)};
 add(tree.t||(tree.t=new THREE.CylinderGeometry(.5,.85,4.8,10)),'#7A4A2E',0,2.4,0,1);const L=tree.l||(tree.l=new THREE.SphereGeometry(1,16,12));
 [[0,6.4,0,2.9,'#3FAE4F'],[1.9,5.5,.7,1.9,'#379A46'],[-1.8,5.7,-.6,2,'#48B857'],[.3,5.4,-1.9,1.8,'#379A46'],[-.4,5.3,1.9,1.8,'#3FAE4F'],[.5,8.5,.2,1.9,'#5CC766']].forEach(q=>add(L,q[4],q[0],q[1],q[2],q[3]))};
