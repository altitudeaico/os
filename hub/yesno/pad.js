/* The Yes No Game, phone side. It asks; the TV decides. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},link=null,T=null,heard=0,lastN=0,first=true,fullT=0,armed=0,code=CubiLink.clean(location.hash.slice(1)),id='',name='';
function get(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
id=get('yn-id');if(!id){id='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);put('yn-id',id)}
$('name').value=get('yn-name');if(code.length===5){$('code').value=code;$('codeW').hidden=true}
function show(v){['join','wait','play','end'].forEach(function(x){$(x).hidden=x!==v})}
function send(t,o){if(!link)return;o=o||{};o.t=t;o.id=id;link.send(o)}
function hi(){send('hi',{name:name})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function lives(n){return n===1?'1 life':n+' lives'}
function who(i){return T.ps.find(function(p){return p[0]===i})}
function full(t,p,n,ms){$('fT').textContent=t;$('fP').textContent=p||'';$('full').className='full'+(n?' n':'');$('full').hidden=false;clearTimeout(fullT);fullT=setTimeout(function(){$('full').hidden=true},ms)}
function buzz(p){if(navigator.vibrate)navigator.vibrate(p)}
function kick(msg){if(link)link.close();link=null;T=null;$('undo').hidden=true;$('full').hidden=true;$('jP').textContent=msg;$('codeW').hidden=false;show('join')}

$('join').onsubmit=function(e){e.preventDefault();name=$('name').value.trim();code=CubiLink.clean($('code').value);
 if(!name){$('jP').textContent='Type your name first.';$('name').focus();return}if(code.length!==5){$('jP').textContent='Type the five letters and numbers on the TV.';$('codeW').hidden=false;$('code').focus();return}
 put('yn-name',name);document.activeElement&&document.activeElement.blur();if(link)link.close();T=null;first=true;heard=Date.now();show('wait');$('wT').textContent='Joining\u2026';$('wP').textContent='';$('who').textContent='';$('boss').hidden=true;$('addF').hidden=true;
 link=CubiLink.open('yn-'+code,hear,function(up){if(up)hi()});awake()};
function awake(){if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){})}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&link){hi();awake()}});
setInterval(function(){if(!link)return;hi();if(Date.now()-heard>12000){$('wP').textContent='Can\u2019t reach the TV. Check the code is still on the screen.';if($('play').hidden===false)$('me').textContent='Lost the TV, reconnecting\u2026'}},2500);

function hear(m){if(m.t!=='tv')return;heard=Date.now();if(m.full===id){kick('This game is full.');return}if(m.gone){kick('The game was closed on the TV.');return}if(!m.ps)return;
 var was=T&&T.phase;T=m;var me=who(id);if(!me){hi();return}
 if(m.last&&m.last.n>lastN&&!first&&m.phase==='play'){var w=who(m.last.who);if(w){if(m.last.who===id){full('Caught!','You said '+m.last.word+'. '+(me[3]?lives(me[3])+' left.':'You\u2019re out, but keep listening.'),0,1700);buzz([200,80,200])}else if(m.last.by===id)buzz(60)}}
 first=false;if(m.last)lastN=Math.max(lastN,m.last.n);if(m.n<lastN)lastN=m.n;
 var boss=m.lead===id;
 if(m.phase==='count'){show('play');full(m.count||'GO!','',1,1100);if(was!=='count')$('q').textContent=pick();rows();buzz(40)}
 else if(m.phase==='lobby'){show('wait');lobby(me,boss)}
 else if(m.phase==='play'){show('play');if(!$('q').textContent)$('q').textContent=pick();rows()}
 else end(me,boss);
 var u=m.phase==='play'&&m.last&&(m.last.by===id||boss);$('undo').hidden=!u;if(u){var x=who(m.last.who);$('undo').dataset.n=m.last.n;$('undo').textContent='Undo: '+(x?(x[0]===id?'I':x[1]):'')+' said '+m.last.word}
 $('finish').hidden=!(boss&&m.phase==='play')}
function pick(){var q;do{q=YESNO_QS[Math.floor(Math.random()*YESNO_QS.length)]}while(q===$('q').textContent);return q}
function seg(box,vals,cur,lab,key){if(!box.children.length)vals.forEach(function(v){var b=el('button','',lab(v));b.type='button';b.onclick=function(){var o={};o[key]=v;send('set',o)};box.append(b)});vals.forEach(function(v,i){box.children[i].className=v===cur?'on':''})}
function sig(box,s){if(box.dataset.s===s)return false;box.dataset.s=s;box.textContent='';return true}
function line(p,t){var r=el('div','row');r.style.setProperty('--c',p[2]);var n=el('div','nm');n.append(el('b','',p[1]+(p[0]===id?' (you)':'')),el('small','',t));r.append(n);return r}
function lobby(me,boss){$('wT').textContent='You\u2019re in, '+me[1]+'!';$('wP').textContent=boss?'You\u2019re in charge. Start when everyone is here.':((who(T.lead)||[])[1]||'The TV remote')+' will start the game.';
 $('boss').hidden=!boss;$('addF').hidden=false;$('start').textContent=T.ps.length<2?'Waiting for one more':'Start';
 seg($('sL'),[3,5,10],T.lives,String,'lives');seg($('sM'),[3,5,10,0],T.mins,function(v){return v?v+' min':'No limit'},'mins');
 if(sig($('who'),JSON.stringify(T.ps)))T.ps.forEach(function(p){var r=line(p,p[5]?'No phone':'Ready');if(p[5]){var b=el('button','','Remove');b.style.fontSize='15px';b.onclick=function(){send('drop',{who:p[0]})};r.append(b)}$('who').append(r)})}
/* Rows are built once per set of players and then updated in place, so a tap is never lost to a redraw. */
function rows(){var me=who(id),l=T.left,ps=T.ps.filter(function(p){return p[0]!==id}).concat([me]);$('me').textContent=me[3]?lives(me[3])+' left':'You\u2019re out. Keep listening!';$('clock').textContent=T.mins&&T.phase==='play'?Math.floor(l/60)+':'+('0'+l%60).slice(-2):'';
 if(sig($('rows'),ps.map(function(p){return p[0]+p[1]}).join()))ps.forEach(function(p){var r=line(p,'');['yes','no'].forEach(function(w){var b=el('button','',w==='yes'?'Yes':'No');b.setAttribute('aria-label',p[1]+' said '+w);b.onclick=function(){if(T&&T.phase==='play'){send('catch',{who:p[0],word:w});buzz(30)}};r.append(b)});$('rows').append(r)});
 ps.forEach(function(p,i){var r=$('rows').children[i];r.className='row'+(p[3]?'':' out');r.querySelector('small').textContent=p[3]?lives(p[3]):'Out'})}
