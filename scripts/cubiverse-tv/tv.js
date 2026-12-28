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
 ['Red Light, Green Light','Hold <b>▲</b> to run on GREEN. Let go on RED and stand still!'],
 ['Tag','Whoever has the red ring is IT. Run away, or touch someone to pass it on!']
];
var q=new URLSearchParams(location.search),who=/^(emma|elsie)$/.test(q.get('player'))?q.get('player'):'family';
var P='tv-'+who+'-',$=function(id){return document.getElementById(id)};
/* Each girl keeps her own avatar, coins and best scores on this TV. */
window.CUBI_STORE={getItem:function(k){return localStorage.getItem(P+k)},setItem:function(k,v){localStorage.setItem(P+k,v)}};
var fresh=false,MIRROR=window.CUBI_MIRROR=q.get('mirror')==='1';
/* A phone's own view keeps nothing: names, coins and avatars all come from the TV. */
if(MIRROR){var mem={'cube-music':'false','cube-name':'"Phone"'};window.CUBI_STORE={getItem:function(k){return k in mem?mem[k]:null},setItem:function(k,v){mem[k]=v}}}
else try{if(CUBI_STORE.getItem('cube-name')===null){fresh=true;CUBI_STORE.setItem('cube-name',JSON.stringify(who==='family'?'Olatoye':who[0].toUpperCase()+who.slice(1)))}}catch(e){}

var DIRS={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39},held={},okHeld=false,cur=null,curPanel='',lastGame='',panelAt=0,backAt=0,tipT=0;
function norm(k,c){for(var d in DIRS)if(k===d||c===DIRS[d])return d;
 if(k==='Enter'||k==='OK'||k===' '||c===13||c===23||c===66||c===32)return 'ok';
 if(k==='Escape'||k==='GoBack'||k==='BrowserBack'||k==='Backspace'||c===4||c===27||c===8||c===461)return 'back';return ''}
function shown(e){return !!e&&getComputedStyle(e).display!=='none'&&e.getClientRects().length>0}
function panel(){var ids=['oops','ask','menu','res','tvLobby'];for(var i=0;i<ids.length;i++)if(shown($(ids[i])))return ids[i];return $('game')&&$('game').classList.contains('on')?'play':'hub'}
function send(type,key){var e=new KeyboardEvent(type,{key:key,bubbles:true});e.cubiTV=true;window.dispatchEvent(e)}
function release(){for(var d in held)if(held[d]){held[d]=false;send('keyup',d)}jump(false)}
function jump(on){if(on===okHeld)return;okHeld=on;var b=$('jumpB');if(b)b.dispatchEvent(new Event(on?'pointerdown':'pointerup',{cancelable:true}))}
/* On Tower Climb, OK uses the game's own "Jump onto it!" help when a block is in reach. */
function hop(){var b=$('jonB'),id=(window.__cube&&__cube.G||{}).id;if(id!=='tower'||!b||!b.classList.contains('on'))return false;b.dispatchEvent(new Event('pointerdown',{cancelable:true}));return true}
function action(){var ids=['actB','buyB','eatB'];for(var i=0;i<ids.length;i++)if(shown($(ids[i])))return $(ids[i]);return null}

function choices(p){var sel={hub:'#tvLook,#tvMusic,#gameList>.tv-game',res:'#againB,#homeB',menu:'#menu button',ask:'#askOk,#askNo',oops:'#oops button',tvLobby:'#tvLobby button'}[p];
 return sel?[].slice.call(document.querySelectorAll(sel)).filter(shown):[]}
function focus(e){if(cur)cur.classList.remove('tv-focus');cur=e;if(e){e.classList.add('tv-focus');if(curPanel==='menu')e.scrollIntoView({block:'nearest'});if(e.dataset.tv&&e.id!=='tvMulti')lastGame=e.dataset.tv}}
function start(p){var c=choices(p);focus(p==='hub'?(c.find(function(b){return b.dataset.tv===(lastGame||GAMES[0][0])})||c[0]):c[0])}
function move(p,d){var c=choices(p);if(!cur||c.indexOf(cur)<0){start(p);return}
 var a=cur.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2,best=null,bs=1e9;
 c.forEach(function(b){if(b===cur)return;var r=b.getBoundingClientRect(),dx=r.left+r.width/2-x,dy=r.top+r.height/2-y;
  var along=d==='ArrowLeft'?-dx:d==='ArrowRight'?dx:d==='ArrowUp'?-dy:dy,cross=d==='ArrowLeft'||d==='ArrowRight'?Math.abs(dy):Math.abs(dx);
  if(along<5)return;var s=along+cross*2.5;if(s<bs){bs=s;best=b}});if(best)focus(best)}

