/* Unicorn Wonderland, live: the scene's own painting drawn by a shader so she can talk,
   blink and nod, with a small 3D train set on the snow in front of her.
   Plays only the fixed recorded lines listed here. Takes no text, URLs or files from outside.
   If WebGL is missing or too slow it removes itself and the still picture underneath stays. */
(function(g){'use strict';
const BASE='/hub/atmosphere/unicorn/',W=1672,H=941;
// open: mouth opening, 0-9, twenty steps a second, measured from each recording.
const LINES=[
 {
  "id": "hello",
  "text": "Hello! I'm the Christmas unicorn. I can talk now!",
  "open": "002799889953679621356264434895012322200000373288517801364322100000"
 },
 {
  "id": "soon",
  "text": "Christmas is coming very soon!",
  "open": "00259331853115431299967358655222763222100000"
 },
 {
  "id": "eve",
  "text": "Only one more sleep until Christmas!",
  "open": "00699976359988754223124310002542243013322221022000000"
 },
 {
  "id": "day",
  "text": "It's Christmas Day! Merry Christmas!",
  "open": "049140277319620788654799783126322421120000000"
 },
 {
  "id": "after",
  "text": "I hope you had a lovely Christmas!",
  "open": "00798269601462545676899104511253434321342000000"
 },
 {
  "id": "train",
  "text": "Look at my train set! It goes round and round in the snow.",
  "open": "02896263875335677463320030000000650399532697999347648776634333554874222000000"
 },
 {
  "id": "presents",
  "text": "Choo choo! All the presents are on the train.",
  "open": "00347970433774310999490287545224455675132654333100000"
 },
 {
  "id": "horn",
  "text": "My horn is sparkly, and my nose is very, very cold.",
  "open": "0189830899634650354001221000000189989976763443105543321055330115532112000000"
 },
 {
  "id": "friend",
  "text": "Do you want to be my friend? Yes? Yay!",
  "open": "00468849925348886510275343200000039962651139753210000000"
 },
 {
  "id": "bells",
  "text": "Shhh. I think I can hear sleigh bells.",
  "open": "009943892335122542013100000049707945821784498634255540875332121000000"
 },
 {
  "id": "dance",
  "text": "Can you do a unicorn dance? Wiggle, wiggle, jump!",
  "open": "01389984677459951144442664310563000000159427764117914541156752000000000"
 },
 {
  "id": "teddy",
  "text": "Teddy is riding on the train. Wave to Teddy!",
  "open": "0127645366525999654445414154323300000001699960230335132110000000"
 }
];
const byId=id=>LINES.find(l=>l.id===id);
const ORDER=['hello','count','train','presents','horn','friend','bells','dance','teddy'];
function countLine(now){const m=now.getMonth(),d=now.getDate();if(m===11)return d<24?'soon':d===24?'eve':d===25?'day':'after';return m===0?'after':'soon';}
/* Voice, bubble and whistle work even when the 3D view does not. */
function create(o){
 const {host,image,bubble}=o,calm=!!o.calm;let live=null,talk=null,li=0,bubbleTimer=0,fast=false;
 const voice=new g.Audio(),whistle=new g.Audio(BASE+'toot.mp3');voice.preload='auto';whistle.volume=.7;
 function finish(){if(!talk)return;talk=null;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>bubble.classList.remove('on'),1300);if(o.onTalk)o.onTalk(false);}
 voice.onended=finish;
 async function say(){
  let id=ORDER[li++%ORDER.length];if(id==='count')id=countLine(new Date());
  const line=byId(id);clearTimeout(bubbleTimer);bubble.textContent=line.text;bubble.classList.add('on');
  const mine=talk={line,at:performance.now(),sound:false};if(o.onTalk)o.onTalk(true);if(live)live.wake();
  voice.src=BASE+line.id+'.mp3';
  try{await voice.play();if(talk===mine)mine.sound=true;}
  catch(e){if(talk!==mine)return;setTimeout(()=>{if(talk===mine)finish();},line.open.length*50);throw Error('She is talking, but this TV would not play the sound');}
 }
 async function toot(){if(live)live.toot();whistle.currentTime=0;try{await whistle.play();}catch(e){throw Error('This TV would not play the whistle');}}
 function mouth(now){if(!talk)return 0;const s=talk.sound?voice.currentTime:(now-talk.at)/1000,i=s*20,a=talk.line.open,k=Math.floor(i);return ((+a[k]||0)*(1-i+k)+(+a[k+1]||0)*(i-k))/9;}
 try{live=scene();}catch(e){live=null;}
 function drop(){if(live){const l=live;live=null;l.destroy();}}
 function scene(){
  const canvas=document.createElement('canvas');canvas.className='unicorn-live';
  const THREE=g.THREE;if(!THREE)return null;
  let pictureReady=false,raf=0,paused=calm,dirty=true,scale=1;
  const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false;
  const fail=()=>setTimeout(drop,0);
const F=1492,cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/F)*180/Math.PI,W/H,.1,100);
cam.position.set(0,4,0);cam.rotation.x=-Math.atan(70.5/F);
const tex=new THREE.Texture();tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.flipY=false;
const im=new Image();im.onload=()=>{tex.image=im;tex.needsUpdate=true;pictureReady=true};im.onerror=()=>fail('picture');im.src=image;
const U={t:{value:tex},view:{value:new THREE.Vector4(0,0,W,H)},open:{value:0},nod:{value:0},blink:{value:0},time:{value:0},glow:{value:0}};
const back=new THREE.Scene(),bcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
back.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
vertexShader:'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec4 view;uniform float open,nod,blink,time,glow;
vec4 pic(vec2 p){return texture2D(t,p/vec2(1672.,941.));}
void seg(vec2 p,vec2 a,vec2 b,float i,inout float best,inout float side,inout float al){
 vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);float l=length(p-a-d*h);
 if(l<best){best=l;side=d.y*(p.x-a.x)-d.x*(p.y-a.y);al=(i+h)/3.;}}
