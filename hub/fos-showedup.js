/* You Showed Up on Family TV. film.bin is scrambled because the site is public and the film shows other
   families' children. Each TV asks once for the 12 number code and keeps the key; nothing is sent anywhere. */
(function(g){'use strict';
var BASE='/hub/showedup/',SAVED='fos-showedup-key',HINT='OK  Pause     ◀ ▶  Skip 10 seconds     Back  Family TV',KEYS=['1','2','3','4','5','6','7','8','9','Clear','0','Delete'];
var view=null,video=null,note=null,hint=null,idle=null,done=false,run=0,abort=null,url='',info=null,pad=null,sel=4,digits='',retry=null;
var S=g.crypto&&g.crypto.subtle;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function b64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0);});}
function to64(b){var s='';new Uint8Array(b).forEach(function(x){s+=String.fromCharCode(x);});return btoa(s);}
function saved(v){try{if(v===undefined)return g.localStorage.getItem(SAVED);if(v)g.localStorage.setItem(SAVED,v);else g.localStorage.removeItem(SAVED);}catch(e){}return null;}
function isOpen(){return !!view&&view.style.display!=='none';}
function tell(t){hint.textContent=t;hint.classList.remove('su-away');clearTimeout(idle);if(t===HINT)idle=setTimeout(function(){hint.classList.add('su-away');},5000);}
function stopVideo(){if(!video)return;var v=video;video=null;v.onplaying=v.onended=v.onerror=v.onwaiting=null;v.pause();v.removeAttribute('src');v.load();}
function clear(){run++;clearTimeout(idle);if(abort){abort.abort();abort=null;}stopVideo();if(url){URL.revokeObjectURL(url);url='';}pad=null;retry=null;done=false;view.replaceChildren();view.className='';note=el('div','su-note');hint=el('div','su-hint');view.append(note,hint);return run;}
function cleanup(){if(!view)return;clear();view.replaceChildren();view.style.display='none';}

/* ── Code ── */
function derive(code){return S.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']).then(function(k){return S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64(info.salt),iterations:info.rounds},k,256);});}
function unscramble(k,b){return S.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12));}
function keyFrom(raw){return S.importKey('raw',raw,'AES-GCM',false,['decrypt']).then(function(k){return unscramble(k,b64(info.check)).then(function(){return k;});});}
function askCode(say){clear();digits='';sel=4;var box=el('div','su-lock'),row=el('div','su-code');for(var i=0;i<12;i++)row.appendChild(el('i',i&&i%4===0?'su-gap':''));
 pad={row:row,say:el('div','su-say',say||''),keys:[]};var grid=el('div','su-pad');
 KEYS.forEach(function(k,i){var b=el('button','',k);b.type='button';b.onclick=function(){sel=i;mark();press(k);};pad.keys.push(b);grid.appendChild(b);});
 box.append(el('h1','','Enter the code'),el('p','','12 numbers, once. This TV will remember them.'),row,pad.say,grid);view.insertBefore(box,hint);mark();tell('▲ ▼ ◀ ▶  Move     OK  Press     Back  Family TV');}
function mark(){pad.keys.forEach(function(b,i){b.classList.toggle('su-sel',i===sel);});}
function press(k){if(!pad||digits.length>=12)return;digits=k==='Clear'?'':k==='Delete'?digits.slice(0,-1):digits+k;
 pad.row.querySelectorAll('i').forEach(function(d,i){d.textContent=digits[i]||'';});pad.say.textContent='';if(digits.length<12)return;
 var mine=run,raw=null;pad.say.textContent='Checking…';derive(digits).then(function(r){raw=r;return keyFrom(r);}).then(function(k2){if(mine!==run)return;saved(to64(raw));film(k2);},function(){if(mine===run)askCode('That code did not work. Please try again.');});}

/* ── Film ── */
function fetchFilm(sig,progress){return fetch(BASE+info.film,{signal:sig}).then(function(r){if(!r.ok)throw new Error('missing');var total=info.size,out=new Uint8Array(total),n=0;
 if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(b){return new Uint8Array(b);});
 var rd=r.body.getReader();return (function next(){return rd.read().then(function(x){if(x.done)return out.subarray(0,n);out.set(x.value,n);n+=x.value.length;progress(Math.min(99,Math.round(n/total*100)));return next();});})();});}
function fail(t,again){view.className='';note.textContent=t;retry=again;tell('OK  Try again     Back  Family TV');}
function film(key){var mine=clear();abort=g.AbortController?new AbortController():null;note.textContent='Getting the film ready…';tell('Back  Family TV');
 fetchFilm(abort&&abort.signal,function(p){if(mine===run)note.textContent='Getting the film ready… '+p+'%';}).then(function(b){return mine===run?unscramble(key,b):null;}).then(function(d){if(mine!==run||!d)return;
  url=URL.createObjectURL(new Blob([d],{type:'video/mp4'}));video=el('video');video.playsInline=true;video.preload='auto';view.insertBefore(video,note);
  video.onplaying=function(){view.className='su-on';note.textContent='';};
  video.onended=function(){done=true;view.className='';note.textContent='Thank you';tell('OK  Play again     Back  Family TV');};
  video.onerror=function(){stopVideo();fail('The film would not play.',function(){film(key);});};
  video.src=url;tell(HINT);play();
 }).catch(function(){if(mine===run)fail('The film did not load.',function(){film(key);});});}
function play(){var v=video;done=false;note.textContent='';var p=v.play();if(p&&p.catch)p.catch(function(){if(v===video&&v.paused&&!v.error)note.textContent='Press OK to play';});}

g.fosShowedupOpen=function(){if(!view){view=el('section');view.id='view-showedup';document.body.appendChild(view);}var mine=clear();view.style.display='block';_inDestination=true;
 if(!S){fail('This TV cannot open the film.',g.fosShowedupOpen);return;}
 note.textContent='One moment…';tell('Back  Family TV');
 fetch(BASE+'lock.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('missing');return r.json();}).then(function(j){if(mine!==run)return;info=j;var k=saved();
  if(!k){askCode();return;}
  return keyFrom(b64(k)).then(function(key){if(mine===run)film(key);},function(){if(mine===run){saved('');askCode();}});
 }).catch(function(){if(mine===run)fail('The film did not load.',g.fosShowedupOpen);});};
g.fosShowedupKey=function(k,c){if(!isOpen())return false;
 if(pad&&k==='Backspace'){press('Delete');return true;}
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){cleanup();g.onWatchExit();return true;}
 var ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0,y=k==='ArrowDown'||c===40?1:k==='ArrowUp'||c===38?-1:0;
 if(pad){if(/^[0-9]$/.test(k||''))press(k);else if(ok)press(KEYS[sel]);else if(x&&sel%3+x>=0&&sel%3+x<3){sel+=x;mark();}else if(y&&sel+3*y>=0&&sel+3*y<12){sel+=3*y;mark();}return true;}
 if(retry){if(ok)retry();return true;}
 if(!video)return true;
 if(ok){if(done){video.currentTime=0;tell(HINT);play();}else if(video.paused){tell(HINT);play();}else{video.pause();note.textContent='Paused';tell('OK  Play     Back  Family TV');}}
 else if(x&&!done&&video.duration){video.currentTime=Math.max(0,Math.min(video.duration-.5,video.currentTime+10*x));if(!video.paused)tell(HINT);}
 return true;};
g.fosShowedupCleanup=cleanup;g.FOSShowedUp={busy:function(){return isOpen()&&!done;}};
})(window);
