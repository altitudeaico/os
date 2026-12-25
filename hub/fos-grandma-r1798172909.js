/* Grandma's Birthday on Family TV: films and a photo gallery. Files in hub/grandma/vault are scrambled.
   When vault.json carries the key (owner's choice, 25 Dec 2026) it opens with no code, so anyone on the
   site can see it. Without the key there, each TV asks once for the family code. */
(function(g){'use strict';
var BASE='/hub/grandma/',VAULT=BASE+'vault/',SAVED='fos-grandma-key',COLS=5;
var view=null,stage=null,screen='',info=null,key=null,box=null,items=[],focus=0,digits='',run=0,timer=null,idle=null,urls={},film=null,abort=null,at=0,playing=false;
var S=g.crypto&&g.crypto.subtle;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function img(src,c){var i=el('img',c);i.alt='';i.src=src;return i;}
function read(){try{return JSON.parse(g.localStorage.getItem(SAVED)||'null');}catch(e){return null;}}
function save(v){try{if(v)g.localStorage.setItem(SAVED,JSON.stringify(v));else g.localStorage.removeItem(SAVED);}catch(e){}}
function b64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0);});}
function to64(b){var s='';new Uint8Array(b).forEach(function(x){s+=String.fromCharCode(x);});return btoa(s);}

/* ── Locks ── */
function rawKey(code){return S.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']).then(function(k){return S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64(info.salt),iterations:info.rounds},k,256);});}
function useKey(raw){return S.importKey('raw',raw,'AES-GCM',false,['decrypt']);}
function open(k,bytes){return S.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},k,bytes.subarray(12));}
function get(name,progress,signal){return fetch(VAULT+name,{signal:signal}).then(function(r){if(!r.ok)throw new Error('missing');
 var total=+r.headers.get('content-length')||0;if(!progress||!r.body||!r.body.getReader||!total)return r.arrayBuffer().then(function(b){return new Uint8Array(b);});
 var out=new Uint8Array(total),n=0,rd=r.body.getReader();return (function next(){return rd.read().then(function(x){if(x.done)return out.subarray(0,n);
  if(n+x.value.length>out.length){var more=new Uint8Array((n+x.value.length)*2);more.set(out);out=more;}out.set(x.value,n);n+=x.value.length;progress(Math.min(99,Math.round(n/total*100)));return next();});})();});}
function unlock(k){return get(info.index).then(function(b){return open(k,b);}).then(function(p){box=JSON.parse(new TextDecoder().decode(p));key=k;});}
function photo(i){var p=box.photos[i];if(!p)return Promise.reject();if(!urls[i])urls[i]=get(p.id).then(function(b){return open(key,b);}).then(function(d){return URL.createObjectURL(new Blob([d],{type:'image/jpeg'}));}).catch(function(e){delete urls[i];throw e;});return urls[i];}
function forget(keep){Object.keys(urls).forEach(function(i){if(keep&&Math.abs(i-at)<=2)return;var u=urls[i];delete urls[i];u.then(URL.revokeObjectURL,function(){});});}

/* ── Screens ── */
function fresh(name){run++;clearTimeout(timer);clearTimeout(idle);if(abort){abort.abort();abort=null;}if(film){film.v.pause();film.v.removeAttribute('src');film.v.load();URL.revokeObjectURL(film.url);film=null;}
 screen=name;items=[];stage.className='gm-stage gm-'+name;stage.replaceChildren();return run;}
function hint(t){stage.appendChild(el('div','gm-hint',t));}
function choose(i){focus=Math.max(0,Math.min(i,items.length-1));items.forEach(function(b,n){b.classList.toggle('gm-on',n===focus);});var b=items[focus];
 if(screen==='gallery'&&b){var wall=stage.querySelector('.gm-wall'),y=b.offsetTop+b.parentNode.offsetTop+b.offsetHeight/2-430;wall.style.transform='translateY('+-Math.max(0,Math.min(y,wall.scrollHeight-840))+'px)';stage.querySelector('.gm-count').textContent=(focus+1)+' of '+items.length;}}
function button(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=fn;b.onmouseenter=function(){if(screen!=='gallery')choose(items.indexOf(b));};items.push(b);return b;}
function message(t,line){fresh('message');stage.append(img(BASE+'home.jpg','gm-bg'),el('h1','gm-big',t));if(line)stage.appendChild(el('p','gm-line',line));hint('Back  Family TV');}

