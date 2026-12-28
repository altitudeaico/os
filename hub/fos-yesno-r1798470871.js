/* The Yes No Game on the TV: opens the game page full screen from Home.
   The game page owns the remote while it is open and says when to leave. */
(function(g){'use strict';
var view=null,frame=null,ready=false;
function game(){try{return ready&&frame&&frame.contentWindow&&frame.contentWindow.YesNoTV||null;}catch(e){return null;}}
function close(){if(view){view.replaceChildren();view.style.display='none';}frame=null;ready=false;}
function leave(){close();g.onWatchExit();}
g.fosYesnoOpen=function(){close();if(!view){view=document.createElement('section');view.id='view-yesno';document.body.appendChild(view);}
  view.style.cssText='position:fixed;inset:0;z-index:500;background:#B5152F;display:block;';_inDestination=true;
  frame=document.createElement('iframe');frame.title='The Yes No Game';frame.allow='autoplay';frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;';
  frame.src='/hub/yesno/index.html';view.appendChild(frame);};
/* Presses that still reach the hub (Android's Back always does) are passed to the game. */
g.fosYesnoKey=function(k,c){if(!frame)return false;var t=game();
  if(t){try{frame.contentWindow.focus();}catch(e){}t.down(k,c,false);}
  else if(k==='Escape'||k==='GoBack'||k==='BrowserBack'||c===4||c===27||c===461)leave();
  return true;};
g.addEventListener('message',function(e){if(!frame||e.origin!==g.location.origin||e.source!==frame.contentWindow||!e.data)return;
  if(e.data.type==='yesno:ready'){ready=true;try{frame.contentWindow.focus();}catch(x){}}
  else if(e.data.type==='yesno:exit')leave();});
g.fosYesnoCleanup=close;g.FOSYesNo={busy:function(){return !!frame;}};
})(window);
