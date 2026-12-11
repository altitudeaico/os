/* Christmas TV collection and mixed media player; only canonical approved exception records. */
(function(g){'use strict';
var M=g.FOSChristmasMedia;if(!M)return;
var host=null,rows=[],pos=0,focus=0,page=0,filter='all',screen='list',timer=null,token=0,playing=false,paused=false,media=null,buttons=[],onBack=null;
function el(t,c,txt){var n=document.createElement(t);if(c)n.className=c;if(txt)n.textContent=txt;return n;}
function resetMedia(){clearTimeout(timer);timer=null;if(media&&media.tagName==='VIDEO'){media.onended=media.onerror=null;media.pause();media.removeAttribute('src');media.load();}media=null;paused=false;playing=false;}
function setFocus(n){focus=Math.max(0,Math.min(n,buttons.length-1));buttons.forEach(function(b,i){b.classList.toggle('xm-focused',i===focus);});}
function btn(text,fn,cls){var b=el('button',cls||'xm-card',text);b.onclick=fn;return b;}
function header(title,sub){host.replaceChildren(el('div','xm-kicker','OLATOYE FAMILY · CHRISTMAS 2026'),el('h1','xm-title',title),el('p','xm-sub',sub));}
function hint(t){host.appendChild(el('div','xm-hint',t));}
function title(){return filter==='all'?'Our Christmas memories':M.names[filter];}
function thumb(r){if(r.video){var n=el('div','xm-video-thumb','▶');return n;}var n=el('img','xm-thumb');n.alt='';n.loading='lazy';n.src=r.url;return n;}

// Static QR matrix (including four-module white quiet zone), generated and decoded for the V2 booth URL.
function boothQR(){
  var panel=el('aside','xm-booth-qr');
  panel.style.cssText='box-sizing:border-box;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.3vh;padding:2vh 1.6vw;border:1px solid #d5b47b88;border-radius:1.2vw;background:#19392fee;text-align:center';
  var kicker=el('div','','MAKE A CHRISTMAS MEMORY');kicker.style.cssText='color:#efce91;font-size:.95vw;font-weight:700;letter-spacing:.12em';
  var heading=el('h2','','Join the Photo Booth');heading.style.cssText='font:normal 2.15vw Georgia,serif;margin:0;color:#fff0d8';
  var matrix='0,0,0,0,1fd9dd87f0,1054c6c410,1757d2e5d0,174f57e5d0,1755b045d0,1046f26410,1fd55557f0,3b46000,13f9593970,139ceee1c0,460b1f9f0,5be852e60,8d7a86600,12aec77a00,18f52f86c0,b975129d0,42f14f80,7b76f4550,f643e62d0,1af0311d0,a5c54d2a0,162f087b80,14eac378f0,14086b7e70,19ef511f00,123c9160,1fd6eb3540,1051ecf1c0,17525aff30,1758547a90,1741aacb70,104b834770,1fdd3e3b00,0,0,0,0'.split(',');
  var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 41 41');svg.setAttribute('role','img');svg.setAttribute('aria-label','QR code: open the Christmas Photo Booth on your phone');svg.setAttribute('shape-rendering','crispEdges');svg.style.cssText='display:block;width:min(23vw,34vh);height:auto;aspect-ratio:1;background:white;flex:none';
  var bg=document.createElementNS(ns,'rect');bg.setAttribute('width','41');bg.setAttribute('height','41');bg.setAttribute('fill','#fff');svg.appendChild(bg);
  var d='';matrix.forEach(function(row,y){var n=parseInt(row,16);for(var x=0;x<41;x++){if(Math.floor(n/Math.pow(2,40-x))%2)d+='M'+x+' '+y+'h1v1h-1z';}});var modules=document.createElementNS(ns,'path');modules.setAttribute('d',d);modules.setAttribute('fill','#000');svg.appendChild(modules);
  var instruction=el('p','','Open your phone camera and scan to start.');instruction.style.cssText='font-size:1.25vw;line-height:1.3;margin:0;color:#fff0d8';
  var link=el('p','','olatoyefamily.com/hub/family-booth/');link.style.cssText='font-size:.85vw;overflow-wrap:anywhere;margin:0;color:#d5c9a5';
  var privacy=el('p','','Save privately or send a reviewed creation to the Family TV.');privacy.style.cssText='font-size:.95vw;line-height:1.3;margin:0;color:#d5c9a5';
  panel.append(kicker,heading,svg,instruction,link,privacy);return panel;
}
function boothLayout(){var area=el('div','xm-booth-layout');area.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,29vw);gap:2vw;align-items:start';var gallery=el('div','xm-booth-gallery');gallery.style.minWidth='0';area.append(gallery,boothQR());host.appendChild(area);return gallery;}

function list(){resetMedia();screen='list';header(title(),rows.length?'Finished photos and films · '+rows.length+' items':'No published creations yet. Open the Photo Booth or publish a reviewed file from your phone.');buttons=[];
var target=filter==='booth'?boothLayout():host;
var controls=el('div','xm-collection-controls');var play=btn('▶ Play all',function(){if(rows.length)start(0,true);},'xm-card xm-mini-button');if(rows.length){controls.appendChild(play);buttons.push(play);}var reload=btn('↻ Refresh',function(){load(filter);},'xm-card xm-mini-button');controls.appendChild(reload);buttons.push(reload);target.appendChild(controls);
var grid=el('div','xm-collection-grid');rows.slice(page*6,page*6+6).forEach(function(r,i){var b=btn('',function(){start(page*6+i,false);},'xm-card xm-media-card');b.append(thumb(r),el('strong','',r.title),el('span','',r.video?'Film':'Photo'));grid.appendChild(b);buttons.push(b);});target.appendChild(grid);
var pages=el('div','xm-collection-controls');if(page>0){var prev=btn('← Previous page',function(){page--;focus=0;list();},'xm-card xm-mini-button');pages.appendChild(prev);buttons.push(prev);}if((page+1)*6<rows.length){var next=btn('Next page →',function(){page++;focus=0;list();},'xm-card xm-mini-button');pages.appendChild(next);buttons.push(next);}target.appendChild(pages);setFocus(focus);hint('← → Browse    ↑ ↓ Jump row    OK Open    Back Return');}
async function load(c){resetMedia();filter=c;screen='loading';page=0;focus=0;buttons=[];var req=++token;header(title(),'Loading the shared collection…');if(c==='booth')boothLayout();hint('Back Return');try{var data=await M.load(c);if(req!==token||!host)return;rows=data;list();}catch(e){if(req!==token||!host)return;rows=[];screen='list';header(title(),'Unable to load this collection. Check your connection and try again.');var b=btn('↻ Retry',function(){load(c);},'xm-card xm-mini-button');(c==='booth'?boothLayout():host).appendChild(b);buttons=[b];setFocus(0);hint('OK Retry    Back Return');}}
function start(i,all){if(i<0||i>=rows.length){focus=0;page=Math.max(0,Math.floor(pos/6));list();return;}resetMedia();screen='player';pos=i;playing=all;var r=rows[i];host.replaceChildren();var frame=el('div','xm-playframe');host.appendChild(frame);var caption=el('div','xm-playcaption',r.title+' · '+(i+1)+' / '+rows.length);host.appendChild(caption);var status=el('div','xm-playstatus','');host.appendChild(status);var m=el(r.video?'video':'img','xm-playmedia');media=m;m.src=r.url;frame.appendChild(m);function next(){if(screen==='player'&&media===m)start(i+1,true);}function fail(){if(media!==m)return;status.textContent='Cannot play this file. Use → to skip or Back to return.';if(playing)timer=setTimeout(next,2500);}
m.onerror=fail;if(r.video){m.playsInline=true;m.preload='auto';m.onended=function(){if(playing)next();else status.textContent='Film ended · OK replay';};var p=m.play();if(p&&p.catch)p.catch(function(){if(media!==m)return;m.muted=true;var q=m.play();if(q&&q.catch)q.catch(function(){if(media===m)status.textContent='Press OK to start video';});});}else{m.alt=r.title;if(playing)timer=setTimeout(next,5500);}
hint('← Previous    → Next    OK '+(r.video?'Play / pause / sound':'Pause / resume slideshow')+'    Back Collection');}
function keys(k,c){if(!host)return false;var back=k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,l=k==='ArrowLeft'||c===37,r=k==='ArrowRight'||c===39,u=k==='ArrowUp'||c===38,d=k==='ArrowDown'||c===40;
if(back){if(screen==='player'){page=Math.floor(pos/6);focus=0;list();}else{var cb=onBack;cleanup();if(cb)cb();}return true;}
if(screen==='player'){if(l||u)start(Math.max(0,pos-1),playing);if(r||d)start(pos+1,playing);if(ok&&media){if(media.tagName==='VIDEO'){if(media.muted){media.muted=false;}else if(media.paused||media.ended){if(media.ended)media.currentTime=0;media.play().catch(function(){});}else media.pause();}else if(playing){paused=!paused;clearTimeout(timer);timer=null;if(!paused)timer=setTimeout(function(){start(pos+1,true);},5500);var s=host.querySelector('.xm-playstatus');if(s)s.textContent=paused?'Slideshow paused':'';}}return true;}
if(screen==='list'&&buttons.length){if(l)setFocus(focus-1);if(r)setFocus(focus+1);if(u)setFocus(focus-3);if(d)setFocus(focus+3);if(ok)buttons[focus].click();}return true;}
function cleanup(){++token;resetMedia();host=null;buttons=[];rows=[];screen='list';onBack=null;}
g.FOSChristmasPlayer={open:function(el,c,back){cleanup();host=el;onBack=back;load(c);},keys:keys,cleanup:cleanup,isOpen:function(){return !!host;},busy:function(){return screen==='player'&&!!host;}};
})(window);