void main(){
 vec2 p=view.xy+v*view.zw;
 /* head turns about the neck, fading out smoothly */
 float w=1.-smoothstep(115.,250.,distance(p,vec2(1112.,235.)));
 float a=-nod*w;vec2 c=vec2(1195.,300.),q=p-c;
 p=c+vec2(cos(a)*q.x-sin(a)*q.y,sin(a)*q.x+cos(a)*q.y);
 /* mane and tail drift */
 float m=smoothstep(1215.,1290.,p.x)*(1.-smoothstep(1290.,1335.,p.x))*smoothstep(260.,400.,p.y)*(1.-smoothstep(470.,520.,p.y));
 float ta=(1.-smoothstep(985.,1030.,p.x))*smoothstep(930.,965.,p.x)*smoothstep(440.,560.,p.y)*(1.-smoothstep(630.,665.,p.y));
 p.x+=sin(time*1.3+p.y*.02)*4.*(m+ta);
 /* mouth */
 vec3 inside=vec3(0.);float mouth=0.;
 if(open>.01&&distance(p,vec2(1105.,325.))<70.){
  float best=1e3,side=0.,al=0.;
  seg(p,vec2(1114.,308.),vec2(1107.,319.),0.,best,side,al);
  seg(p,vec2(1107.,319.),vec2(1099.,327.),1.,best,side,al);
  seg(p,vec2(1099.,327.),vec2(1088.,329.),2.,best,side,al);
  if(side>0.){
   float g=open*13.*pow(sin(3.14159*clamp(al*.8+.03,0.,1.)),.8);
   mouth=1.-smoothstep(g-1.2,g+.2,best);
   inside=mix(vec3(.17,.05,.10),vec3(.80,.36,.44),smoothstep(g*.42,g*.8,best));
   p-=vec2(.45,.89)*g*(1.-smoothstep(16.,48.,best));
  }
 }
 vec3 col=pic(p).rgb;
 /* eyelid */
 vec2 e=p-vec2(1130.5,244.);e.y+=e.x*.12;float el=length(e/vec2(12.5,8.5));
 if(el<1.25){float lid=mix(-9.,8.,blink);vec3 sk=pic(vec2(p.x-1.,231.+e.y*.35)).rgb*.93;
  float cov=(1.-smoothstep(lid-1.,lid+1.,e.y))*(1.-smoothstep(.95,1.2,el))*step(.02,blink);
  col=mix(col,sk,cov);col=mix(col,vec3(.16,.12,.2),(1.-smoothstep(.6,1.7,abs(e.y-lid+abs(e.x)*.12)))*step(.02,blink)*(1.-smoothstep(.8,1.05,el)));}
 col=mix(col,inside,mouth);
 /* sparkle along the horn */
 vec2 h0=vec2(1112.,206.),hd=vec2(1046.,143.)-h0;float ht=clamp(dot(p-h0,hd)/dot(hd,hd),0.,1.),hl=length(p-h0-hd*ht);
 col+=vec3(1.,.8,.45)*glow*(exp(-hl*.09)*.45+exp(-hl*.4)*exp(-pow((ht-fract(time*.7)*1.4+.2)*6.,2.)));
 gl_FragColor=vec4(col,1.);}`})));

const S=new THREE.Scene(),C=new THREE.Vector3(.78,0,-16),RAD=2.85;
S.add(new THREE.HemisphereLight(0xc9c0ff,0x6a5c98,1.7));
const sun=new THREE.DirectionalLight(0xffc98a,2.6);sun.position.set(8,6.5,-13);sun.target.position.copy(C);S.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:30});sun.shadow.radius=5;sun.shadow.bias=-.002;
const fill=new THREE.DirectionalLight(0xe5dcff,.9);fill.position.set(-3,5,2);S.add(fill);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.42,metalness:.08,...o});
const mesh=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p&&p.add(o);return o};
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=28)=>new THREE.CylinderGeometry(a,b,h,n),ball=r=>new THREE.SphereGeometry(r,20,14);
const ground=mesh(new THREE.CircleGeometry(9,48),new THREE.ShadowMaterial({color:0x1b1440,opacity:.42}),C.x,0,C.z,S);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
const gold=M(0xf2bd4b,{metalness:.65,roughness:.28}),red=M(0xc91f35),green=M(0x1f7a4d),purple=M(0x7a46c4),pink=M(0xf07fb4),dark=M(0x2b2536),wood=M(0x7c4b2c,{roughness:.9}),steel=M(0xc7c9da,{metalness:.8,roughness:.3}),white=M(0xffffff,{roughness:.8}),lamp=M(0xffe3a0,{emissive:0xffc050,emissiveIntensity:1.6}),fur=M(0xa9683a,{roughness:1});
/* track */
for(let i=0;i<52;i++){const a=i/52*Math.PI*2,s=mesh(box(.86,.06,.17),wood,C.x+Math.cos(a)*RAD,.03,C.z+Math.sin(a)*RAD,S);s.rotation.y=-a}
for(const r of[-.25,.25]){const t=mesh(new THREE.TorusGeometry(RAD+r,.032,8,120),steel,C.x,.09,C.z,S);t.rotation.x=Math.PI/2}
/* wagons: local +x is forwards */
const wheels=[];
function wagon(len,wr,xs){const g=new THREE.Group();S.add(g);for(const x of xs)for(const z of[-.29,.29]){const w=new THREE.Group();w.position.set(x,.1+wr,z);g.add(w);
 const d=mesh(cyl(wr,wr,.09),dark,0,0,0,w);d.rotation.x=Math.PI/2;const h=mesh(cyl(wr*.62,wr*.62,.11),gold,0,0,0,w);h.rotation.x=Math.PI/2;
 for(let k=0;k<3;k++){const s=mesh(box(wr*1.7,.035,.12),dark,0,0,0,w);s.rotation.z=k*Math.PI/3}w.userData.r=wr;wheels.push(w)}
 mesh(box(len,.1,.6),dark,0,.38,0,g);mesh(box(.3,.05,.1),steel,-len/2-.1,.35,0,g);g.userData.len=len;return g}
const loco=wagon(1.65,.2,[-.5,0,.5]);
{const b=mesh(cyl(.3,.3,1.05),red,.25,.75,0,loco);b.rotation.z=Math.PI/2;for(const x of[-.05,.35,.76]){const r=mesh(cyl(.315,.315,.05),gold,x,.75,0,loco);r.rotation.z=Math.PI/2}
const n=mesh(cyl(.24,.24,.06),dark,.8,.75,0,loco);n.rotation.z=Math.PI/2;mesh(ball(.1),lamp,.86,.78,0,loco);
mesh(cyl(.09,.08,.3),dark,.55,1.15,0,loco);mesh(cyl(.17,.09,.14),gold,.55,1.34,0,loco);mesh(ball(.13),gold,.12,1.05,0,loco);
mesh(box(.55,.85,.68),green,-.5,.83,0,loco);mesh(box(.72,.08,.84),red,-.5,1.29,0,loco);mesh(box(.68,.05,.78),white,-.5,1.35,0,loco);
for(const z of[-.345,.345])mesh(box(.3,.28,.02),lamp,-.5,.98,z,loco);
const c=mesh(cyl(.12,.34,.2,4),red,.88,.28,0,loco);c.rotation.y=Math.PI/4}
const gift=(p,x,y,z,s,a,b)=>{mesh(box(s,s,s),a,x,y+s/2,z,p);mesh(box(s*1.03,s*1.03,s*.2),b,x,y+s/2,z,p);mesh(box(s*.2,s*1.03,s*1.03),b,x,y+s/2,z,p);for(const k of[-1,1]){const o=mesh(new THREE.TorusGeometry(s*.16,s*.05,8,14),b,x+k*s*.16,y+s*1.13,z,p);o.rotation.z=k*.5}};
const tub=(col)=>{const g=wagon(1.3,.15,[-.38,.38]);for(const z of[-.32,.32]){mesh(box(1.26,.36,.05),col,0,.6,z,g);mesh(box(1.3,.05,.08),gold,0,.8,z,g)}for(const x of[-.62,.62])mesh(box(.05,.36,.66),col,x,.6,0,g);return g};
const w1=tub(purple);gift(w1,-.32,.45,0,.5,pink,white);gift(w1,.25,.45,.05,.42,gold,red);gift(w1,.02,.92,0,.28,green,white);
const w2=tub(pink);{const t=new THREE.Group();t.position.set(0,.5,0);w2.add(t);t.name='teddy';mesh(ball(.27),fur,0,.2,0,t);mesh(ball(.22),fur,0,.6,0,t);
for(const z of[-.16,.16]){mesh(ball(.08),fur,0,.79,z,t);mesh(ball(.03),dark,.19,.65,z*.5,t);const a=mesh(cyl(.07,.07,.34),fur,.02,.36,z*2,t);a.rotation.x=z>0?-.9:.9;}
mesh(ball(.09),M(0xe9c39a),.18,.56,0,t);mesh(ball(.035),dark,.265,.59,0,t);const s=mesh(new THREE.TorusGeometry(.17,.055,8,20),red,0,.42,0,t);s.rotation.x=Math.PI/2}
const w3=tub(green);for(let i=0;i<3;i++){const y=.62+i*.27;mesh(new THREE.ConeGeometry(.36-i*.09,.42,20),M(0x2e8b57),0,y+.15,0,w3);for(let k=0;k<6;k++){const a=k/6*6.28+i;mesh(ball(.04),[lamp,red,pink][k%3],Math.cos(a)*(.3-i*.09),y+.04,Math.sin(a)*(.3-i*.09),w3)}}mesh(ball(.08),lamp,0,1.52,0,w3);
const train=[loco,w1,w2,w3],offs=[0,1.68,3.2,4.72];
/* steam */
const pc=document.createElement('canvas');pc.width=pc.height=64;{const x=pc.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
const pt=new THREE.CanvasTexture(pc),puffs=Array.from({length:14},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,transparent:true,depthWrite:false,opacity:0}));s.userData.age=9;S.add(s);return s});
let pi=0;const puff=big=>{const s=puffs[pi++%puffs.length];loco.updateMatrixWorld();s.position.copy(loco.localToWorld(new THREE.Vector3(.55,1.45,0)));s.userData={age:0,big}};
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,color:0xffc860,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7}));halo.scale.setScalar(.9);halo.position.set(.95,.78,0);loco.add(halo);


  let vw=1,vh=1,view=[0,0,W,H],zoom=0;
  // Drawn at 1280 wide at most, then scaled up by the TV: a living-room chip has little to spare.
  function resize(){vw=host.clientWidth||1280;vh=host.clientHeight||720;const k=Math.min(1,1280/vw)*scale;R.setPixelRatio(1);R.setSize(Math.round(vw*k),Math.round(vh*k),false);dirty=true;}
  function place(){const A=vw/vh,w=Math.min(W,H*A),h=w/A,wide=[Math.max(0,Math.min(W-w,935-w/2)),(H-h)*.6,w,h],tw=Math.min(w,820),th=tw/A,close=[Math.max(0,Math.min(W-tw,1100-tw*.52)),Math.max(0,Math.min(H-th,300-th*.48)),tw,th];
   view=wide.map((q,i)=>q+(close[i]-q)*zoom);U.view.value.set(...view);cam.setViewOffset(W,H,...view);}
  let last=0,dist=0,v=1.1,ch=0,bl=0,nb=2,cur=0,boost=0,slow=0,seen=0,sum=0;
  function step(now){
   const dt=Math.min(.1,(now-last)/1000||0),t=now/1000;last=now;const talking=!!talk;
   zoom+=((talking?1:0)-zoom)*Math.min(1,dt*3);place();
   const run=!paused;
   if(run){boost=Math.max(0,boost-dt*.5);v+=((fast?2.6:1.1)+boost*.8-v)*Math.min(1,dt*2);dist+=v*dt;
    if((ch+=v*dt)>.62){ch=0;puff(0);}if((nb-=dt)<0){bl=1;nb=2+Math.random()*3;}}
   train.forEach((q,i)=>{const a=-(dist-offs[i])/RAD;q.position.set(C.x+Math.cos(a)*RAD,Math.sin(dist*6+i)*.006,C.z+Math.sin(a)*RAD);q.rotation.y=-a+Math.PI/2;});
   wheels.forEach(w=>w.rotation.z=-dist/w.userData.r);
   if(run)teddy.rotation.x=Math.sin(t*4)*.09;
   puffs.forEach(s=>{const u=s.userData;u.age+=dt;const k=u.age/(u.big?1.9:1.3);s.material.opacity=k<1?(1-k)*(u.big?.8:.5):0;s.position.y+=dt*.75;s.position.x+=dt*.15;s.scale.setScalar((u.big?.4:.22)+k*(u.big?1.1:.6));});
   cur+=(mouth(now)-cur)*Math.min(1,dt*24);U.open.value=Math.min(1,cur);
   U.nod.value=run?Math.sin(t*.8)*.012+(talking?Math.sin(t*3.1)*.03+Math.sin(t*5.3)*.012:0)*zoom:0;
   bl=Math.max(0,bl-dt*4.5);U.blink.value=Math.sin(bl*Math.PI);if(run)U.time.value=t%3600;U.glow.value=.25+zoom*.75;
   R.clear();R.render(back,bcam);R.clearDepth();R.render(S,cam);
  }
  function loop(now){raf=g.requestAnimationFrame(loop);if(!pictureReady||now-last<30)return;
   if(paused&&!talk&&zoom<.004&&!dirty){last=now;return;}
   const gap=now-last;dirty=false;step(now);canvas.classList.add('on');
   // Watch the real frame rate: soften the picture first, then hand back to the still picture.
   if(++seen>20&&gap<1000){sum+=gap;if(++slow===60){const ms=sum/60;slow=0;sum=0;if(ms>85){if(scale>.6){scale=.6;R.shadowMap.enabled=false;S.traverse(m=>{if(m.material)m.material.needsUpdate=true;});resize();seen=0;}else if(ms>130)fail();}}}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
  const teddy=w2.getObjectByName('teddy'),ro=new g.ResizeObserver(resize);
  host.appendChild(canvas);ro.observe(host);resize();raf=g.requestAnimationFrame(loop);
  return {wake(){dirty=true;},toot(){boost=1;dirty=true;for(let i=0;i<6;i++)setTimeout(()=>{if(live)puff(1);},i*110);},
   pause(p){paused=p;dirty=true;},
   destroy(){g.cancelAnimationFrame(raf);ro.disconnect();canvas.remove();for(const q of[S,back])q.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose();});tex.dispose();pt.dispose();R.dispose();}};
 }
 return {say,toot,setFast(f){fast=!!f;},pause(p){if(live)live.pause(p);},isLive:()=>!!live,
  destroy(){talk=null;clearTimeout(bubbleTimer);bubble.classList.remove('on');voice.pause();voice.onended=null;voice.removeAttribute('src');whistle.pause();drop();}};
}
g.UnicornLive={create,LINES,ORDER,countLine};
})(window);
