/* Love To Your House on Family TV: a landing screen, then the whole film or one of its moments.
   All four play from the one film file, so a moment is just a start and an end time. */
(function(g){'use strict';
var A='/hub/lovehouse/',PLAYING='OK  Pause     \u25C0 \u25B6  Skip 10 seconds     Back  Close',MENU='\u25C0 \u25B6  Choose     OK  Play     Back  Family TV';
var ITEMS=[{t:'Play the film',s:'Our Christmas song, 4 minutes',i:'t-film.jpg',a:0,b:0},
 {t:'The snowman\u2019s solo',s:'Four dances in the snow',i:'t-dance.jpg',a:92.45,b:101},
 {t:'The blessing',s:'A prayer for your home',i:'t-blessing.jpg',a:167.3,b:184.1},
 {t:'Open the door',s:'The big finish',i:'t-door.jpg',a:184.2,b:0}];
var view=null,row=null,video=null,note=null,hint=null,idle=null,at=0,now=null,done=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('lh-away');clearTimeout(idle);if(t===PLAYING)idle=setTimeout(function(){hint.classList.add('lh-away');},5000);}
function focus(i){at=(i+ITEMS.length)%ITEMS.length;[].forEach.call(row.children,function(x,n){x.classList.toggle('on',n===at);});}
function stop(){clearTimeout(idle);done=false;now=null;if(video){var v=video;video=null;v.onloadedmetadata=v.onplaying=v.onended=v.onerror=v.onwaiting=v.ontimeupdate=null;v.pause();v.removeAttribute('src');v.load();v.remove();}}
function menu(){stop();view.className='';note.textContent='';tell(MENU);focus(at);}
function cleanup(){if(!view)return;stop();view.replaceChildren();view.className='';view.style.display='none';}
function run(){var v=video;done=false;note.textContent='';var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error)note.textContent='Press OK to play';});}
function finish(){if(now.b){menu();return;}done=true;video.pause();view.className='lh-film';note.textContent='Merry Christmas';tell('OK  Play again     Back  Close');}
function start(i){stop();focus(i);now=ITEMS[at];view.className='lh-film';video=el('video');video.playsInline=true;video.preload='auto';view.insertBefore(video,note);
 video.onloadedmetadata=function(){if(now.a)video.currentTime=now.a;};
 video.onplaying=function(){if(done)return;view.className='lh-film lh-on';note.textContent='';};
 video.onwaiting=function(){if(!done)note.textContent='One moment\u2026';};
 video.ontimeupdate=function(){if(now.b&&!done&&video.currentTime>=now.b)finish();};
 video.onended=finish;
 video.onerror=function(){view.className='lh-film';note.textContent='The film would not play.';tell('OK  Try again     Back  Close');};
 video.src=A+'film.mp4';tell(PLAYING);run();if(!video.error)note.textContent='One moment\u2026';}
g.fosLovehouseOpen=function(opts){cleanup();if(!view){view=el('section');view.id='view-lovehouse';document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;at=0;var title=el('img','lh-title');title.src=A+'title.png';title.alt='Love To Your House';row=el('div','lh-row');
 ITEMS.forEach(function(x){var t=el('div','lh-tile'),p=el('img');p.src=A+x.i;p.alt='';t.append(p,el('b','',x.t),el('span','',x.s));row.append(t);});
 note=el('div','lh-note');hint=el('div','lh-hint');view.append(title,el('div','lh-sub','Merry Christmas from our family to yours'),row,note,hint);menu();
 if(opts&&opts.action==='play')start(0);};
g.fosLovehouseKey=function(k,c){if(!isOpen())return false;
 var back=k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(!video){if(back){cleanup();g.onWatchExit();}else if(ok)start(at);else if(x)focus(at+x);return true;}
 if(back)menu();
 else if(ok){if(video.error)start(at);else if(done){video.currentTime=now.a;tell(PLAYING);run();}else if(video.paused){tell(PLAYING);run();}else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Close');}}
 else if(x&&!done&&video.duration){var end=now.b||video.duration;video.currentTime=Math.max(now.a,Math.min(end-.5,video.currentTime+10*x));if(!video.paused)tell(PLAYING);}
 return true;};
g.fosLovehouseCleanup=cleanup;g.FOSLovehouseView={busy:function(){return isOpen()&&!!video&&!done;}};
})(window);