function end(me,boss){show('end');var w=T.win.indexOf(id)>=0;$('eT').textContent=w?(T.win.length>1?'You drew!':'You won!'):T.win.map(function(i){return (who(i)||[])[1]}).filter(Boolean).join(' and ')+' won';
 $('eP').textContent='You finished with '+lives(me[3])+' and caught '+me[4]+'.';$('again').hidden=!boss;
 var r=T.ps.slice().sort(function(a,b){return b[3]-a[3]||b[4]-a[4]});if(sig($('eL'),JSON.stringify(r)))r.forEach(function(p){$('eL').append(line(p,lives(p[3])+', caught '+p[4]))})}
$('start').onclick=function(){send('start')};$('again').onclick=function(){send('again')};$('next').onclick=function(){$('q').textContent=pick()};
$('undo').onclick=function(){send('undo',{n:+this.dataset.n});this.hidden=true};
$('finish').onclick=function(){var b=this;if(Date.now()-armed<4000){armed=0;b.textContent='Finish the game';send('finish')}else{armed=Date.now();b.textContent='Tap again to finish';setTimeout(function(){b.textContent='Finish the game'},4000)}};
$('addF').onsubmit=function(e){e.preventDefault();var n=$('addN').value.trim();if(n){send('add',{name:n});$('addN').value=''}};
})();
