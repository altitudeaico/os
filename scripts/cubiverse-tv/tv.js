/* Cubiverse TV layer. Drives the girls' game with a remote: arrows, OK and Back.
   Loaded before the game, so it sees every button press first. It works through the
   game's own buttons, which keeps it working when a newer copy of the game is dropped in. */
(function(){'use strict';
var GAMES=[
 ['Rainbow Obby','Slide down the rainbow. <b>◀ ▶</b> to steer, <b>OK</b> to jump.'],
 ['Sky Race','Wait for GO, then hold <b>▲</b> to run. <b>OK</b> to jump.'],
 ['Coin Rush','Run around with the arrows and grab the coins. <b>OK</b> to jump.'],
 ['Tower Climb','Climb round and round to the trophy. <b>◀</b> to go round, <b>OK</b> to jump up.'],
 ['Colour Rush','Run to the colour it says before the floor drops! Use the arrows.'],
 ['Red Light, Green Light','Hold <b>▲</b> to run on GREEN. Let go on RED and stand still!']
];
var q=new URLSearchParams(location.search),who=/^(emma|elsie)$/.test(q.get('player'))?q.get('player'):'family';
var P='tv-'+who+'-',$=function(id){return document.getElementById(id)};
/* Each girl keeps her own avatar, coins and best scores on this TV. */
window.CUBI_STORE={getItem:function(k){return localStorage.getItem(P+k)},setItem:function(k,v){localStorage.setItem(P+k,v)}};
var fresh=false;
try{if(CUBI_STORE.getItem('cube-name')===null){fresh=true;CUBI_STORE.setItem('cube-name',JSON.stringify(who==='family'?'Olatoye':who[0].toUpperCase()+who.slice(1)))}}catch(e){}

var DIRS={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39},held={},okHeld=false,cur=null,curPanel='',lastGame='',panelAt=0,backAt=0,tipT=0;
function norm(k,c){for(var d in DIRS)if(k===d||c===DIRS[d])return d;
 if(k==='Enter'||k==='OK'||k===' '||c===13||c===23||c===66||c===32)return 'ok';
 if(k==='Escape'||k==='GoBack'||k==='BrowserBack'||k==='Backspace'||c===4||c===27||c===8||c===461)return 'back';return ''}
function shown(e){return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0}
function panel(){var ids=['oops','ask','menu','res'];for(var i=0;i<ids.length;i++)if(shown($(ids[i])))return ids[i];return $('game')&&$('game').classList.contains('on')?'play':'hub'}
function send(type,key){var e=new KeyboardEvent(type,{key:key,bubbles:true});e.cubiTV=true;window.dispatchEvent(e)}
function release(){for(var d in held)if(held[d]){held[d]=false;send('keyup',d)}jump(false)}
function jump(on){if(on===okHeld)return;okHeld=on;var b=$('jumpB');if(b)b.dispatchEvent(new Event(on?'pointerdown':'pointerup',{cancelable:true}))}
/* On Tower Climb, OK uses the game's own "Jump onto it!" help when a block is in reach. */
function hop(){var b=$('jonB'),id=(window.__cube&&__cube.G||{}).id;if(id!=='tower'||!b||!b.classList.contains('on'))return false;b.dispatchEvent(new Event('pointerdown',{cancelable:true}));return true}
/* A remote cannot drag the view, so on Tower Climb the view follows the player round the tower. */
function follow(){var c=window.__cube;if(curPanel==='play'&&c&&c.G&&c.me&&c.G.id==='tower'){var d=Math.atan2(c.me.p.x,c.me.p.z)-c.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));c.yaw+=d*.08}requestAnimationFrame(follow)}
function action(){var ids=['actB','buyB','eatB'];for(var i=0;i<ids.length;i++)if(shown($(ids[i])))return $(ids[i]);return null}

function choices(p){var sel={hub:'#tvLook,#gameList>.tv-game',res:'#againB,#homeB',menu:'#menu button',ask:'#askOk,#askNo',oops:'#oops button'}[p];
 return sel?[].slice.call(document.querySelectorAll(sel)).filter(shown):[]}
function focus(e){if(cur)cur.classList.remove('tv-focus');cur=e;if(e){e.classList.add('tv-focus');if(curPanel==='menu')e.scrollIntoView({block:'nearest'});if(e.dataset.tv)lastGame=e.dataset.tv}}
function start(p){var c=choices(p);focus(p==='hub'?(c.find(function(b){return b.dataset.tv===(lastGame||GAMES[0][0])})||c[0]):c[0])}
function move(p,d){var c=choices(p);if(!cur||c.indexOf(cur)<0){start(p);return}
 var a=cur.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2,best=null,bs=1e9;
 c.forEach(function(b){if(b===cur)return;var r=b.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y;
  var along=d==='ArrowLeft'?-dx:d==='ArrowRight'?dx:d==='ArrowUp'?-dy:dy,cross=d==='ArrowLeft'||d==='ArrowRight'?Math.abs(dy):Math.abs(dx);
  if(along<5)return;var s=along+cross*2.5;if(s<bs){bs=s;best=b}});if(best)focus(best)}