function sync(){var p=panel();if(p==='hub'&&$('gameList'))mark();
 if(p!==curPanel){curPanel=p;panelAt=Date.now();release();focus(null);stillAll();if(p!=='play'){tip('');start(p)}}
 else if(p!=='play'&&(!cur||!document.contains(cur)))start(p);
 if(p==='play'){var a=action();['actB','buyB','eatB'].forEach(function(id){var b=$(id);if(b)b.classList.toggle('tv-ok',b===a)})}}
function tip(h){var t=$('tvTip');if(!t)return;clearTimeout(tipT);t.innerHTML=h;t.style.display=h?'block':'none';if(h)tipT=setTimeout(function(){t.style.display='none'},8000)}
function leave(){release();if(link&&link.up())link.send({t:'tv',gone:1});if(window.parent!==window){try{window.parent.postMessage({type:'cubiverse:exit'},location.origin)}catch(e){}}else if(history.length>1)history.back()}

function back(){var n=Date.now();if(n-backAt<300)return true;backAt=n;sync();var p=curPanel;
 if(p==='menu')$('menu').style.display='none';else if(p==='ask')$('askNo').click();else if(p==='oops')$('oops').style.display='none';else if(p==='tvLobby')lobby(false);
 else if(p==='res')$('homeB').click();else if(p==='play')$('leaveB').click();else leave();
 sync();return true}
function down(k,c,repeat){if((k==='MediaPlayPause'||c===179||c===85)&&panel()==='play'){if(!repeat&&window.CUBI_MP)CUBI_MP.next();return true}
 var n=norm(k,c);if(!n)return false;if(n==='back'){if(!repeat)back();return true}
 sync();var p=curPanel;
 if(p==='play'){if(n!=='ok'){if(!held[n]){held[n]=true;send('keydown',n)}return true}
  if(repeat)return true;var a=action();if(a)a.click();else if(!hop())jump(true);return true}
 if(n!=='ok'){move(p,n);return true}
 /* A player still tapping OK to jump must not press a button on a panel that has just appeared. */
 if(repeat||Date.now()-panelAt<(p==='res'?900:250))return true;
 if(cur){var g=cur.dataset.tv,b=cur;b.click();sync();if(curPanel==='tvLobby'&&b.id!=='tvMulti')cur&&focus(cur);if(g&&curPanel==='play')tip((GAMES.find(function(x){return x[0]===g})||[])[1]+'<br><b>Back</b> to choose another game')}
 return true}
function up(k,c){var n=norm(k,c);if(!n)return false;if(n==='ok')jump(false);else if(held[n]){held[n]=false;send('keyup',n)}return true}
window.addEventListener('keydown',function(e){if(e.cubiTV)return;if(down(e.key,e.keyCode,e.repeat)){e.preventDefault()}e.stopImmediatePropagation()},true);
window.addEventListener('keyup',function(e){if(e.cubiTV)return;if(up(e.key,e.keyCode))e.preventDefault();e.stopImmediatePropagation()},true);
window.addEventListener('blur',release);
window.CubiTV={down:down,up:up,back:back,state:function(){sync();return {panel:curPanel,focus:cur&&(cur.dataset.tv||cur.id||cur.textContent)}}};

/* The game rebuilds its list whenever the menu opens, so the six TV games are re-marked each time. */
function mark(){var L=$('gameList');
 if(!$('tvMulti')){var u=document.createElement('button');u.id='tvMulti';u.className='game tv-game';u.dataset.tv='Multiplayer';u.style.order=GAMES.length;u.innerHTML='<div class="thumb">👥</div><b>Multiplayer</b><small></small>';u.onclick=function(){lobby(true)};L.appendChild(u);multiText()}
 [].forEach.call(L.children,function(b){var t=b.textContent;GAMES.forEach(function(g,i){if(t.indexOf(g[0])===0&&b.dataset.tv!==g[0]){b.dataset.tv=g[0];b.classList.add('tv-game');b.style.order=i;
  [].forEach.call(b.querySelectorAll('*'),function(n){if(!n.children.length&&/^Tap to play$/i.test(n.textContent.trim()))n.textContent='Press OK to play'})}})})}
