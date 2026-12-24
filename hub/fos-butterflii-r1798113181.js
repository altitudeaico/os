/* Butterflii Art Studio on Family TV: the studio, a gallery wall to walk along, and a QR code beside
   every painting that opens the shop's own enquiry form with that painting already chosen.
   Public gallery information only: no prices, stock, orders or customer details come near the TV. */
(function(g){'use strict';
var SHOP='https://butterfliiartstudio.com/',BASE='/hub/butterflii/';
var BAY=1435,LEFT=170;                      // one painting plus its label, and where the current one sits (1920 wide stage)
var view=null,stage=null,screen='',works=[],at=0,menu=0,buttons=[],timer=null,run=0,hung=0,air=null;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function img(src,alt,cls){var i=el('img',cls);i.alt=alt||'';i.src=src;return i;}
function enquiry(slug){return SHOP+'commission-enquiry.html'+(slug?'?reference='+encodeURIComponent(slug):'');}
function qr(url,label){var q=g.qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),d='';
 for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))d+='M'+(c+4)+' '+(r+4)+'h1v1h-1z';
 var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 s.setAttribute('viewBox','0 0 '+(n+8)+' '+(n+8));s.setAttribute('shape-rendering','crispEdges');s.setAttribute('class','bf-qr');s.setAttribute('role','img');s.setAttribute('aria-label',label);s.setAttribute('data-url',url);
 p.setAttribute('d',d);p.setAttribute('fill','#1d0a26');s.appendChild(p);return s;}

/* ── Paintings ── */
// Shop entries are checked before use: known shape, and pictures only from the shop's own assets folder.
function clean(list,saved){var seen={},asset=/^assets\/[\w-]+\.(?:jpg|jpeg|png|webp)$/;
 return (Array.isArray(list)?list:[]).filter(function(w){if(!w||typeof w.slug!=='string'||!/^[a-z0-9-]{1,80}$/.test(w.slug)||typeof w.title!=='string'||!w.title.trim()||seen[w.slug])return false;seen[w.slug]=true;return true;}).map(function(w){
  var full=w.imageSrc||'assets/art-'+w.slug+'.jpg',card=w.cardImageSrc||full;if(!asset.test(full))return null;if(!asset.test(card))card=full;
  var own=(saved||[]).find(function(s){return s.slug===w.slug;})||{};
  return {slug:w.slug,title:w.title.slice(0,80),description:String(w.description||'').slice(0,220),
   image:own.imageSrc===full?own.local:SHOP+full,card:own.cardImageSrc===card?own.localCard:SHOP+card};
 }).filter(Boolean);}
var shopModule=function(){return import(SHOP+'assets/gallery-data.mjs?tv='+Math.floor(Date.now()/600000));};
function load(){var mine=++run;
 return fetch(BASE+'works.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[];}).catch(function(){return [];}).then(function(saved){
  if(mine!==run||!view)return;works=clean(saved,saved);draw();
  // Anything Elsie has since added to the shop joins the wall without a TV release.
  g.FOSButterflii.shopModule().then(function(m){if(mine!==run||!view)return;var live=clean(m.galleryWorks,saved);if(!live.length||JSON.stringify(live)===JSON.stringify(works))return;
   var here=screen!=='home'&&works[at]&&works[at].slug;works=live;at=Math.max(0,works.findIndex(function(w){return w.slug===here;}));draw();}).catch(function(){/* the saved gallery stays up */});
 });}

/* ── Screens ── */
function fresh(name,bg){clearInterval(timer);timer=null;screen=name;buttons=[];stage.className='bf-stage bf-'+name;stage.replaceChildren();
 if(air)air.stop();if(bg){var s=el('div','bf-scene');s.appendChild(img(BASE+bg,'','bf-bg'));light(s);stage.appendChild(s);}}
function light(s){s.append(img(BASE+'light-a.webp','','bf-light bf-light-a'),img(BASE+'light-b.webp','','bf-light bf-light-b'));}
function draw(){if(screen==='gallery')gallery();else if(screen==='close')close();else if(screen==='home'||!screen)home();}
function brand(){var b=el('div','bf-brand'),t=el('div','bf-word','butterflii');t.appendChild(el('small','','ART STUDIO'));b.append(img(BASE+'logo.png',''),t);return b;}
function hint(t){stage.appendChild(el('div','bf-hint',t));}
function choose(i){menu=Math.max(0,Math.min(i,buttons.length-1));buttons.forEach(function(b,n){b.classList.toggle('bf-on',n===menu);});}
function home(){fresh('home','room.jpg');
 var scene=stage.querySelector('.bf-scene'),hang=el('div','bf-hang');scene.append(hang,el('div','bf-lamp'));dust('home');var name=el('div','bf-hang-name');scene.appendChild(name);
 function show(){if(!works.length)return;var w=works[hung%works.length],i=img(w.card,w.title+', painting by Elsie');i.onload=function(){i.classList.add('bf-in');name.textContent=w.title;setTimeout(function(){while(hang.children.length>1)hang.firstChild.remove();},1700);};hang.appendChild(i);}
 show();timer=setInterval(function(){hung++;show();},9000);
 var c=el('div','bf-copy');c.append(brand(),el('h1','','Original paintings\nby Elsie.'),el('p','','Each painting is a one-off. New paintings are made by commission.'));
 var row=el('div','bf-menu');[['Enter the gallery',function(){gallery();}],['A painting of your own',commission],['Meet Elsie',artist]].forEach(function(m){var b=el('button','bf-btn',m[0]);b.type='button';b.onclick=m[1];row.appendChild(b);buttons.push(b);});
 c.appendChild(row);stage.appendChild(c);choose(menu);hint('◀ ▶  Choose     OK  Open     Back  Family TV');}