function sync(){var p=panel();if(p==='hub'&&$('gameList'))mark();
 if(p!==curPanel){curPanel=p;panelAt=Date.now();release();focus(null);if(last)still();if(p!=='play'){tip('');start(p)}}
 else if(p!=='play'&&(!cur||!document.contains(cur)))start(p);
 if(p==='play'){var a=action();['actB','buyB','eatB'].forEach(function(id){var b=$(id);if(b)b.classList.toggle('tv-ok',b===a)})}}
function tip(h){var t=$('tvTip');if(!t)return;clearTimeout(tipT);t.innerHTML=h;t.style.display=h?'block':'none';if(h)tipT=setTimeout(function(){t.style.display='none'},8000)}
function leave(){release();if(link&&link.up())link.send({t:'tv',gone:1});if(window.parent!==window){try{window.parent.postMessage({type:'cubiverse:exit'},location.origin)}catch(e){}}else if(history.length>1)history.back()}

function back(){var n=Date.now();if(n-backAt<300)return true;backAt=n;sync();var p=curPanel;
 if(p==='menu')$('menu').style.display='none';else if(p==='ask')$('askNo').click();else if(p==='oops')$('oops').style.display='none';
 else if(p==='res')$('homeB').click();else if(p==='play')$('leaveB').click();else leave();
 sync();return true}
function down(k,c,repeat){var n=norm(k,c);if(!n)return false;if(n==='back'){if(!repeat)back();return true}
 sync();var p=curPanel;
 if(p==='play'){if(n!=='ok'){if(!held[n]){held[n]=true;send('keydown',n)}return true}
  if(repeat)return true;var a=action();if(a)a.click();else if(!hop())jump(true);return true}
 if(n!=='ok'){move(p,n);return true}
 /* A player still tapping OK to jump must not press a button on a panel that has just appeared. */
 if(repeat||Date.now()-panelAt<(p==='res'?900:250))return true;
 if(cur){var g=cur.dataset.tv,b=cur;b.click();sync();if(g&&curPanel==='play')tip((GAMES.find(function(x){return x[0]===g})||[])[1]+'<br><b>Back</b> to choose another game')}
 return true}
function up(k,c){var n=norm(k,c);if(!n)return false;if(n==='ok')jump(false);else if(held[n]){held[n]=false;send('keyup',n)}return true}
window.addEventListener('keydown',function(e){if(e.cubiTV)return;if(down(e.key,e.keyCode,e.repeat)){e.preventDefault()}e.stopImmediatePropagation()},true);
window.addEventListener('keyup',function(e){if(e.cubiTV)return;if(up(e.key,e.keyCode))e.preventDefault();e.stopImmediatePropagation()},true);
window.addEventListener('blur',release);
window.CubiTV={down:down,up:up,back:back,state:function(){sync();return {panel:curPanel,focus:cur&&(cur.dataset.tv||cur.id||cur.textContent)}}};

/* The game rebuilds its list whenever the menu opens, so the six TV games are re-marked each time. */
function mark(){var L=$('gameList');[].forEach.call(L.children,function(b){var t=b.textContent;GAMES.forEach(function(g,i){if(t.indexOf(g[0])===0&&b.dataset.tv!==g[0]){b.dataset.tv=g[0];b.classList.add('tv-game');b.style.order=i;
  [].forEach.call(b.querySelectorAll('*'),function(n){if(!n.children.length&&/^Tap to play$/i.test(n.textContent.trim()))n.textContent='Press OK to play'})}})})}