document.addEventListener('DOMContentLoaded',function(){
 if(MIRROR){document.body.classList.add('mirror');speed();setInterval(function(){var p=window.CubiMirror&&CubiMirror.test.on?'play':'hub';if(p!==curPanel){curPanel=p;panelAt=Date.now()}},300);return}
 var w=document.querySelector('#hub .wrap'),me=document.querySelector('#hub .me');
 var b=document.createElement('button');b.id='tvLook';b.textContent='🎲 New look';b.onclick=function(){$('randB').click()};me.appendChild(b);
 var f=document.createElement('div');f.id='tvFoot';f.textContent='Arrows to choose  ·  OK to play  ·  Back to leave';w.appendChild(f);
 var t=document.createElement('div');t.id='tvTip';document.body.appendChild(t);
 mark();new MutationObserver(mark).observe($('gameList'),{childList:true});
 if(fresh)$('randB').click();
 sync();setInterval(sync,200);speed();phone();
 if(window.parent!==window)window.parent.postMessage({type:'cubiverse:ready'},location.origin);
});
/* ---------- phone controllers ---------- */
/* The menu shows a QR code and a short code. Up to four phones join. The first is player 1 and picks
   the games; if it leaves, the next one in line picks. */
var MAX=4,link=null,code='',seat=[null,null,null,null],told='',toldAt=0;
function script(u,ok){var s=document.createElement('script');s.src=u;s.onload=ok;document.head.appendChild(s)}
function phone(){try{code=sessionStorage.getItem('cubi-tv-code')||''}catch(e){}
 script('/hub/cubiverse/link.js?v=3',function(){script('/hub/cubiverse/vendor/qrcode.js',function(){script('/hub/cubiverse/vendor/supabase.js',function(){
  if(CubiLink.clean(code).length!==5){code=CubiLink.newCode();try{sessionStorage.setItem('cubi-tv-code',code)}catch(e){}}
  link=CubiLink.open(code,hear,function(up){if(up)qr();else if($('tvPhone'))$('tvPhone').style.visibility='hidden';tell(true)});
  setInterval(watch,250)})})})}
function qr(){var b=$('tvPhone');if(!b){b=document.createElement('div');b.id='tvPhone';document.querySelector('#hub .wrap').appendChild(b)}
 var site=location.host+'/hub/cubiverse/pad.html',q=qrcode(0,'M');q.addData(location.protocol+'//'+site+'#'+code);q.make();
 b.innerHTML='<div class="qr">'+q.createSvgTag({cellSize:4,margin:8,scalable:true})+'</div><div class="tx"><b></b><span></span><i>'+code+'</i></div>';b.style.visibility='visible';badge()}
/* ---------- multiplayer screen ---------- */
var SEATS=['#FF4F93','#2F9BFF','#22C55E','#FFB020'];
function remoteOn(){return !!(seat[0]&&seat[0].remote)}
function multiText(){var u=$('tvMulti'),n=count();if(u)u.querySelector('small').textContent=n>1?n+' players ready':'Play together'}
function lobby(open){var b=$('tvLobby');if(!b){b=document.createElement('div');b.id='tvLobby';b.innerHTML='<h2>Multiplayer</h2><div class="lb"><div class="lq"></div><div class="lr"><p>Scan the code with each phone, type a name and tap Join.</p><i></i><ul></ul></div></div><p class="lh"></p><div class="la"><button id="lbGo">Choose a game</button><button id="lbRemote"></button><button id="lbView"></button></div>';document.body.appendChild(b);
  $('lbGo').onclick=function(){lobby(false)};$('lbRemote').onclick=function(){remoteSeat(!remoteOn())};$('lbView').onclick=function(){var M=CUBI_MP,L=M.options(),i=L.findIndex(function(o){return o[0]===M.chosen()});M.pick(L[(i+1)%L.length][0]);drawLobby();tell(true)}}
 b.style.display=open?'flex':'none';if(open)drawLobby();sync()}
function drawLobby(){multiText();var b=$('tvLobby');if(!b||b.style.display==='none')return;var q=document.querySelector('#tvPhone .qr'),n=count(),u=b.querySelector('ul');
 b.querySelector('.lq').innerHTML=q?q.innerHTML:'<span>Connecting to the internet…</span>';b.querySelector('i').textContent=q?code:'';u.innerHTML='';
 for(var i=0;i<MAX;i++){var l=document.createElement('li'),s=seat[i];l.textContent=s?s.name:'Player '+(i+1);l.style.background=s?SEATS[i]:'';l.className=s?'in':'';u.appendChild(l)}
 b.querySelector('.lh').textContent=n<1?'You need two players. Two phones, or one phone and the TV remote.':n<2?'One more player needed.':n+' players ready!';
 $('lbRemote').textContent='TV remote plays too: '+(remoteOn()?'On':'Off');var M=window.CUBI_MP,o=M&&M.options().find(function(o){return o[0]===M.chosen()});$('lbView').textContent='TV shows: '+(o?o[1]:'Automatic')}