function gallery(){if(!works.length)return home();fresh('gallery');
 var wall=el('div','bf-wall');
 // Plain panelled wall before the first and after the last painting, so the room never runs out.
 var start=el('div','bf-label bf-blank');start.style.left='-560px';wall.appendChild(start);
 works.forEach(function(w,i){var bay=el('section','bf-bay');bay.style.left=i*BAY+'px';
  var f=el('div','bf-frame'),l=el('div','bf-label'),card=el('div','bf-plaque');
  var p=img('',w.title+', painting by Elsie','bf-art');p.setAttribute('data-src',w.card);f.append(p,el('div','bf-glow'),el('div','bf-lamp'));
  card.append(el('h2','',w.title),el('p','',w.description),qr(enquiry(w.slug),'QR code: enquire about a painting inspired by '+w.title),el('strong','','Scan with your phone'),el('span','','Ask for a painting of your own, inspired by this one'));
  l.appendChild(card);bay.append(f,l);bay.onclick=function(){if(i===at)close();else walk(i);};wall.appendChild(bay);});
 var end=el('div','bf-label bf-blank bf-end');end.style.left=works.length*BAY+'px';wall.appendChild(end);
 var beam=el('div','bf-beam');light(beam);stage.append(wall,beam,el('div','bf-shade'));dust('gallery');
 var top=el('div','bf-top');top.append(el('span','','Butterflii Art Studio · The gallery'),el('span','bf-count'));stage.appendChild(top);
 hint('◀ ▶  Walk along the wall     OK  Look closer     Back  The studio');
 wall.classList.add('bf-still');walk(at);void wall.offsetWidth;wall.classList.remove('bf-still');}
function walk(i){var from=at;at=Math.max(0,Math.min(i,works.length-1));if(air)air.push(from-at);var wall=stage.querySelector('.bf-wall');if(!wall)return;
 wall.style.transform='translate3d('+(LEFT-at*BAY)+'px,0,0)';
 stage.querySelectorAll('.bf-bay').forEach(function(b,n){b.classList.toggle('bf-here',n===at);b.classList.toggle('bf-far',Math.abs(n-at)>3);
  var p=b.querySelector('.bf-art');if(Math.abs(n-at)<=2&&p.getAttribute('data-src')){p.src=p.getAttribute('data-src');p.removeAttribute('data-src');}});
 stage.querySelector('.bf-count').textContent=(at+1)+' of '+works.length;}

function close(){var w=works[at];if(!w)return home();fresh('close');
 var hold=el('div','bf-easel'),f=el('div','bf-gilt');f.append(img(w.image,w.title+', painting by Elsie'),el('div','bf-sheen'));hold.appendChild(f);
 var t=el('div','bf-side');t.append(el('div','bf-kicker','Painting '+(at+1)+' of '+works.length),el('h1','',w.title),el('p','',w.description));
 var s=el('div','bf-scan'),words=el('div');words.append(el('strong','','Scan with your phone'),el('span','','Ask for a painting of your own, inspired by this one. This painting won’t be repeated.'));s.append(qr(enquiry(w.slug),'QR code: enquire about a painting inspired by '+w.title),words);
 t.appendChild(s);stage.append(hold,t);dust('close');hint('◀ ▶  Next painting     Back  The gallery');}

function panel(name,bg,kicker,title,lines,url,scan,note){fresh(name,bg);var t=el('div','bf-side');t.append(el('div','bf-kicker',kicker),el('h1','',title));lines.forEach(function(x){t.appendChild(el('p','',x));});
 var s=el('div','bf-card');s.append(qr(url,'QR code: '+scan),el('strong','',scan),el('span','',note));stage.append(t,s);dust(name);hint('Back  The studio');}
function commission(){panel('commission','studio.jpg','Private commissions','A painting of your own.',['Tell us what you have in mind. It’s fine if you’re still working it out.','We’ll review your idea and reply with the next steps. No payment is due when you enquire.','Elsie’s parents manage every enquiry.'],enquiry(),'Scan to start','butterfliiartstudio.com');}
function artist(){panel('artist',null,'The artist','Elsie.',['Elsie is the artist behind Butterflii Art Studio. Her paintings range from animals and landscapes to abstract shapes, with colour running through them all.','Each painting is a one-off. Past works are kept in the gallery, while new paintings are made by commission.'],SHOP+'elsie.html','Scan for Elsie’s journal','butterfliiartstudio.com');
 var f=el('div','bf-gilt bf-portrait');f.appendChild(img(BASE+'elsie.jpg','Elsie, the artist behind Butterflii'));stage.appendChild(f);}

