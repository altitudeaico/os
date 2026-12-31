/* Leave the Lights On, the music video, on Family TV: one film, no menu. The Home card plays it straight away
   and Back returns to Home. */
(function(g){'use strict';
var PLAYING='OK  Pause     \u25C0 \u25B6  Skip 10 seconds     Back  Family TV';
var view=null,video=null,note=null,hint=null,idle=null,done=false;
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('lv-away');clearTimeout(idle);if(t===PLAYING)idle=setTimeout(function(){hint.classList.add('lv-away');},5000);}
function cleanup(){if(!view)return;clearTimeout(idle);done=false;if(video){var v=video;video=null;v.onplaying=v.onended=v.onerror=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();}view.replaceChildren();view.className='';view.style.display='none';}
function run(){var v=video;done=false;tell(PLAYING);var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error){note.textContent='Press OK to play';}});}
function load(){note.textContent='One moment\u2026';video.src='/hub/lightsvideo/film.mp4';run();}
g.fosLightsvideoOpen=function(){cleanup();if(!view){view=el('section');view.id='view-lightsvideo';document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;video=el('video');video.playsInline=true;video.preload='auto';note=el('div','lv-note');hint=el('div','lv-hint');view.append(video,note,hint);
 video.onplaying=function(){if(done)return;view.className='lv-on';note.textContent='';};
 video.onwaiting=function(){if(!done)note.textContent='One moment\u2026';};
 video.onended=function(){done=true;view.className='';note.textContent='Which day would you keep?';tell('OK  Play again     Back  Family TV');};
 video.onerror=function(){view.className='';note.textContent='The video would not play.';tell('OK  Try again     Back  Family TV');};
 load();};
g.fosLightsvideoKey=function(k,c){if(!isOpen())return false;
 var back=k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0;
 if(back){cleanup();g.onWatchExit();}
 else if(ok){if(video.error)load();else if(done){video.currentTime=0;run();}else if(video.paused)run();else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Family TV');}}
 else if(x&&!done&&video.duration){video.currentTime=Math.max(0,Math.min(video.duration-.5,video.currentTime+10*x));if(!video.paused)tell(PLAYING);}
 return true;};
g.fosLightsvideoCleanup=cleanup;g.FOSLightsvideo={busy:function(){return isOpen()&&!!video&&!done;}};
})(window);