/* The remote normally shares player 1 with the first phone. Switched on here, it is a player of its own. */
function remoteSeat(on){var M=window.CUBI_MP;if(on===remoteOn())return;
 if(!on){drop(0);tell(true);return}
 var s=seat[0];if(s){var i=seat.indexOf(null);if(i<0)return;still(0);seat[i]=s;s.last=null;if(M){M.set(0,null);M.set(i,{id:s.id,name:s.name})}}
 seat[0]={id:'#remote',name:'Remote',remote:true,at:0,inAt:0,last:null};if(M)M.set(0,{id:'#remote',name:'Remote'});badge();tell(true)}
function count(){return seat.filter(Boolean).length}
function host(){return seat.findIndex(Boolean)}
function badge(){drawLobby();var b=$('tvPhone');if(!b)return;var n=count();b.querySelector('b').textContent=n?n+(n>1?' players':' player'):'Play with phones';b.querySelector('span').textContent=n<MAX?'Scan to join':'Game is full';
 var l=$('tvWho');if(!l){l=document.createElement('div');l.id='tvWho';document.querySelector('#hub .me').insertBefore(l,$('tvLook'))}l.innerHTML='';seat.forEach(function(s,i){if(!s)return;var c=document.createElement('span');c.textContent=s.name;c.style.background=SEATS[i];l.appendChild(c)})}
function tell(force){if(!link||!link.up())return;sync();var play=curPanel==='play',a=play?action():null,M=window.CUBI_MP,m={t:'tv',pl:seat.map(function(s){return s?{id:s.id,n:s.name}:0}),host:host(),panel:curPanel==='tvLobby'?'hub':curPanel,game:play?lastGame:'',ok:a?a.textContent:'',view:M&&play&&M.multi()?M.view():'',vs:M&&M.multi()?M.options():0,cv:M?M.chosen():''},k=JSON.stringify(m);
 if(force||k!==told||Date.now()-toldAt>3000){told=k;toldAt=Date.now();link.send(m)}}