/* ── The air: fine dust catching the light. One small canvas, 30 frames a second, stopped when the studio closes. ── */
var DUST={home:{n:70,x:.02,w:.7},gallery:{n:52,x:.05,w:.5},close:{n:26,x:0,w:1},commission:{n:44,x:0,w:.7},artist:{n:26,x:0,w:1}};
function calm(){return !!(g.matchMedia&&g.matchMedia('(prefers-reduced-motion:reduce)').matches);}
function dust(name){if(air)air.stop();if(calm())return;var c=el('canvas','bf-dust');c.width=960;c.height=540;c.setAttribute('aria-hidden','true');stage.appendChild(c);
 var x=c.getContext&&c.getContext('2d');if(!x)return;var k=DUST[name],dot=el('canvas');dot.width=dot.height=32;var d=dot.getContext('2d'),gr=d.createRadialGradient(16,16,0,16,16,16);
 gr.addColorStop(0,'rgba(255,236,200,1)');gr.addColorStop(.3,'rgba(255,222,170,.45)');gr.addColorStop(1,'rgba(255,214,150,0)');d.fillStyle=gr;d.fillRect(0,0,32,32);
 var bits=[];for(var i=0;i<k.n;i++){var near=Math.random();bits.push({x:(k.x+Math.random()*k.w)*960,y:Math.random()*540,s:3+near*near*13,z:.3+near,a:Math.random()*6.3,f:.25+Math.random()*.5,o:.4+Math.random()*.6});}
 var id=0,last=0,wind=0,x0=k.x*960,span=k.w*960,me={push:function(way){wind+=Math.max(-1,Math.min(1,way))*150;},stop:function(){g.cancelAnimationFrame(id);if(air===me)air=null;}};
 function step(t){id=g.requestAnimationFrame(step);if(t-last<32)return;var dt=Math.min(.1,(t-last)/1000);last=t;wind*=Math.pow(.18,dt);x.clearRect(0,0,960,540);
  for(var i=0;i<bits.length;i++){var b=bits[i];b.a+=b.f*dt;b.x+=(Math.sin(b.a)*5+3+wind)*b.z*dt;b.y+=(Math.cos(b.a*.7)*4+3)*b.z*dt;
   if(b.x>x0+span)b.x-=span;else if(b.x<x0)b.x+=span;if(b.y>550)b.y=-10;else if(b.y<-10)b.y=550;
   var edge=Math.min(1,(b.x-x0)/90,(x0+span-b.x)/90);x.globalAlpha=Math.max(0,b.o*edge*(.45+.55*Math.sin(b.a*1.9)*Math.sin(b.a*1.9)));x.drawImage(dot,b.x-b.s/2,b.y-b.s/2,b.s,b.s);}}
 id=g.requestAnimationFrame(step);air=me;}

/* ── Remote ── */
function fit(){if(!view||!stage)return;var w=view.clientWidth||g.innerWidth,h=view.clientHeight||g.innerHeight,k=Math.min(w/1920,h/1080);stage.style.transform='translate('+(w-1920*k)/2+'px,'+(h-1080*k)/2+'px) scale('+k+')';}
function isOpen(){return !!view&&view.style.display!=='none';}
function cleanup(){run++;if(air)air.stop();clearInterval(timer);timer=null;if(stage)stage.replaceChildren();if(view)view.style.display='none';screen='';buttons=[];}
function keys(k,c){if(!isOpen())return false;
 if(k==='Escape'||k==='GoBack'||k==='Backspace'||c===4||c===27||c===8||c===461){if(screen==='close')gallery();else if(screen&&screen!=='home')home();else{cleanup();g.onWatchExit();}return true;}
 var d=k==='ArrowRight'||c===39?1:k==='ArrowLeft'||c===37?-1:0,ok=k==='Enter'||k==='OK'||c===13||c===23||c===66;
 if(screen==='home'){if(d)choose(menu+d);else if(ok&&buttons[menu])buttons[menu].click();}
 else if(screen==='gallery'){if(d)walk(at+d);else if(ok)close();}
 else if(screen==='close'&&d){var n=Math.max(0,Math.min(at+d,works.length-1));if(n!==at){at=n;close();}}
 return true;}
g.addEventListener('resize',fit);
g.fosButterfliiOpen=function(){if(!view){view=el('section');view.id='view-butterflii';stage=el('div','bf-stage');view.appendChild(stage);document.body.appendChild(view);}
 view.style.display='block';_inDestination=true;screen='';at=0;menu=0;fit();home();return load();};
g.fosButterfliiKey=keys;g.fosButterfliiCleanup=cleanup;
// busy(): the TV does not restart itself for an update while someone may be scanning a code.
g.FOSButterflii={busy:isOpen,shopModule:shopModule,test:{clean:clean,enquiry:enquiry}};
})(window);
