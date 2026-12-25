/* The Yes No Game, TV side. The TV is the referee: phones only ask, and the TV decides and tells everyone.
   Live messages go over the same kind of channel as the Cubiverse controller. No server storage. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},COLS=['#FFCB3D','#4FC3F7','#7ED957','#FF8A3D','#C58BFF','#FF8FB8','#2ED1B2','#F4F4F4'],LIVES=[3,5,10],MINS=[3,5,10,0],MAX=16,KEY='yesno-game';
var HEART='<path d="M12 21S2 14.5 2 8a5.4 5.4 0 0 1 10-2.8A5.4 5.4 0 0 1 22 8c0 6.500-10 13-10 13z"/>';
var S=null,link=null,last=null,sel=2,flashT=0,endT=0,countT=0,toastT=0,backAt=0,qAt=0,ac=null,seen={};
try{S=JSON.parse(localStorage.getItem(KEY));if(!S||!S.code||Date.now()-S.at>3*36e5)S=null}catch(e){S=null}
if(!S)S={code:CubiLink.newCode(),phase:'lobby',players:[],lives:5,mins:5,left:0,n:0};
if(S.phase==='count')S.phase='lobby';

function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function find(id){return S.players.find(function(p){return p.id===id})}
function phoneOn(p){return !p.np&&seen[p.id]&&Date.now()-seen[p.id]<9000}
function lead(){var p=S.players.find(phoneOn);return p?p.id:''}
function alive(){return S.players.filter(function(p){return p.lives>0})}
function say(){if(!link)return;link.send({t:'tv',phase:S.phase,lives:S.lives,mins:S.mins,left:Math.ceil(S.left),count:S.count||0,lead:lead(),n:S.n,win:S.win||[],
 last:last&&Date.now()-last.at<12000?{n:last.n,who:last.who,by:last.by,word:last.word}:null,
 ps:S.players.map(function(p){return [p.id,p.name,p.c,p.lives,p.got,p.np?1:0]})})}
function changed(){save();draw();say()}

function beep(f,d,type,when,vol){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(when||0);o.type=type||'triangle';o.frequency.value=f;g.gain.setValueAtTime(vol||.25,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}

function clean(s){return String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,12)}
function add(id,name,np){name=clean(name);if(!name||S.players.length>=MAX)return null;
 var base=name,i=2;while(S.players.some(function(p){return p.name.toLowerCase()===name.toLowerCase()}))name=base.slice(0,10)+' '+i++;
 var c=0;while(c<COLS.length&&S.players.some(function(p){return p.c===COLS[c]}))c++;
 var p={id:id,name:name,c:COLS[c%COLS.length]||COLS[S.players.length%COLS.length],lives:S.lives,got:0,np:!!np};S.players.push(p);beep(660,.15);beep(880,.2,'triangle',.1);return p}

function hear(m){if(!m||typeof m!=='object'||m.t==='tv')return;var id=String(m.id||'').slice(0,20);if(!id)return;var me=find(id),was=lead();
 if(m.t==='hi'){seen[id]=Date.now();if(!me&&m.name){if(add(id,m.name))changed();else if(link)link.send({t:'tv',full:id})}else if(lead()!==was)changed();return}
 if(!me)return;seen[id]=Date.now();
 var boss=id===lead();
 if(m.t==='bye'&&S.phase==='lobby'){S.players=S.players.filter(function(p){return p!==me});changed()}
 else if(m.t==='add'&&S.phase==='lobby'){if(add('np'+Date.now().toString(36)+Math.floor(Math.random()*99),m.name,true))changed()}
 else if(m.t==='drop'&&S.phase==='lobby'){S.players=S.players.filter(function(p){return !(p.np&&p.id===m.who)});changed()}
 else if(m.t==='set'&&boss&&S.phase==='lobby'){if(LIVES.indexOf(m.lives)>=0)setLives(m.lives);if(MINS.indexOf(m.mins)>=0)S.mins=m.mins;changed()}
 else if(m.t==='start'&&boss&&S.phase==='lobby')start();
 else if(m.t==='again'&&boss&&S.phase==='end')again();
 else if(m.t==='finish'&&boss&&S.phase==='play')finish();
 else if(m.t==='catch')caught(me,find(m.who),m.word==='no'?'no':'yes');
 else if(m.t==='undo')undo(me,boss,m.n)}

function setLives(n){S.lives=n;S.players.forEach(function(p){p.lives=n})}
function start(){if(S.players.length<2){toast('You need at least two players');return}
 setLives(S.lives);S.players.forEach(function(p){p.got=0});S.phase='count';S.count=3;S.win=[];last=null;tick()}
function tick(){clearTimeout(countT);$('num').textContent=S.count||'GO!';$('num').className='big';void $('num').offsetWidth;$('num').className='big pop';beep(S.count?440:880,S.count?.25:.7,'square',0,.15);draw();say();
 countT=setTimeout(function(){if(S.count){S.count--;tick()}else{S.phase='play';S.left=S.mins*60;nextQ();changed()}},S.count?1000:800)}
function nextQ(){var a=YESNO_QS,q;do{q=a[Math.floor(Math.random()*a.length)]}while(q===$('q').textContent);$('q').textContent=q;qAt=Date.now()}

function caught(by,who,word){if(S.phase!=='play'||endT||!who||who.lives<1)return;
 /* Several people often hear the same slip. Only the first tap counts. */
 if(who.safe&&Date.now()-who.safe<3000)return;
 who.safe=Date.now();who.lives--;if(by!==who)by.got++;S.n++;last={n:S.n,who:who.id,by:by.id,word:word,at:Date.now()};
 beep(180,.5,'sawtooth',0,.22);beep(130,.6,'sawtooth',.18,.22);
 $('fT').textContent=who.name+' said '+word+'!';
 $('fP').textContent=(by===who?'Owned up. ':'Caught by '+by.name+'. ')+(who.lives?who.lives+(who.lives===1?' life left':' lives left'):'Out of lives!');
 $('flash').hidden=false;clearTimeout(flashT);flashT=setTimeout(function(){$('flash').hidden=true},2000);
 if(alive().length<2)endT=setTimeout(finish,5000);
 changed();var c=document.querySelector('[data-id="'+who.id+'"]');if(c)c.classList.add('hit')}