function lock(note){fresh('lock');digits='';stage.appendChild(img(BASE+'home.jpg','gm-bg'));
 var c=el('div','gm-panel');c.append(el('h1','','Family code'),el('p','','These are private family photos and films. Enter the 16 numbers once and this TV will remember them.'));
 var row=el('div','gm-code');for(var i=0;i<16;i++)row.appendChild(el('i',i%4===0&&i?'gm-gap':''));c.append(row,el('div','gm-note',note||''));
 var pad=el('div','gm-pad');'123456789'.split('').concat(['Clear','0','Delete']).forEach(function(k){pad.appendChild(button('gm-key',k,function(){press(k);}));});c.appendChild(pad);stage.appendChild(c);choose(4);
 hint('▲ ▼ ◀ ▶  Move     OK  Press     Back  Family TV');}
function press(k){if(screen!=='lock'||digits.length>=16)return;digits=k==='Clear'?'':k==='Delete'?digits.slice(0,-1):digits+k;
 stage.querySelectorAll('.gm-code i').forEach(function(d,i){d.textContent=digits[i]||'';});var note=stage.querySelector('.gm-note');note.textContent='';
 if(digits.length<16)return;note.textContent='Opening…';var mine=run,raw;
 rawKey(digits).then(function(r){raw=r;return useKey(r);}).then(unlock).then(function(){save({salt:info.salt,key:to64(raw)});if(mine===run)home();},
  function(e){if(mine===run)lock(e&&(e.message==='missing'||e.name==='TypeError')?'The TV could not reach the photos. Check the internet and try again.':'That code did not work. Please try again.');});}

function home(i){fresh('home');stage.appendChild(img(BASE+'home.jpg','gm-bg'));
 var c=el('div','gm-copy');c.append(el('div','gm-kicker','The crown of the family'),el('h1','','Happy Birthday,\nGrandma'));
 var m=el('div','gm-menu');box.films.forEach(function(f,n){m.appendChild(button('gm-btn','▶  '+f.title,function(){watch(n);}));});
 m.append(button('gm-btn','Photo gallery',function(){gallery(0);}),button('gm-btn','Play all the photos',function(){show(0,true);}));
 c.appendChild(m);stage.appendChild(c);
 var side=el('div','gm-side');box.films.forEach(function(f){side.appendChild(img(f.poster));});stage.appendChild(side);choose(i||0);hint('▲ ▼  Choose     OK  Open     Back  Family TV');}

function gallery(i){fresh('gallery');var wall=el('div','gm-wall'),grid=null,last='';
 box.photos.forEach(function(p,n){if(p.group!==last){last=p.group;wall.appendChild(el('h2','',last));grid=el('div','gm-grid');wall.appendChild(grid);}
  var b=button('gm-tile',null,function(){show(n,false);});b.setAttribute('data-group',p.group);b.setAttribute('aria-label',p.group+', photo '+(n+1));b.appendChild(img(p.thumb,p.h>p.w?'gm-tall':''));grid.appendChild(b);});
 var top=el('div','gm-top');top.append(el('span','','Grandma’s photo gallery'),el('span','gm-count'));stage.append(wall,top);hint('▲ ▼ ◀ ▶  Move     OK  Open     Back  Grandma’s Birthday');choose(i||0);}
// Rows are per group, so moving up and down follows what is on screen.
function step(dir){var b=items[focus],x=b.offsetLeft,y=b.offsetTop+b.parentNode.offsetTop,best=-1,score=1e9;items.forEach(function(o,n){var dy=(o.offsetTop+o.parentNode.offsetTop-y)*dir;if(dy<=4)return;var s=dy*10+Math.abs(o.offsetLeft-x);if(s<score){score=s;best=n;}});if(best>=0)choose(best);}

function show(i,auto){if(screen!=='photo'){fresh('photo');stage.append(el('div','gm-blur'),el('div','gm-hold'),el('div','gm-foot'));}
 at=(i+box.photos.length)%box.photos.length;playing=auto;clearTimeout(timer);var mine=run,want=at,p=box.photos[at],hold=stage.querySelector('.gm-hold');
 stage.querySelector('.gm-blur').style.backgroundImage='url("'+p.thumb+'")';foot();
 photo(at).then(function(u){if(mine!==run||want!==at)return;var n=img(u);n.onload=function(){if(mine!==run||want!==at)return;n.classList.add('gm-in');while(hold.firstChild!==n)hold.firstChild.remove();if(playing)timer=setTimeout(function(){show(at+1,true);},6000);};hold.appendChild(n);
  forget(true);photo((at+1)%box.photos.length).catch(function(){});},function(){if(mine!==run||want!==at)return;if(playing)timer=setTimeout(function(){show(at+1,true);},3000);else hold.replaceChildren(el('p','gm-line','This photo would not open. Try the next one.'));});}
function foot(){var f=stage.querySelector('.gm-foot');f.classList.remove('gm-away');f.replaceChildren(el('span','',box.photos[at].group),el('span','','◀ ▶  Next     OK  '+(playing?'Pause':'Play all')+'     Back  Gallery'),el('span','',(at+1)+' of '+box.photos.length));clearTimeout(idle);idle=setTimeout(function(){f.classList.add('gm-away');},4000);}

