/* Phone side of the Cubiverse controller. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},link=null,code='',id='',tv=null,heard=0,opened=0,mine=false,playing=false;
var COL=['#FF4F93','#2F9BFF','#22A855','#D98A00'],name='';
try{id=localStorage.getItem('cubi-pad-id')||'';name=localStorage.getItem('cubi-pad-name')||''}catch(e){}
if(!id){id=CubiLink.newCode()+CubiLink.newCode();try{localStorage.setItem('cubi-pad-id',id)}catch(e){}}
/* Everything the TV needs is a running total, so one lost message never loses a jump. */
var S={x:0,y:0,h:0,j:0,l:0},sent='',sentAt=0,due=0;
function say(o){o.id=id;link&&link.send(o)}
function flush(){due=0;if(!mine)return;var m=JSON.stringify(S);sentAt=Date.now();sent=m;say({t:'in',s:JSON.parse(m)})}
function change(now){if(due&&!now)return;clearTimeout(due);var w=now?0:Math.max(0,55-(Date.now()-sentAt));if(!w)flush();else due=setTimeout(flush,w)}
function press(k){if(mine){say({t:'key',k:k});buzz()}}
function buzz(){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}

function card(t,p,b,fn){$('ask').hidden=true;$('msg').hidden=false;$('msgT').textContent=t;$('msgP').textContent=p;$('msgB').textContent=b||'';$('msgB').hidden=!b;$('msgB').onclick=fn||null}
function show(){var n=Date.now();
 if(!link)return;
 if(!tv||n-heard>7000){rest();mine=false;$('pad').hidden=$('lookB').hidden=true;
  if(n-opened<6000)card('Connecting…','Looking for the TV.');
  else card('Can’t find the TV','Check Cubiverse is open on the TV and the code there is still '+code+'.','Type the code',ask);return}
 var i=tv.pl.findIndex(function(p){return p&&p.id===id}),p=tv.panel==='play',lead=tv.host===i;mine=i>=0;
 if(!mine){rest();$('pad').hidden=$('lookB').hidden=true;var full=tv.pl.every(Boolean);card(full?'The game is full':'Joining…',full?'Four people are playing. You will join when someone leaves.':'One moment.');return}
 document.documentElement.style.setProperty('--me',COL[i]);
 if(p!==playing){playing=p;rest()}
 $('lookB').hidden=p||(lead&&tv.panel!=='hub');
 if(!p&&!lead){$('pad').hidden=true;card('You’re in, '+tv.pl[i].n+'!',tv.panel==='hub'?tv.pl[tv.host].n+' is choosing a game on the TV.':'Look at the TV to see who won.');return}
 $('msg').hidden=true;$('ask').hidden=true;$('pad').hidden=false;
 $('play').hidden=!p;$('dp').hidden=p;$('jump').textContent=tv.ok||'Jump';$('back').hidden=!lead;$('back').textContent=tv.panel==='hub'?'Leave':'Back';$('view').hidden=!tv.view;$('where').textContent=p?(tv.view||tv.game||''):tv.pl.filter(Boolean).length>1?tv.pl.filter(Boolean).length+' players':'1 player so far'}
function ask(){if(link){say({t:'bye'});link.close();link=null}tv=null;mine=false;$('pad').hidden=$('msg').hidden=$('lookB').hidden=true;$('ask').hidden=false;$('code').hidden=$('codeL').hidden=false;$('name').value=name}
function hear(m){if(m.t!=='tv')return;heard=Date.now();tv=m;if(m.gone){tv=null;heard=0;opened=0}show()}
function connect(c){code=c;if(link)link.close();tv=null;opened=Date.now();history.replaceState(null,'','#'+c);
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
$('look').addEventListener('pointermove',function(e){if(e.pointerId!==lid)return;S.l=Math.round((S.l-(e.clientX-lx)*.009)*1000)/1000;lx=e.clientX;change()});
['pointerup','pointercancel'].forEach(function(t){$('look').addEventListener(t,function(e){if(e.pointerId===lid)lid=null})});
/* Menu buttons */
[].forEach.call(document.querySelectorAll('#dp button'),function(b){b.addEventListener('pointerdown',function(){b.classList.add('on');press(b.dataset.k)});['pointerup','pointercancel','pointerleave'].forEach(function(t){b.addEventListener(t,function(){b.classList.remove('on')})})});
$('view').addEventListener('click',function(){say({t:'view'});buzz()});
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