function undo(me,boss,n){if(!last||last.n!==n||S.phase!=='play'||(last.by!==me.id&&!boss)||Date.now()-last.at>12000)return;
 var w=find(last.who),b=find(last.by);if(w){w.lives++;w.safe=0}if(b&&b!==w)b.got--;last=null;clearTimeout(endT);endT=0;clearTimeout(flashT);$('flash').hidden=true;toast((w?w.name:'They')+' gets that life back');changed()}
function rank(){return S.players.slice().sort(function(a,b){return b.lives-a.lives||b.got-a.got})}
function finish(){clearTimeout(endT);endT=0;$('flash').hidden=true;S.phase='end';var r=rank(),t=r[0];S.win=t?r.filter(function(p){return p.lives===t.lives&&p.got===t.got}).map(function(p){return p.id}):[];
 [523,659,784,1047].forEach(function(f,i){beep(f,.4,'triangle',i*.14)});changed()}
function again(){S.phase='lobby';setLives(S.lives);S.players.forEach(function(p){p.got=0});last=null;sel=2;changed()}

function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){$('toast').hidden=true},3000)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function clock(){var l=Math.max(0,Math.ceil(S.left));$('clock').textContent=S.mins?Math.floor(l/60)+':'+('0'+l%60).slice(-2):'';$('clock').className='big'+(l<=30?' low':'');$('clock').hidden=!S.mins}
function names(ids){var a=ids.map(function(i){return (find(i)||{}).name}).filter(Boolean);return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||''}
function draw(){['lobby','count','play','end'].forEach(function(s){$(s).hidden=S.phase!==s});
 $('code').textContent=S.code;
 if(S.phase==='lobby'){var w=$('who');w.textContent='';S.players.forEach(function(p){var c=el('div','chip'),d=el('span','dot');d.style.background=p.c;c.append(d,p.name);w.append(c)});if(!S.players.length)w.append(el('div','chip','Waiting for players\u2026'));
  var o=$('opts').children;o[0].textContent='Lives: '+S.lives;o[1].textContent=S.mins?'Time: '+S.mins+' min':'Time: no limit';o[2].textContent=S.players.length<2?'Start (needs 2)':'Start';
  for(var i=0;i<3;i++)o[i].className=i===sel?'on':'';$('hint').textContent='\u25C0 \u25B6  Choose     OK  Change or start     Back  Family TV'}
 else if(S.phase==='count')$('hint').textContent='';
 else if(S.phase==='play'){var n=S.players.length,cols=n<=4?2:n<=9?3:4,b=$('board');b.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';b.style.setProperty('--n',n<=6?'3.4vw':n<=9?'2.6vw':'2vw');
  b.style.setProperty('--h',(S.lives>5?(cols===4?1.35:1.9):(n<=6?3:n<=9?2.4:1.8))+'vw');b.textContent='';
  S.players.forEach(function(p){var c=el('div','p'+(p.lives?'':' out'));c.dataset.id=p.id;c.style.setProperty('--c',p.c);var h=el('div','h'),s='';for(var i=0;i<S.lives;i++)s+='<svg viewBox="0 0 24 24"'+(i<p.lives?'':' class="x"')+'>'+HEART+'</svg>';h.innerHTML=s;c.append(el('b','',p.name),h);if(n<=9)c.append(el('em','',p.got?'Caught '+p.got:p.lives?'':'Out, but still listening'));b.append(c)});
  clock();$('hint').textContent='OK  New question     Back  Leave'}
 else{var many=S.win.length>1;$('wS').textContent=many?'It\u2019s a draw':'The winner is';$('wN').textContent=names(S.win);var t=find(S.win[0]);$('wP').textContent=t?t.lives+(t.lives===1?' life':' lives')+' left':'';
  var g=Math.max.apply(null,S.players.map(function(p){return p.got}).concat(0));$('wC').textContent=g?'Sharpest ears: '+names(S.players.filter(function(p){return p.got===g}).map(function(p){return p.id}))+', '+g+(g===1?' catch':' catches'):'';
  var tb=$('table');tb.textContent='';rank().slice(0,10).forEach(function(p){var r=el('div','r'),d=el('span','dot');d.style.cssText='flex:none;background:'+p.c;r.append(d,el('span','',p.name),el('i','',p.lives+(p.lives===1?' life':' lives')+', caught '+p.got));tb.append(r)});
  $('hint').textContent='OK  Play again     Back  Leave'}}

