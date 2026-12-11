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

// Scan-to-join panel; QR image encodes https://olatoyefamily.com/hub/family-booth/ (verified by decoding).
function boothQR(){
  var panel=el('aside','xm-booth-qr');
  var img=el('img','xm-booth-qr-img');img.src='/hub/christmas/booth-qr.svg';img.alt='QR code: open the Christmas Photo Booth on your phone';
  panel.append(el('div','xm-booth-qr-kicker','MAKE A CHRISTMAS MEMORY'),el('h2','xm-booth-qr-title','Join the Photo Booth'),img,el('p','xm-booth-qr-step','Point your phone camera here, then tap the link.'),el('p','xm-booth-qr-link','olatoyefamily.com/hub/family-booth'),el('p','xm-booth-qr-note','Photos stay on your phone unless you send one to the Family TV.'));
  return panel;
}
function boothLayout(){var area=el('div','xm-booth-layout');var gallery=el('div','xm-booth-gallery');gallery.style.minWidth='0';area.append(gallery,boothQR());host.appendChild(area);return gallery;}

function list(){resetMedia();screen='list';header(title(),rows.length?'Finished photos and films · '+rows.length+' items':'No published creations yet. Open the Photo Booth or publish a reviewed file from your phone.');buttons=[];
var target=filter==='booth'?boothLayout():host;
var controls=el('div','xm-collection-controls');var play=btn('▶ Play all',function(){if(rows.length)start(0,true);},'xm-card xm-mini-button');if(rows.length){controls.appendChild(play);buttons.push(play);}var reload=btn('↻ Refresh',function(){load(filter);},'xm-card xm-mini-button');controls.appendChild(reload);buttons.push(reload);target.appendChild(controls);
if(filter==='booth'&&!rows.length){var em=el('div','xm-booth-empty'),tx=el('div');tx.append(el('b','','Be the first on the big screen'),el('span','','Scan the code, take a festive photo and tap Send to Family TV. Approved creations appear here.'));em.appendChild(tx);target.appendChild(em);}var grid=el('div','xm-collection-grid');rows.slice(page*6,page*6+6).forEach(function(r,i){var b=btn('',function(){start(page*6+i,false);},'xm-card xm-media-card');b.append(thumb(r),el('strong','',r.title),el('span','',r.video?'Film':'Photo'));grid.appendChild(b);buttons.push(b);});target.appendChild(grid);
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
