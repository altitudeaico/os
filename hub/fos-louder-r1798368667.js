/* Louder (Funmi's Song) on Family TV: OK on the card plays the film straight away. */
(function(g){'use strict';
var FILM='/hub/louder/louder.mp4',HINT='OK  Pause     ◀ ▶  Skip 10 seconds     Back  Family TV';
var view=null,video=null,note=null,hint=null,idle=null,done=false;
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('ld-away');clearTimeout(idle);if(t===HINT)idle=setTimeout(function(){hint.classList.add('ld-away');},5000);}
function play(){var v=video;done=false;note.textContent='';var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error)note.textContent='Press OK to play';});}
function cleanup(){if(!view)return;clearTimeout(idle);if(video){var v=video;video=null;v.onplaying=v.onended=v.onerror=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();}view.replaceChildren();view.className='';view.style.display='none';}
g.fosLouderOpen=function(){cleanup();if(!view){view=el('section');view.id='view-louder';document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;video=el('video');note=el('div','ld-note');hint=el('div','ld-hint');view.append(video,note,hint);
 video.playsInline=true;video.preload='auto';video.src=FILM;
 video.onplaying=function(){view.className='ld-on';note.textContent='';};
 video.onwaiting=function(){note.textContent='One moment…';};
 video.onended=function(){done=true;view.className='';note.textContent='We love you, Funmi';tell('OK  Play again     Back  Family TV');};
 video.onerror=function(){view.className='';note.textContent='The film would not play.';tell('OK  Try again     Back  Family TV');};
 note.textContent='One moment…';tell(HINT);play();if(!video.error)note.textContent='One moment…';};
g.fosLouderKey=function(k,c){if(!isOpen())return false;
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){cleanup();g.onWatchExit();return true;}
 var x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(k==='Enter'||k==='OK'||c===13||c===23||c===66){
  if(video.error)g.fosLouderOpen();else if(done){video.currentTime=0;tell(HINT);play();}else if(video.paused){tell(HINT);play();}else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Family TV');}
 }else if(x&&!done&&video.duration){video.currentTime=Math.max(0,Math.min(video.duration-.5,video.currentTime+10*x));if(!video.paused)tell(HINT);}
 return true;};
g.fosLouderCleanup=cleanup;g.FOSLouder={busy:function(){return isOpen()&&!done;}};
})(window);