function leave(){if(link)link.send({t:'tv',gone:1});save();if(window.parent!==window)window.parent.postMessage({type:'yesno:exit'},location.origin);else history.back()}
function back(){var n=Date.now();if(n-backAt<250)return true;if((S.phase==='play'||S.phase==='count')&&n-backAt>4000){backAt=n;toast('Press Back again to leave the game');return true}backAt=n;clearTimeout(countT);if(S.phase==='count')S.phase='lobby';leave();return true}
function down(k,c,rep){if(k==='Escape'||k==='GoBack'||k==='BrowserBack'||k==='Backspace'||c===4||c===27||c===8||c===461){if(!rep)back();return true}
 var ok=k==='Enter'||k==='OK'||k===' '||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(S.phase==='lobby'){if(x){sel=(sel+x+3)%3;draw()}else if(ok&&!rep){if(sel===0){setLives(LIVES[(LIVES.indexOf(S.lives)+1)%3]);changed()}else if(sel===1){S.mins=MINS[(MINS.indexOf(S.mins)+1)%4];changed()}else start()}return !!(x||ok)}
 if(ok&&!rep){if(S.phase==='play')nextQ();else if(S.phase==='end')again()}return ok||!!x}
window.addEventListener('keydown',function(e){if(down(e.key,e.keyCode,e.repeat))e.preventDefault()});

function qr(){var u=location.origin+'/hub/yesno/pad.html#'+S.code,q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:8,scalable:true})}
link=CubiLink.open('yn-'+S.code,hear,function(up){if(up){qr();say()}});
var lastTick=Date.now(),beat=0;
setInterval(function(){var n=Date.now(),d=(n-lastTick)/1000;lastTick=n;
 if(S.phase==='play'&&!endT){if(n-qAt>25000)nextQ();if(S.mins){var b4=Math.ceil(S.left);S.left-=Math.min(d,2);if(Math.ceil(S.left)!==b4){clock();if(S.left<=5&&S.left>0)beep(700,.1,'square',0,.1)}if(S.left<=0)finish()}}
 if(++beat%8===0){say();if(S.phase==='play')save()}},250);
if(S.phase==='play')nextQ();
draw();
window.YesNoTV={down:down,back:back};
if(window.parent!==window)window.parent.postMessage({type:'yesno:ready'},location.origin);
})();
