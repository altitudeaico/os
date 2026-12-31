/* Anchor Still Holds on Family TV: the card plays the film straight away, full screen. */
(function(g){'use strict';
var HINT='OK  Pause     \u25C0 \u25B6  Skip 10 seconds     Back  Family TV';
var view=null,video=null,note=null,hint=null,idle=null,done=false;
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('an-away');clearTimeout(idle);if(t===HINT)idle=setTimeout(function(){hint.classList.add('an-away');},5000);}
function stop(){clearTimeout(idle);done=false;if(!video)return;var v=video;video=null;v.onplaying=v.onended=v.onerror=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();}
function cleanup(){if(!view)return;stop();view.replaceChildren();view.className='';view.style.display='none';}
function play(){var v=video;done=false;note.textContent='';tell(HINT);var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error)note.textContent='Press OK to play';});}
g.fosAnchorOpen=function(){cleanup();if(!view){view=el('section');view.id='view-anchor';document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;video=el('video');note=el('div','an-note');hint=el('div','an-hint');view.append(video,note,hint);
 video.playsInline=true;video.preload='auto';
 video.onplaying=function(){view.className='an-on';note.textContent='';};
 video.onwaiting=function(){if(!done)note.textContent='One moment\u2026';};
 video.onended=function(){done=true;view.className='';note.textContent='It still holds';tell('OK  Play again     Back  Family TV');};
 video.onerror=function(){view.className='';note.textContent='The film would not play.';tell('OK  Try again     Back  Family TV');};
 video.src='/hub/anchor/film.mp4';play();if(!video.error)note.textContent='One moment\u2026';};
g.fosAnchorKey=function(k,c){if(!isOpen())return false;
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){cleanup();g.onWatchExit();return true;}
 var ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(ok){if(video.error)g.fosAnchorOpen();else if(done){video.currentTime=0;play();}else if(video.paused)play();else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Family TV');}}
 else if(x&&!done&&video.duration){video.currentTime=Math.max(0,Math.min(video.duration-.5,video.currentTime+10*x));if(!video.paused)tell(HINT);}
 return true;};
g.fosAnchorCleanup=cleanup;g.FOSAnchor={busy:function(){return isOpen()&&!done;}};
})(window);
