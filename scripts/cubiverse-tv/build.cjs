#!/usr/bin/env node
// Builds hub/cubiverse/index.html from an exported copy of the girls' Cubiverse page.
//   node scripts/cubiverse-tv/build.cjs path/to/cubiverse.html
// The game code is kept as it is. Each change below must match exactly once, or the build stops.
const fs=require('node:fs'),path=require('node:path');
const src=process.argv[2];if(!src){console.error('Usage: build.cjs <cubiverse.html>');process.exit(1);}
let h=fs.readFileSync(src,'utf8');
const swap=(name,from,to)=>{const n=h.split(from).length-1;if(n!==1)throw Error(`${name}: expected 1 match, found ${n}`);h=h.replace(from,()=>to);};
const here=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// 1. Only the main game script. The later touch-only games are not offered on the TV.
const a=h.indexOf('<script>\n(()=>{\nif(!window.THREE)');if(a<0)throw Error('main script not found');
const end=h.indexOf('</script>',a)+9;h=h.slice(0,end)+'\n</body>\n</html>\n';
// 2. three.js from our own site rather than a third party.
swap('three.js','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','/hub/cubiverse/three.min.js');
// 3. Saves are kept per girl on this TV.
swap('saves','const store={get(k,d){try{const v=localStorage.getItem(k)','const store={get(k,d){try{const v=CUBI_STORE.getItem(k)');
swap('saves write','set(k,v){try{localStorage.setItem(k,JSON.stringify(v))','set(k,v){try{CUBI_STORE.setItem(k,JSON.stringify(v))');
// 4. Let the TV layer lower the drawing size on a slow TV.
swap('renderer',"const R=new THREE.WebGLRenderer({canvas:$('gl')","const R=window.CUBI_RENDERER=new THREE.WebGLRenderer({canvas:$('gl')");
swap('camera','window.__cube={','window.__cube={get yaw(){return camYaw},set yaw(v){camYaw=v},get joy(){return joy},set joy(v){joy=v},get scene(){return scene},');
// 5. Multiplayer and the train-set look. mp.js runs inside the game; these are the places it is called from.
swap('quality','const LOW=/iPhone','const LOW=!window.CUBI_GFX&&/iPhone');
swap('static blocks','m.position.set(x,y+h/2,z);m.castShadow=!o.noShadow;m.receiveShadow=true;scene.add(m);\n  const s=Object.assign({a:{x:x-w/2','m.position.set(x,y+h/2,z);m.castShadow=!o.noShadow;m.receiveShadow=true;m.userData.cubiStatic=1;scene.add(m);\n  const s=Object.assign({a:{x:x-w/2');
swap('begin','camT.copy(me.p);resize3D();','camT.copy(me.p);MP.begin();resize3D();');
swap('control','if(me&&me.hop)hopTick(dt);','MP.control(dt);if(me&&me.hop)hopTick(dt);');
swap('camera','const FT=(G&&G.camTarget)||me;','const FT=MP.target()||(G&&G.camTarget)||me;');
swap('render','R.render(scene,cam);raf=requestAnimationFrame(loop)}','MP.render(dt);MP.hud();NET.host();raf=requestAnimationFrame(loop)}');
swap('clock','function loop(now){const dt=Math.min(.05,(now-last)/1000)','function loop(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000))');
swap('stop','function stopGame(){','function stopGame(){NET.stop();MP.end();');
swap('toast','function toast(t,s=2){','function toast(t,s=2){if(window.CUBI_MP)t=CUBI_MP.say(t);');
swap('banner','function banner(t,bg){','function banner(t,bg){if(window.CUBI_MP)t=CUBI_MP.say(t);');
swap('info','function info(t){','function info(t){if(window.CUBI_MP&&CUBI_MP.quiet)t="";');
swap('right','function right(t){','function right(t){if(window.CUBI_MP&&CUBI_MP.quiet)t="";');
swap('finish','function finish(title,text,earned,bestVal,better){if(ended)return;','function finish(title,text,earned,bestVal,better){if(ended||MP.hold())return;');
swap('steering','function botGo(e,tx,tz,speed,dt){','function botGo(e,tx,tz,speed,dt){if(e.human)return false;');
swap('coins','g.bots.forEach(b=>{let best=null,bd=1e9;g.cs','g.bots.forEach(b=>{if(b.human)return;let best=null,bd=1e9;g.cs');
swap('red light','if(b.fin)return;b.stopAt-=dt;','if(b.fin)return;if(b.human){if(watching&&Math.hypot(b.v.x,b.v.z)>2.5)g.back(b);return}b.stopAt-=dt;');
swap('phone delay','g.turn>.45','g.turn>.75');
swap('tag','(d(a,it)+(a===me?-4:0))-(d(b,it)+(b===me?-4:0))','(d(a,it)+(a===me&&!it.human?-4:0))-(d(b,it)+(b===me&&!it.human?-4:0))');
{const i=h.indexOf('window.__cube={'),mp=here('mp.js')+here('net.js');h=h.slice(0,i)+mp+h.slice(i);}
// 5b. Each phone's own view. net.js keeps a phone's copy of the world in step with the TV.
// The game gets random numbers of its own: three.js uses some for every object's name, which would put a phone that joins late out of step.
swap('own random','<script>\n(()=>{\nif(!window.THREE)','<script>\n(()=>{\nconst Math=Object.create(window.Math);Math.random=()=>window.Math.random();\nif(!window.THREE)');
swap('seed','function startGame(id){','function startGame(id){return NET.seeded(()=>startGame0(id))}\nfunction startGame0(id){');
swap('pictures','c.height=h;draw(c.getContext(\'2d\'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return TEX[key]=t','c.height=h;{const f=()=>draw(c.getContext(\'2d\'),w,h);window.CUBI_NET?CUBI_NET.apart(f):f()}const t=new THREE.CanvasTexture(c);t.anisotropy=4;return TEX[key]=t');
swap('phone loop','if(!gameOn)return;T+=dt;','if(!gameOn)return;T+=dt;if(NET.mirror){NET.frame(dt);raf=requestAnimationFrame(loop);return}');
swap('tag colour','function nameTag(e,name,col){e.name=name;','function nameTag(e,name,col){e.name=name;e.tagC=col;');
swap('burst','function burst(x,y,z,cols,n,spd,sz,life){','function burst(x,y,z,cols,n,spd,sz,life){NET.fx("b",[x,y,z,cols,n||16,spd||8,sz||.35,life||1]);');
swap('emoji','function floatEmoji(e,x,y,z,s){','function floatEmoji(e,x,y,z,s){NET.fx("f",[e,x,y,z,s||2.4]);');
swap('bubble','function say(e,text){if(!e||!scene)return;','function say(e,text){if(!e||!scene)return;if(e.nid)NET.fx("s",[e.nid,String(text).slice(0,80)]);');
swap('own heading','const c=Math.cos(camYaw),s=Math.sin(camYaw);let dx=ix*c+iy*s','const YW=MP.yaw0(),c=Math.cos(YW),s=Math.sin(YW);let dx=ix*c+iy*s');
// 6. The soundtrack replaces the built-in tunes, and the sound effects are lifted to sit over it.
swap('song','function setSong(k){','function setSong(k){if(window.CUBI_MUSIC)CUBI_MUSIC.play(k);');
swap('old tunes','function sched(){const S=SONG','function sched(){if(window.CUBI_MUSIC)return;const S=SONG');
swap('song name','if(musicOn&&SONGS[id])setTimeout','if(musicOn&&!window.CUBI_MUSIC&&SONGS[id])setTimeout');
swap('effects','const m=a.createGain();m.gain.value=1;const comp','const m=a.createGain();m.gain.value=window.CUBI_MUSIC?2.2:1;const comp');
// 7. The TV layer.
swap('head end','</style>\n</head>','</style>\n<style>\n'+here('tv.css')+'</style>\n<script>\n'+here('gfx.js')+'</script>\n<script>\n'+here('tv.js')+'</script>\n<script>\n'+here('music.js')+'</script>\n</head>');
const out=path.join(__dirname,'../../hub/cubiverse/index.html');fs.writeFileSync(out,h);console.log('Built',out,(h.length/1e6).toFixed(1)+' MB');