function watch(n){var f=box.films[n],mine=fresh('film');var back=el('div','gm-blur');back.style.backgroundImage='url("'+f.poster+'")';
 var wait=el('div','gm-wait','Getting the film ready…'),hold=el('div','gm-reel');hold.appendChild(img(f.poster));stage.append(back,hold,wait);at=n;hint('Back  Grandma’s Birthday');
 abort=g.AbortController?new AbortController():null;
 get(f.id,function(p){if(mine===run)wait.textContent='Getting the film ready… '+p+'%';},abort&&abort.signal).then(function(b){return open(key,b);}).then(function(d){if(mine!==run)return;abort=null;
  var v=el('video'),url=URL.createObjectURL(new Blob([d],{type:'video/mp4'}));v.playsInline=true;v.src=url;film={v:v,url:url};hold.appendChild(v);
  v.onplaying=function(){wait.textContent='';};v.onended=function(){if(mine===run)home(n);};v.onerror=function(){if(mine===run)wait.textContent='Sorry, this TV could not play the film.';};
  var h=stage.querySelector('.gm-hint');h.textContent='OK  Pause     ◀ ▶  Skip 10 seconds     Back  Grandma’s Birthday';idle=setTimeout(function(){h.classList.add('gm-away');},5000);
  start(v,wait);},function(e){if(mine===run)wait.textContent='The film would not load. Press Back and try again.';});}
function start(v,wait){var p=v.play();if(p&&p.catch)p.catch(function(){wait.textContent='Press OK to play';});}

/* ── Remote ── */
function isOpen(){return !!view&&view.style.display!=='none';}
function fit(){if(!view)return;var w=view.clientWidth||g.innerWidth,h=view.clientHeight||g.innerHeight,k=Math.min(w/1920,h/1080);stage.style.transform='translate('+(w-1920*k)/2+'px,'+(h-1080*k)/2+'px) scale('+k+')';}
function cleanup(){if(!view)return;fresh('');forget();view.style.display='none';box=null;key=null;digits='';}
function keys(k,c){if(!isOpen())return false;
 if(screen==='lock'&&k==='Backspace'&&digits){press('Delete');return true;}
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){
  if(screen==='photo'){var i=at;forget();gallery(i);}else if(screen==='gallery')home(box.films.length);else if(screen==='film')home(at);else{cleanup();g.onWatchExit();}return true;}
 var x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0,y=k==='ArrowDown'||c===40?1:k==='ArrowUp'||c===38?-1:0,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66;
 if(screen==='lock'){if(/^[0-9]$/.test(k||''))press(k);else if(ok)items[focus].click();else if(x&&Math.floor((focus+x)/3)===Math.floor(focus/3)&&focus+x>=0)choose(focus+x);else if(y&&focus+3*y>=0&&focus+3*y<12)choose(focus+3*y);}
 else if(screen==='home'){if(y||x)choose(focus+(y||x));else if(ok)items[focus].click();}
 else if(screen==='gallery'){if(x)choose(focus+x);else if(y)step(y);else if(ok)items[focus].click();}
 else if(screen==='photo'){if(x)show(at+x,playing);else if(ok){if(playing){playing=false;clearTimeout(timer);foot();}else show(at+1,true);}}
 else if(screen==='film'&&film){var v=film.v,w=stage.querySelector('.gm-wait');if(ok){if(v.paused){w.textContent='';start(v,w);}else{v.pause();w.textContent='Paused';}}else if(x)v.currentTime=Math.max(0,Math.min((v.duration||0)-.5,v.currentTime+10*x));}
 return true;}
g.addEventListener('resize',fit);
g.fosGrandmaOpen=function(){if(!view){view=el('section');view.id='view-grandma';stage=el('div','gm-stage');view.appendChild(stage);document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;fit();message('One moment…');var mine=run;
 if(!S){message('This TV cannot open private photos.','It needs a newer version of Family TV.');return Promise.resolve();}
 return fetch(VAULT+'vault.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('missing');return r.json();}).then(function(j){info=j;var s=info.key?{salt:info.salt,key:info.key}:read();
  if(!s||s.salt!==info.salt){if(mine===run)lock();return;}
  return useKey(b64(s.key)).then(unlock).then(function(){if(mine===run)home();},function(e){if(mine!==run)return;if(e&&e.name==='OperationError'){save(null);lock();}else throw e;});
 }).catch(function(){if(mine===run)message('The photos would not load.','Check the internet, then come back and try again.');});};
g.fosGrandmaKey=keys;g.fosGrandmaCleanup=cleanup;
g.FOSGrandma={busy:function(){return isOpen()&&screen!=='message';}};
})(window);
