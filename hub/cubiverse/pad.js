/* Phone side of the Cubiverse controller. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},link=null,code='',id='',tv=null,heard=0,opened=0,mine=false,playing=false;
var COL=['#FF4F93','#2F9BFF','#22A855','#D98A00'],name='';
try{id=localStorage.getItem('cubi-pad-id')||'';name=localStorage.getItem('cubi-pad-name')||''}catch(e){}
if(!id){id=CubiLink.newCode()+CubiLink.newCode();try{localStorage.setItem('cubi-pad-id',id)}catch(e){}}
/* Everything the TV needs is a running total, so one lost message never loses a jump. */
var S={x:0,y:0,h:0,j:0,l:0,v:0,o:0},sent='',sentAt=0,due=0;
function say(o){o.id=id;if(chan&&chan.readyState==='open'&&o.t==='in'){chan.send(JSON.stringify(o));return}link&&link.send(o)}
function flush(){due=0;if(!mine)return;var m=JSON.stringify(S);sentAt=Date.now();sent=m;say({t:'in',s:JSON.parse(m)})}
function change(now){if(due&&!now)return;clearTimeout(due);var w=now?0:Math.max(0,55-(Date.now()-sentAt));if(!w)flush();else due=setTimeout(flush,w)}
/* ---------- my own view: the game as this player sees it, drawn on this phone ---------- */
var chan=null,rtc=null,win=null,M=null,early=[],wantView=true,tries=0,slowly=false,heardView=0,hud=null,rtcAt=0,badGL=false;
try{wantView=localStorage.getItem('cubi-pad-view')!=='0'}catch(e){}
function live(){return !!(M&&M.test.on&&Date.now()-heardView<4000)}
function feed(s){heardView=Date.now();var m;try{m=JSON.parse(s)}catch(e){return}if(m.k==='start'||m.k==='stop')early=[];if(M){M.recv(m);if(m.k==='start')show()}else if(early.length<4000)early.push(m)}
function wantsView(){return wantView&&mine&&!badGL}
function viewOn(){if(!wantsView()||!link||!link.up())return;
 if(!win){win=document.createElement('iframe');win.id='world';win.title='Your view';win.tabIndex=-1;win.src='/hub/cubiverse/index.html?mirror=1';document.body.insertBefore(win,document.body.firstChild);
  win.onload=function(){var w=win&&win.contentWindow;if(!w)return;M=w.CubiMirror||null;if(!M){badGL=true;viewOff();return}M.view.id=id;M.slow(slowly);M.onHud=function(h){hud=h;head()};var q=early;early=[];q.forEach(function(m){M.recv(m)});show()}}
 if(!rtc&&!chan&&tries<3&&window.RTCPeerConnection&&Date.now()-rtcAt>4000){tries++;rtcAt=Date.now();rtc=CubiLink.offer(function(sdp){say({t:'rtc',sdp:sdp})},function(c){chan=c;tries=0;slowly=false;if(M)M.slow(false);c.onmessage=function(e){feed(e.data)}},function(){rtc=null;chan=null})}
 /* No direct line after a few seconds: take the slower one over the internet. */
 if(!chan&&!slowly&&(tries>=1&&Date.now()-rtcAt>6000||!window.RTCPeerConnection)){slowly=true;if(M)M.slow(true)}
 if(slowly&&!chan)say({t:'rtc',slow:1})}
function viewOff(){say({t:'rtc',off:1});if(rtc)rtc.close();rtc=chan=M=null;early=[];slowly=false;tries=0;hud=null;if(win){win.remove();win=null}document.body.classList.remove('live');if(S.o){S.o=0;change(true)}}
function head(){var on=live()&&playing,h=hud&&hud.b,c=$('call');c.hidden=!(on&&h&&h[0]);if(!c.hidden){c.textContent=h[0];c.style.background=h[1]&&h[1]!=='transparent'?h[1]:'';c.style.color=h[2]||''}
 if(on&&hud){var v=hud.v.find(function(v){return v[0]===id});$('where').textContent=[hud.c===''?'':hud.c,v?v[1]:''].filter(function(x){return x!==''}).join('   ')||tv&&tv.game||''}}
