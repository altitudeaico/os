/* New Year 2027 on Family TV: the opening with our characters, everyone's vision board, and the 2026 film.
   Pictures are added from a phone (hub/newyear/) and are scrambled before they leave it; see newyear/boards.js. */
(function(g){'use strict';
var V=g.FOSBoards,PAGE='https://olatoyefamily.com/hub/newyear/',view=null,run=0,key=null,raw='',mode='',items=[],focus=[0,0],timers=[],poll=null,video=null,vurl='',chars={},cache={},order=[],show=null,rung=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function who(id){return V.who.filter(function(w){return w.id===id;})[0];}
function later(f,ms){var m=run;timers.push(setTimeout(function(){if(m===run)f();},ms));}
function isOpen(){return !!view&&view.style.display!=='none';}
function stopVideo(){if(!video)return;var v=video;video=null;v.onended=v.onerror=v.onplaying=null;v.pause();v.removeAttribute('src');v.load();if(vurl){URL.revokeObjectURL(vurl);vurl='';}}
function clear(m){run++;timers.forEach(clearTimeout);timers=[];show=null;stopVideo();mode=m;view.replaceChildren();return run;}
function cleanup(){if(!view)return;clear('');clearInterval(poll);poll=null;view.style.display='none';Object.keys(cache).forEach(forget);order=[];}
function forget(n){var c=cache[n];delete cache[n];if(c)c.then(function(x){if(x.url)URL.revokeObjectURL(x.url);},function(){});}
function leave(){cleanup();g.onWatchExit();}
function hint(t){var h=view.querySelector('.ny-hint')||view.appendChild(el('div','ny-hint'));h.textContent=t;}
function message(t){clear('note');view.appendChild(el('div','ny-note',t));hint('OK  Try again     Back  Family TV');}
function load(it){if(!cache[it.name]){cache[it.name]=V.get(key,it);cache[it.name].catch(function(){delete cache[it.name];});order.push(it.name);while(order.length>14){forget(order.shift());}}return cache[it.name];}
function person(id){var i=el('img','ny-char ny-'+id);i.alt='';if(!chars[id])chars[id]=V.pack(key,id,'image/webp').catch(function(){delete chars[id];});chars[id].then(function(u){if(u)i.src=u;});return i;}
function of(id){return id?items.filter(function(i){return i.who===id;}):items;}
function count(id){var n=of(id).length;return n?n+(n===1?' thing on it':' things on it'):'Ready to fill';}

/* ── New pictures arrive by themselves ── */
function refresh(){return V.list().then(function(a){var had=items.map(function(i){return i.name;}),fresh=a.filter(function(i){return had.indexOf(i.name)<0;});items=a;return fresh;});}
function watch(){clearInterval(poll);var n=0;poll=setInterval(function(){if(!isOpen()||!key||mode==='opening')return;if(mode!=='add'&&mode!=='board'&&++n%3)return;
 refresh().then(function(f){if(!isOpen())return;if(mode==='hub')counts();if(f.length&&(mode==='add'||mode==='hub'||mode==='board'))arrived(f[f.length-1]);if(mode==='board'&&show&&!show.at&&!show.list.length&&of(show.id).length)board(show.id);else if(mode==='board'&&show)show.list=of(show.id);}).catch(function(){});},5000);}
function arrived(it){var m=run;load(it).then(function(x){if(m!==run)return;var old=view.querySelector('.ny-new');if(old)old.remove();var t=el('div','ny-new'),w=who(it.who);t.style.setProperty('--c',w.c);if(x.url){var i=el('img');i.src=x.url;t.appendChild(i);}else t.appendChild(el('b','',x.words));t.appendChild(el('span','','New on '+(w.id==='family'?'our':w.name+'’s')+' board'));view.appendChild(t);later(function(){t.remove();},7000);},function(){});}

/* ── Opening ── */
function opening(){var m=clear('opening'),n=el('div','ny-note ny-wait','2027');view.appendChild(n);hint('OK  Skip');
 V.pack(key,'opener','video/mp4').then(function(u){if(m!==run){URL.revokeObjectURL(u);return;}vurl=u;video=el('video');video.playsInline=true;video.preload='auto';view.insertBefore(video,n);
  video.onplaying=function(){n.remove();view.classList.add('ny-on');later(function(){var h=view.querySelector('.ny-hint');if(h)h.remove();},2500);};
  video.onended=video.onerror=function(){hub();};video.src=u;var p=video.play();if(p&&p.catch)p.catch(function(){if(m===run)hub();});
 },function(){if(m===run)hub();});}

/* ── Main screen ── */
var ACTS=[['film','Look What We Made','Our 2026 film'],['add','Add from your phone','Scan to send a picture'],['all','Show every board','One after another'],['again','Play the opening','With our song']];
function clock(){var n=new Date(),ny=new Date(2027,0,1),s=Math.round((ny-n)/1000);if(s<=0)return ['Happy New Year','2027 is here'];if(s>86400)return ['Our 2027','Dream it, stick it, live it'];var p=function(x){return (x<10?'0':'')+x;};return [p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(s%60),'until 2027'];}
function hub(){clear('hub');view.classList.remove('ny-on');rung=new Date()>=new Date(2027,0,1);
 var head=el('div','ny-head'),t=el('div','ny-title');'2027'.split('').forEach(function(c){t.appendChild(el('i','',c));});head.append(t,el('h1','','Our vision boards'));var ck=el('div','ny-clock'),a=el('b'),b=el('span');ck.append(a,b);head.appendChild(ck);
 var row=el('div','ny-row');V.who.forEach(function(w,i){var c=el('button','ny-tile ny-t-'+w.id);c.type='button';c.style.setProperty('--c',w.c);c.style.setProperty('--k',w.ink);var stage=el('div','ny-stage');if(w.id==='family')['daddy','mummy','elsie','emma'].forEach(function(p){stage.appendChild(person(p));});else stage.appendChild(person(w.id));c.append(stage,el('strong','',w.name),el('small','',count(w.id)));c.onclick=function(){focus=[0,i];act();};row.appendChild(c);});
 var acts=el('div','ny-acts');ACTS.forEach(function(x,i){var c=el('button','ny-act');c.type='button';c.append(el('strong','',x[1]),el('small','',x[2]));c.onclick=function(){focus=[1,i];act();};acts.appendChild(c);});
 view.append(head,row,acts);mark();
 (function tick(){var c=clock();a.textContent=c[0];b.textContent=c[1];ck.classList.toggle('ny-big',c[1]==='until 2027');if(!rung&&new Date()>=new Date(2027,0,1)){rung=true;opening();return;}later(tick,1000-Date.now()%1000);})();
 refresh().then(counts,function(){});}
function counts(){if(mode==='hub')view.querySelectorAll('.ny-tile small').forEach(function(s,i){s.textContent=count(V.who[i].id);});}
function mark(){view.querySelectorAll('.ny-tile').forEach(function(e,i){e.classList.toggle('ny-sel',focus[0]===0&&focus[1]===i);});view.querySelectorAll('.ny-act').forEach(function(e,i){e.classList.toggle('ny-sel',focus[0]===1&&focus[1]===i);});}
function act(){if(focus[0]===0){board(V.who[focus[1]].id);return;}var a=ACTS[focus[1]][0];if(a==='add')add();else if(a==='again')opening();else if(a==='all')board('');else{g._returnWorld={dest:'newyear',focus:'film'};cleanup();g.openDestinationNow('roundup2026','Look What We Made',{});}}

/* ── Add from a phone ── */
function qr(){var u=PAGE+'#k='+encodeURIComponent(raw),q=g.qrcode(0,'M');q.addData(u);q.make();var n=q.getModuleCount(),c=el('canvas','ny-qr'),z=10,x;c.width=c.height=(n+8)*z;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#1C1411';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+4)*z,(r+4)*z,z,z);return c;}
function add(){clear('add');var b=el('div','ny-add'),t=el('div');t.append(el('h1','','Add to your vision board'),steps(['Point your phone’s camera at the square.','Tap the link, then choose whose board it is.','Take a photo or pick one. It pops up here.']),el('p','ny-small','This square opens the boards, so only show it to people you want to have them.'));b.append(qr(),t);view.appendChild(b);hint('Back  Vision boards');}
function steps(a){var o=el('ol');a.forEach(function(x){o.appendChild(el('li','',x));});return o;}

/* ── One board, or every board in turn ── */
function board(id){clear('board');show={id:id,list:of(id),at:0,play:!id};if(!show.list.length){var e=el('div','ny-add'),t=el('div'),w=who(id);t.append(el('h1','',id&&id!=='family'?w.name+'’s board is ready':'This board is ready'),steps(['Point your phone’s camera at the square.','Take a photo of your vision board, or pick a picture.']));e.append(qr(),t);view.appendChild(e);hint('Back  Vision boards');return;}
 view.append(el('div','ny-side'),el('div','ny-frame'));paint();}
function paint(){var s=show,it=s.list[s.at],w=who(it.who),m=run,side=view.querySelector('.ny-side'),fr=view.querySelector('.ny-frame'),tok=s.tok={};side.style.setProperty('--c',w.c);side.style.setProperty('--k',w.ink);
 if(s.shown!==it.who){s.shown=it.who;var st=el('div','ny-stage');(it.who==='family'?['daddy','mummy','elsie','emma']:[it.who]).forEach(function(p){st.appendChild(person(p));});side.className='ny-side ny-t-'+it.who;side.replaceChildren(el('strong','',w.name),el('small'),st);}
 side.querySelector('small').textContent=(s.at+1)+' of '+s.list.length;hint('◀ ▶  Next     OK  '+(s.play?'Stop':'Play all')+'     Back  Vision boards');
 load(it).then(function(x){if(m!==run||s.tok!==tok)return;var c;if(x.url){c=el('img','ny-pic');c.src=x.url;}else{c=el('div','ny-words'+(x.words.length>60?' ny-long':''),x.words);c.style.setProperty('--c',w.c);c.style.setProperty('--k',w.ink);}fr.replaceChildren(c);},function(){if(m===run&&s.tok===tok)fr.replaceChildren(el('div','ny-words ny-long','This one did not load.'));});
 var nx=s.list[(s.at+1)%s.list.length];if(nx!==it)load(nx).catch(function(){});
 clearTimeout(s.t);if(s.play){s.t=setTimeout(function(){if(m===run&&s.play)step(1);},7000);timers.push(s.t);}}
function step(d){show.at=(show.at+d+show.list.length)%show.list.length;paint();}

g.fosNewyearOpen=function(opts){opts=opts||{};if(!view){view=el('section');view.id='view-newyear';view.className='ny';document.body.appendChild(view);}clear('note');view.style.display='block';_inDestination=true;if(!V.able){message('This TV cannot open the boards.');return;}
 var m=run,s=V.saved();view.appendChild(el('div','ny-note ny-wait','2027'));
 V.lock().then(function(info){if(m!==run)return;if(!s)throw 0;return V.keyFrom(V.b64(s),info).then(function(k){if(m!==run)return;key=k;raw=s;watch();refresh().catch(function(){});if(opts.focus==='film'){focus=[1,0];hub();}else{focus=[0,0];opening();}},function(){throw 0;});}).catch(function(e){if(m!==run)return;if(e!==0){message('The boards did not load.');return;}
  // This TV does not know the code yet: ask once, with the film's own number pad.
  cleanup();g.fosRoundupOpen({unlock:function(){g.fosNewyearOpen(opts);}});});};
g.fosNewyearKey=function(k,c){if(!isOpen())return false;var ok=k==='Enter'||k==='OK'||c===13||c===23||c===66,x=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0,y=k==='ArrowDown'||c===40?1:k==='ArrowUp'||c===38?-1:0;
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){if(mode==='hub'||mode==='note'||mode==='opening')leave();else hub();return true;}
 if(mode==='opening'){if(ok)hub();}
 else if(mode==='note'){if(ok&&view.querySelector('.ny-hint'))g.fosNewyearOpen();}
 else if(mode==='hub'){if(ok)act();else if(x){var n=focus[0]?ACTS.length:V.who.length;focus[1]=Math.max(0,Math.min(n-1,focus[1]+x));mark();}else if(y>0&&!focus[0]){focus=[1,Math.min(3,focus[1])];mark();}else if(y<0&&focus[0]){focus=[0,focus[1]];mark();}}
 else if(mode==='board'&&show.list.length){if(ok){show.play=!show.play;paint();}else if(x)step(x);}
 return true;};
g.fosNewyearCleanup=cleanup;g.FOSNewYear={busy:isOpen};
})(window);
