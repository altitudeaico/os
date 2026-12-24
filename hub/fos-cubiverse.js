/* Cubiverse on the TV: opens Elsie and Emma's game full screen inside whichever World asked for it.
   The game page owns the remote while it is open. Its own Back button returns here from its menu. */
(function(g){'use strict';
var box=null,frame=null,onExit=null,ready=false;
function game(){try{return ready&&frame&&frame.contentWindow&&frame.contentWindow.CubiTV||null;}catch(e){return null;}}
function open(host,player,exit){close();onExit=exit||null;ready=false;
  box=document.createElement('div');box.id='fos-cubiverse';box.style.cssText='position:fixed;inset:0;z-index:30;background:#e9e2ff;display:flex;align-items:center;justify-content:center;color:#3d2c78;font-size:2vw;font-weight:800;';
  box.textContent='Loading Cubiverse\u2026';
  frame=document.createElement('iframe');frame.title='Cubiverse';frame.allow='autoplay';
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;';
  frame.src='/hub/cubiverse/index.html?player='+encodeURIComponent(player||'');
  box.appendChild(frame);host.appendChild(box);}
function close(){if(box&&box.parentNode)box.parentNode.removeChild(box);box=frame=onExit=null;ready=false;}
function leave(){var cb=onExit;close();if(cb)cb();}
function isBack(k,c){return k==='Escape'||k==='GoBack'||k==='BrowserBack'||c===4||c===27||c===461;}
/* Presses that still reach the hub (Android's Back always does) are passed to the game. */
function keys(k,c){if(!box)return false;var t=game();
  if(isBack(k,c)){if(t)t.back();else leave();return true;}
  if(t){try{frame.contentWindow.focus();}catch(e){}t.down(k,c,false);}return true;}
g.addEventListener('keyup',function(e){var t=game();if(t)t.up(e.key,e.keyCode);});
g.addEventListener('message',function(e){if(!frame||e.origin!==g.location.origin||e.source!==frame.contentWindow||!e.data)return;
  if(e.data.type==='cubiverse:ready'){ready=true;try{frame.contentWindow.focus();}catch(x){}}
  else if(e.data.type==='cubiverse:exit')leave();});
g.FOSCubiverse={open:open,close:close,keys:keys,isOpen:function(){return !!box;},busy:function(){return !!box;}};
/* From Home: the card or the feature slide. Leaving goes back to whichever one opened it. */
g.fosCubiverseOpen=function(){var v=document.getElementById('view-cubiverse');if(!v){v=document.createElement('section');v.id='view-cubiverse';document.body.appendChild(v);}
  v.style.cssText='position:fixed;inset:0;z-index:500;background:#e9e2ff;display:block;';_inDestination=true;
  open(v,'family',function(){v.style.display='none';g.onWatchExit();});};
g.fosCubiverseKey=keys;
})(window);