function push(i,s){var M=window.CUBI_MP,c=window.__cube;if(!M)return;if(i)M.input(i,s.x/100,s.y/100,s.h);else if(c)c.joy={x:s.x/100,y:s.y/100}}
function still(i){var s=seat[i];if(s&&s.last)s.last.x=s.last.y=s.last.h=0;push(i,{x:0,y:0,h:0});if(!i)jump(false)}
function stillAll(){for(var i=0;i<MAX;i++)if(seat[i])still(i)}
function drop(i){still(i);if(seat[i])unview(seat[i].id);seat[i]=null;if(window.CUBI_MP)CUBI_MP.set(i,null);badge()}
function clean(n){return String(n||'').replace(/[^\p{L}\p{N} '\-]/gu,'').trim().slice(0,10)}
function join(m){var i=seat.findIndex(function(s){return s&&s.id===m.id}),n=clean(m.n);
 if(i<0){i=seat.indexOf(null);if(i<0)return;seat[i]={id:m.id,name:n||'Player '+(i+1),at:0,inAt:0,last:null};if(window.CUBI_MP)CUBI_MP.set(i,{id:m.id,name:seat[i].name});badge()}
 else if(n&&n!==seat[i].name){seat[i].name=n;if(window.CUBI_MP)CUBI_MP.rename(i,n);badge()}
 seat[i].at=Date.now()}
function watch(){var n=Date.now();seat.forEach(function(s,i){if(!s||s.remote)return;if(n-s.at>9000){drop(i);return}if(s.last&&(s.last.x||s.last.y||s.last.h)&&n-s.inAt>1200)still(i)});tell(false)}
/* ---------- a phone's own view ----------
   Phone and TV talk directly over the home Wi-Fi. If they can't, the same news goes over the internet, less often. */
var rtc={},slow={};
function unview(id){if(rtc[id]){try{rtc[id].close()}catch(e){}delete rtc[id]}delete slow[id];if(window.CUBI_NET){CUBI_NET.leave(id);slowPeer()}}
function slowPeer(){var N=window.CUBI_NET,any=Object.keys(slow).length;if(!N)return;if(any)N.join('*',function(s){link.send({t:'w',to:'*',d:s})},170);else N.leave('*')}
function viewer(id,m){
 if(m.off){unview(id);return}
 if(m.slow){if(!slow[id]){slow[id]=1;slowPeer()}return}
 if(!m.sdp||!window.RTCPeerConnection)return;if(rtc[id])try{rtc[id].close()}catch(e){}
 rtc[id]=CubiLink.answer(m.sdp,function(sdp){link.send({t:'rtc',to:id,sdp:sdp})},function(c){
   c.onmessage=function(e){try{var o=JSON.parse(e.data);o.id=id;hear(o)}catch(x){}};
   delete slow[id];slowPeer();CUBI_NET.join(id,function(s){if(c.readyState==='open')c.send(s)},30,function(){return c.bufferedAmount>200000})},
  function(){CUBI_NET.leave(id)})}
function hear(m){if(!m||typeof m.id!=='string'||m.id.length>20)return;
 if(m.t==='hi'){join(m);tell(true);return}
 var i=seat.findIndex(function(s){return s&&s.id===m.id});if(i<0)return;var me=seat[i];me.at=Date.now();
 if(m.t==='bye'){drop(i);tell(true)}
 else if(m.t==='view'){if(window.CUBI_MP&&CUBI_MP.multi()){if(m.v)CUBI_MP.pick(String(m.v));else if(curPanel==='play')CUBI_MP.next();drawLobby();tell(true)}}
 else if(m.t==='rtc')viewer(m.id,m)
 else if(m.t==='look'){if(window.CUBI_MP){if(i)CUBI_MP.newLook(i);else if(curPanel==='hub')$('randB').click()}}
 else if(m.t==='key'){if(i===host()&&(DIRS[m.k]||m.k==='ok'||m.k==='back')){var k=m.k==='ok'?'Enter':m.k==='back'?'Escape':m.k;if(curPanel==='play'&&m.k!=='back')return;down(k,0,false);tell(false)}}
 else if(m.t==='in'&&m.s){var s={};['x','y'].forEach(function(f){s[f]=Math.max(-100,Math.min(100,+m.s[f]||0))});['h','j','l','v','o'].forEach(function(f){s[f]=+m.s[f]||0});me.inAt=me.at;var p=me.last;me.last=s;if(!i||curPanel!=='play')sync();if(curPanel!=='play'||!window.CUBI_MP)return;
  CUBI_MP.face(i,s.v,s.o);push(i,s);if(p){if(s.j!==p.j){if(i)CUBI_MP.jump(i);else{jump(false);down('Enter',13,false)}}if(!i&&!s.h)jump(false);var d=s.l-p.l;if(d&&!s.o&&Math.abs(d)<3)CUBI_MP.look(i,d)}}}
/* Start with the full look. If the TV struggles, soften the picture a step at a time, then drop shadows. */
function speed(){var n=0,t0=performance.now(),R=window.CUBI_RENDERER,low=0,step=0,box=null;if(!R)return;
 var full=Math.min(R.getPixelRatio(),1280/innerWidth),steps=[[1,1],[.8,1],[.8,0],[.65,0],[.55,0]];
 function set(){R.setPixelRatio(full*steps[step][0]);var sh=!!steps[step][1],G=window.CUBI_GFX,s0=window.__cube&&__cube.scene;if(!G)return;G.plain=step===4;if(s0)s0.environment=G.plain?null:G.env(R);if(R.shadowMap.enabled!==sh){R.shadowMap.enabled=sh;var c=window.__cube;if(c&&c.scene)c.scene.traverse(function(o){if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true})}window.dispatchEvent(new Event('resize'))}
 try{step=Math.min(4,+sessionStorage.getItem('cubi-tv-step')||0)}catch(e){}set();
 if(q.has('fps')){box=document.createElement('div');box.id='tvFps';document.body.appendChild(box)}
 (function tick(){n++;var t=performance.now();if(t-t0>=2000){var fps=n*1000/(t-t0);n=0;t0=t;
  if(curPanel==='play'&&Date.now()-panelAt>4000&&!document.hidden){low=fps<24?low+1:0;if(low>=2&&step<4&&!q.has('hold')){step=Math.min(4,step+(fps<13?2:1));low=0;try{sessionStorage.setItem('cubi-tv-step',step)}catch(e){}set()}}
  if(box)box.textContent=Math.round(fps)+' fps · level '+(5-step)+' of 5 · '+R.info.render.calls+' draws'}
 requestAnimationFrame(tick)})()}
})();
