/* Cubiverse soundtrack: Bolaji's Suno tracks in /hub/cubiverse/music. The game says which song it wants
   (setSong) and this plays it. Each file has its opening, then a loop; the two numbers are where the
   loop starts and ends in seconds. Made by scripts/cubiverse-tv/loops.py. */
(function(){'use strict';
if(window.CUBI_MIRROR){window.CUBI_MUSIC={play:function(){}};return}
var DIR='/hub/cubiverse/music/',LOOP={
 'obby-1':[4.9149,24.4546],'obby-2':[12.1479,39.1177],'race-1':[30.3059,76.2758],'race-2':[16.0228,56.4051],
 'coins-1':[8.6301,37.1702],'coins-2':[7.2717,26.3371],'tower-1':[18.0719,48.2984],'tower-2':[8.604,27.4243],
 'color-1':[10.7257,38.9551],'color-2':[10.7286,34.9221]};
/* Two versions take turns, a new one each round. Red Light and Tag borrow until their own tracks are made. */
var SONGS={hub:['hub-1'],obby:['obby-1','obby-2'],race:['race-1','race-2'],coins:['coins-1','coins-2'],tower:['tower-1','tower-2'],color:['color-1','color-2'],
 rlgl:['color-2','color-1'],tag:['coins-2','coins-1']};
var FULL=.5,MENU=.42,AGAIN=.2,RESULT=.22,ac=null,out=null,now=null,want='',on=true,turn={},menuAt=0,menuPlays=0,kept={},halted=false,ticket=0;
function ready(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}out=ac.createGain();out.connect(ac.destination)}return ac}
function load(f){if(!kept[f])kept[f]=fetch(DIR+f+'.mp3').then(function(r){if(!r.ok)throw Error(f);return r.arrayBuffer()}).then(function(b){return new Promise(function(y,n){ac.decodeAudioData(b,y,n)})}).catch(function(e){delete kept[f];throw e});
 /* Only the menu theme and the current track stay in memory. */
 Object.keys(kept).forEach(function(k){if(k!==f&&k!=='hub-1')delete kept[k]});return kept[f]}
function to(g,v,s){var t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)}
function stop(){ticket++;if(!now)return;var n=now;now=null;if(n.key==='hub')menuAt=n.at+ac.currentTime-n.t0;to(n.g,0,.5);try{n.src.stop(ac.currentTime+.6)}catch(e){}}
function level(){return now.key==='hub'?(menuPlays?AGAIN:MENU):FULL}
function begin(){stop();if(!on||!want||!ready())return;var key=want,L=SONGS[key],f=L[(turn[key]||0)%L.length],id=ticket;
 load(f).then(function(b){if(id!==ticket)return;var s=ac.createBufferSource(),g=ac.createGain(),p=LOOP[f],at=0;s.buffer=b;s.connect(g);g.connect(out);
  if(p){s.loop=true;s.loopStart=p[0];s.loopEnd=p[1]}
  else{at=menuAt<b.duration-4?menuAt:0;s.onended=function(){if(now&&now.src===s){now=null;menuAt=0;menuPlays++;begin()}}}
  now={key:key,file:f,src:s,g:g,at:at,t0:ac.currentTime};g.gain.value=0;s.start(0,at);to(g,level(),at?.8:.05)}).catch(function(){})}
function play(k){if(!SONGS[k])k='hub';if(k===want&&k==='hub')return;want=k;turn[k]=(k in turn)?turn[k]+1:0;begin()}
function set(v){on=v;try{CUBI_STORE.setItem('cube-tv-music',v?'1':'0')}catch(e){}if(v)begin();else stop();label()}
function label(){var b=document.getElementById('tvMusic');if(b)b.textContent=on?'🎵 Music: On':'🔇 Music: Off'}
/* The music stops dead on RED and picks up where it was on GREEN. It also stops if the TV shows something else. */
function watch(){if(!ac)return;var G=(window.__cube||{}).G,r=document.getElementById('res'),done=!!r&&getComputedStyle(r).display!=='none',
  red=!!G&&G.id==='rlgl'&&G.light==='red'&&!done&&want==='rlgl',hold=red||document.hidden;
 if(hold!==halted){halted=hold;if(hold)ac.suspend();else ac.resume()}else if(!hold&&ac.state==='suspended')ac.resume();
 if(now&&now.key!=='hub'&&now.low!==done){now.low=done;to(now.g,done?RESULT:FULL,done?.4:.2)}}
try{on=CUBI_STORE.getItem('cube-tv-music')!=='0'}catch(e){}
document.addEventListener('DOMContentLoaded',function(){var b=document.createElement('button');b.id='tvMusic';b.onclick=function(){set(!on)};document.querySelector('#hub .me').appendChild(b);label();if(!want)play('hub');setInterval(watch,60)});
window.CUBI_MUSIC={play:play,songs:SONGS,loops:LOOP,state:function(){return {want:want,file:now&&now.file,on:on,halted:halted,ctx:ac&&ac.state,gain:now&&now.g.gain.value,pos:now&&now.at+ac.currentTime-now.t0,out:out,ac:ac}}};
})();