/* The camera turns by itself on Tower Climb, so the TV is told where this phone is facing. */
setInterval(function(){var on=playing&&live();document.body.classList.toggle('live',on);if(on){var y=Math.round(M.view.yaw*100)/100;if(!S.o||Math.abs(y-S.v)>.03){S.o=1;S.v=y;change()}}else if(S.o){S.o=0;change(true)}head()},60);
setInterval(viewOn,1000);
function press(k){if(mine){say({t:'key',k:k});buzz()}}
function buzz(){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}

function card(t,p,b,fn){$('ask').hidden=true;$('msg').hidden=false;$('msgT').textContent=t;$('msgP').textContent=p;$('msgB').textContent=b||'';$('msgB').hidden=!b;$('msgB').onclick=fn||null}
function show(){var n=Date.now();$('mineB').hidden=true;
 if(!link)return;
 if(!tv||n-heard>7000){rest();mine=false;$('pad').hidden=$('lookB').hidden=true;
  if(n-opened<6000)card('Connecting…','Looking for the TV.');
  else card('Can’t find the TV','Check Cubiverse is open on the TV and the code there is still '+code+'.','Type the code',ask);return}
 var i=tv.pl.findIndex(function(p){return p&&p.id===id}),p=tv.panel==='play',lead=tv.host===i;mine=i>=0;
 if(!mine){rest();$('pad').hidden=$('lookB').hidden=true;var full=tv.pl.every(Boolean);card(full?'The game is full':'Joining…',full?'Four people are playing. You will join when someone leaves.':'One moment.');return}
 document.documentElement.style.setProperty('--me',COL[i]);
 if(p!==playing){playing=p;rest()}
 $('lookB').hidden=p||(lead&&tv.panel!=='hub');$('mineB').hidden=$('lookB').hidden;$('mineB').textContent=badGL?'My view isn’t available here':'My view: '+(wantView?'On':'Off');if(!p)$('sheet').hidden=true;
 if(!p&&!lead){$('pad').hidden=true;card('You’re in, '+tv.pl[i].n+'!',tv.panel==='hub'?tv.pl[tv.host].n+' is choosing a game on the TV.':'Look at the TV to see who won.');return}
 $('msg').hidden=true;$('ask').hidden=true;$('pad').hidden=false;
 $('play').hidden=!p;$('dp').hidden=p;$('jump').textContent=tv.ok||'Jump';$('back').hidden=!lead;$('back').textContent=tv.panel==='hub'?'Leave':'Back';$('view').hidden=!tv.vs;$('where').textContent=p?(tv.view||tv.game||''):tv.pl.filter(Boolean).length>1?tv.pl.filter(Boolean).length+' players':'1 player so far';head()}
function ask(){viewOff();if(link){say({t:'bye'});link.close();link=null}tv=null;mine=false;$('pad').hidden=$('msg').hidden=$('lookB').hidden=true;$('ask').hidden=false;$('code').hidden=$('codeL').hidden=false;$('name').value=name}
function hear(m){if(m.t==='rtc'&&m.to===id){if(rtc&&m.sdp)rtc.answer(m.sdp);return}if(m.t==='w'){if(slowly&&!chan)feed(m.d);return}if(m.t!=='tv')return;heard=Date.now();tv=m;if(m.gone){tv=null;heard=0;opened=0}show()}
function connect(c){code=c;if(link){viewOff();link.close()}tv=null;opened=Date.now();history.replaceState(null,'','#'+c);
 link=CubiLink.open(c,hear,function(up){if(up)say({t:'hi',n:name});show()});show();awake()}
function rest(){if(S.x||S.y||S.h){S.x=S.y=S.h=0;clearTimeout(due);flush()}else S.h=0;$('knob').style.transform='';$('jump').classList.remove('on')}

/* Stick */
var sid=null;
function stick(e){var r=$('stick').getBoundingClientRect(),R=r.width*.36,x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y);
 if(d>R){x*=R/d;y*=R/d}$('knob').style.transform='translate('+x+'px,'+y+'px)';x/=R;y/=R;if(Math.hypot(x,y)<.16)x=y=0;
 x=Math.round(x*20)*5;y=Math.round(y*20)*5;if(x!==S.x||y!==S.y){S.x=x;S.y=y;change()}}
