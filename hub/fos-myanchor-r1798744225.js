/* Jesus, My Anchor on Family TV: opening it plays the music video. Back shows a landing screen with moments to pick.
   All four play from the one film file, so a moment is just a start and an end time. */
(function(g){'use strict';
var A='/hub/myanchor/',PLAYING='OK  Pause     \u25C0 \u25B6  Skip 10 seconds     Back  Close',MENU='\u25C0 \u25B6  Choose     OK  Play     Back  Family TV';
var ITEMS=[{t:'Play the video',s:'The whole song, 4 minutes',i:'t-film.jpg',a:0,b:0},
 {t:'The first chorus',s:'The storm hits. HOPE stands',i:'t-chorus.jpg',a:50.1,b:75.2},
 {t:'The empty tomb',s:'Sunday came',i:'t-tomb.jpg',a:82.1,b:98.4},
 {t:'Is Jesus Lord?',s:'Yes He is!',i:'t-lord.jpg',a:212.8,b:0}];
var view=null,row=null,video=null,note=null,hint=null,idle=null,at=0,now=null,done=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('ma-away');clearTimeout(idle);if(t===PLAYING)idle=setTimeout(function(){hint.classList.add('ma-away');},5000);}
function focus(i){at=(i+ITEMS.length)%ITEMS.length;[].forEach.call(row.children,function(x,n){x.classList.toggle('on',n===at);});}
function stop(){clearTimeout(idle);done=false;now=null;if(video){var v=video;video=null;v.onloadedmetadata=v.onplaying=v.onended=v.onerror=v.onwaiting=v.ontimeupdate=null;v.pause();v.removeAttribute('src');v.load();v.remove();}}
function menu(){stop();view.className='';note.textContent='';tell(MENU);focus(at);}
function cleanup(){if(!view)return;stop();view.replaceChildren();view.className='';view.style.display='none';}
function run(){var v=video;done=false;note.textContent='';var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error)note.textContent='Press OK to play';});}
function finish(){if(now.b){menu();return;}done=true;video.pause();view.className='ma-film';note.textContent='I\u2019m not moving';tell('OK  Play again     Back  Close');}
function start(i){stop();focus(i);now=ITEMS[at];view.className='ma-film';video=el('video');video.playsInline=true;video.preload='auto';view.insertBefore(video,note);
 video.onloadedmetadata=function(){if(now.a)video.currentTime=now.a;};
 video.onplaying=function(){if(done)return;view.className='ma-film ma-on';note.textContent='';};
 video.onwaiting=function(){if(!done)note.textContent='One moment\u2026';};
 video.ontimeupdate=function(){if(now.b&&!done&&video.currentTime>=now.b)finish();};
 video.onended=finish;
 video.onerror=function(){view.className='ma-film';note.textContent='The video would not play.';tell('OK  Try again     Back  Close');};
 video.src=A+'film.mp4';tell(PLAYING);run();if(!video.error)note.textContent='One moment\u2026';}
g.fosMyanchorOpen=function(opts){cleanup();if(!view){view=el('section');view.id='view-myanchor';document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;at=0;row=el('div','ma-row');
 ITEMS.forEach(function(x){var t=el('div','ma-tile'),p=el('img');p.src=A+x.i;p.alt='';t.append(p,el('b','',x.t),el('span','',x.s));row.append(t);});
 note=el('div','ma-note');hint=el('div','ma-hint');view.append(el('div','ma-sub','Jesus, My Anchor'),row,note,hint);menu();
 start(0);};
g.fosMyanchorKey=function(k,c){if(!isOpen())return false;
 var back=k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(!video){if(back){cleanup();g.onWatchExit();}else if(ok)start(at);else if(x)focus(at+x);return true;}
 if(back)menu();
 else if(ok){if(video.error)start(at);else if(done){video.currentTime=now.a;tell(PLAYING);run();}else if(video.paused){tell(PLAYING);run();}else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Close');}}
 else if(x&&!done&&video.duration){var end=now.b||video.duration;video.currentTime=Math.max(now.a,Math.min(end-.5,video.currentTime+10*x));if(!video.paused)tell(PLAYING);}
 return true;};
g.fosMyanchorCleanup=cleanup;g.FOSMyanchorView={busy:function(){return isOpen()&&!!video&&!done;}};
})(window);