document.addEventListener('DOMContentLoaded',function(){
 var w=document.querySelector('#hub .wrap'),me=document.querySelector('#hub .me');
 var b=document.createElement('button');b.id='tvLook';b.textContent='🎲 New look';b.onclick=function(){$('randB').click()};me.appendChild(b);
 var f=document.createElement('div');f.id='tvFoot';f.textContent='Arrows to choose  ·  OK to play  ·  Back to leave';w.appendChild(f);
 var t=document.createElement('div');t.id='tvTip';document.body.appendChild(t);
 mark();new MutationObserver(mark).observe($('gameList'),{childList:true});
 if(fresh)$('randB').click();
 sync();setInterval(sync,200);follow();speed();phone();
 if(window.parent!==window)window.parent.postMessage({type:'cubiverse:ready'},location.origin);
});
/* ---------- phone controller ---------- */
/* The menu shows a QR code and a short code. One phone plays at a time; another can take a turn. */
var link=null,code='',owner='',ownAt=0,inAt=0,last=null,told='',toldAt=0;
function script(u,ok){var s=document.createElement('script');s.src=u;s.onload=ok;document.head.appendChild(s)}
function phone(){try{code=sessionStorage.getItem('cubi-tv-code')||''}catch(e){}
 script('/hub/cubiverse/link.js',function(){script('/hub/cubiverse/vendor/qrcode.js',function(){script('/hub/cubiverse/vendor/supabase.js',function(){
  if(CubiLink.clean(code).length!==5){code=CubiLink.newCode();try{sessionStorage.setItem('cubi-tv-code',code)}catch(e){}}
  link=CubiLink.open(code,hear,function(up){if(up)qr();else if($('tvPhone'))$('tvPhone').style.visibility='hidden';tell(true)});
  setInterval(watch,250)})})})}
function qr(){var b=$('tvPhone');if(!b){b=document.createElement('div');b.id='tvPhone';document.querySelector('#hub .wrap').appendChild(b)}
 var site=location.host+'/hub/cubiverse/pad.html',q=qrcode(0,'M');q.addData(location.protocol+'//'+site+'#'+code);q.make();
 b.innerHTML='<div class="qr">'+q.createSvgTag({cellSize:4,margin:8,scalable:true})+'</div><div class="tx"><b>Play with a phone</b><span>Scan with the camera</span><i>'+code+'</i></div>';b.style.visibility='visible';badge()}
function badge(){var b=$('tvPhone');if(b)b.querySelector('b').textContent=owner?'📱 Phone connected':'Play with a phone'}
function tell(force){if(!link||!link.up())return;sync();var a=curPanel==='play'?action():null,G=window.__cube&&__cube.G,m={t:'tv',own:owner,panel:curPanel,game:G&&curPanel==='play'?lastGame:'',ok:a?a.textContent:''},k=JSON.stringify(m);
 if(force||k!==told||Date.now()-toldAt>3000){told=k;toldAt=Date.now();link.send(m)}}
function still(){last&&(last.x=last.y=last.h=0);var c=window.__cube;if(c&&'joy' in c)c.joy={x:0,y:0};jump(false)}
function drop(){still();owner='';last=null;badge()}
function own(id){if(owner!==id){still();owner=id;last=null;badge()}ownAt=Date.now()}
function watch(){var n=Date.now();if(owner&&n-ownAt>9000)drop();if(last&&(last.x||last.y||last.h)&&n-inAt>1200)still();tell(false)}
function hear(m){if(!m||typeof m.id!=='string'||m.id.length>20)return;
 if(m.t==='hi'){if(!owner||owner===m.id)own(m.id);tell(true);return}
 if(m.t==='take'){own(m.id);tell(true);return}
 if(m.id!==owner)return;ownAt=Date.now();
 if(m.t==='bye'){drop();tell(true)}
 else if(m.t==='key'){if(DIRS[m.k]||m.k==='ok'||m.k==='back'){var k=m.k==='ok'?'Enter':m.k==='back'?'Escape':m.k;if(curPanel==='play'&&m.k!=='back')return;down(k,0,false);tell(false)}}
 else if(m.t==='in'&&m.s){var s={};['x','y','h','j','l'].forEach(function(f){s[f]=+m.s[f]||0});inAt=Date.now();var p=last;last=s;sync();if(curPanel!=='play'||!window.__cube)return;
  __cube.joy={x:Math.max(-1,Math.min(1,s.x/100)),y:Math.max(-1,Math.min(1,s.y/100))};
  if(p){if(s.j!==p.j){jump(false);down('Enter',13,false)}if(!s.h)jump(false);var d=s.l-p.l;if(d&&Math.abs(d)<3)__cube.yaw+=d}}}
/* If the TV struggles, draw fewer pixels rather than letting the game stutter. */
function speed(){var n=0,t0=performance.now(),R=window.CUBI_RENDERER,pr=R?R.getPixelRatio():1,low=0,box=null;
 if(q.has('fps')){box=document.createElement('div');box.id='tvFps';document.body.appendChild(box)}
 (function tick(){n++;var t=performance.now();if(t-t0>=2000){var fps=n*1000/(t-t0);n=0;t0=t;
  if(curPanel==='play'&&Date.now()-panelAt>4000&&!document.hidden){low=fps<24?low+1:0;if(low>=2&&R&&pr>.66){pr=Math.max(.66,pr*.8);R.setPixelRatio(pr);window.dispatchEvent(new Event('resize'));low=0}}
  if(box)box.textContent=Math.round(fps)+' fps · '+pr.toFixed(2)+'x'}
 requestAnimationFrame(tick)})()}
})();