$('stick').addEventListener('pointerdown',function(e){if(sid!==null)return;sid=e.pointerId;try{this.setPointerCapture(sid)}catch(x){}stick(e);buzz()});
$('stick').addEventListener('pointermove',function(e){if(e.pointerId===sid)stick(e)});
function off(e){if(e.pointerId!==sid)return;sid=null;S.x=S.y=0;$('knob').style.transform='';change(true)}
['pointerup','pointercancel'].forEach(function(t){$('stick').addEventListener(t,off)});
/* Jump */
$('jump').addEventListener('pointerdown',function(e){try{this.setPointerCapture(e.pointerId)}catch(x){}S.j++;S.h=1;this.classList.add('on');buzz();change(true)});
['pointerup','pointercancel'].forEach(function(t){$('jump').addEventListener(t,function(){if(S.h){S.h=0;this.classList.remove('on');change(true)}})});
/* Look around */
var lid=null,lx=0;
$('look').addEventListener('pointerdown',function(e){if(lid!==null)return;lid=e.pointerId;lx=e.clientX;try{this.setPointerCapture(lid)}catch(x){}});
$('look').addEventListener('pointermove',function(e){if(e.pointerId!==lid)return;var d=(e.clientX-lx)*.009;lx=e.clientX;S.l=Math.round((S.l-d)*1000)/1000;if(M)M.view.yaw-=d;change()});
['pointerup','pointercancel'].forEach(function(t){$('look').addEventListener(t,function(e){if(e.pointerId===lid)lid=null})});
/* Menu buttons */
[].forEach.call(document.querySelectorAll('#dp button'),function(b){b.addEventListener('pointerdown',function(){b.classList.add('on');press(b.dataset.k)});['pointerup','pointercancel','pointerleave'].forEach(function(t){b.addEventListener(t,function(){b.classList.remove('on')})})});
$('view').addEventListener('click',function(){var o=$('opts');if(!tv||!tv.vs)return;o.innerHTML='';tv.vs.forEach(function(v){var b=document.createElement('button');b.textContent=v[1];if(v[0]===tv.cv)b.className='on';b.onclick=function(){say({t:'view',v:v[0]});$('sheet').hidden=true;buzz()};o.appendChild(b)});$('sheet').hidden=false});
$('shut').addEventListener('click',function(){$('sheet').hidden=true});
$('mineB').addEventListener('click',function(){if(badGL)return;wantView=!wantView;try{localStorage.setItem('cubi-pad-view',wantView?'1':'0')}catch(e){}if(!wantView)viewOff();else viewOn();show()});
$('lookB').addEventListener('click',function(){say({t:'look'});buzz()});
$('back').addEventListener('click',function(){press('back')});
document.addEventListener('contextmenu',function(e){e.preventDefault()});

$('ask').addEventListener('submit',function(e){e.preventDefault();var c=CubiLink.clean($('code').value);name=$('name').value.trim().slice(0,10);if(!name){$('name').focus();return}try{localStorage.setItem('cubi-pad-name',name)}catch(x){}if(c.length===5){document.activeElement.blur();connect(c)}else $('code').focus()});
/* Keep-alive: often while something is held, so the TV can stop the player if the phone drops out. */
setInterval(function(){if(!link)return;if(mine&&(S.x||S.y||S.h)&&Date.now()-sentAt>350)flush()},200);
setInterval(function(){if(link&&!document.hidden)say({t:'hi',n:name});show()},2500);
document.addEventListener('visibilitychange',function(){if(document.hidden){rest()}else{if(link){opened=Date.now();say({t:'hi',n:name})}awake()}});
window.addEventListener('pagehide',function(){rest();say({t:'bye'})});
window.addEventListener('hashchange',function(){var c=CubiLink.clean(location.hash.slice(1));if(c.length===5&&c!==code){$('code').value=c;if(name)connect(c)}});
function awake(){try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(function(){})}catch(e){}}
var c0=CubiLink.clean(location.hash.slice(1));$('name').value=name;
if(c0.length===5){$('code').value=c0;if(name)connect(c0);else{$('askP').textContent='Type your name to join the game on the TV.';$('code').hidden=$('codeL').hidden=true}}
})();
