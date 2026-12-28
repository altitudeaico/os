/* Which TV is this? Each TV keeps its own id and name on the TV itself, so Control can send to one TV
   or to all of them. TVs answer when Control asks who is there; nothing is stored on a server. */
(function(g){'use strict';
var chan=null,sb=null,up=false,last='',timer=null,id=read('fos-tv-id');
if(!/^[a-z0-9]{8}$/.test(id)){var a=new Uint32Array(8);g.crypto.getRandomValues(a);id='';for(var i=0;i<8;i++)id+='abcdefghjkmnpqrstuvwxyz23456789'[a[i]%31];write('fos-tv-id',id);}
function read(k){try{return g.localStorage.getItem(k)||'';}catch(e){return '';}}
function write(k,v){try{g.localStorage.setItem(k,v);}catch(e){}}
function clean(n){return String(n||'').replace(/[^\p{L}\p{N} '\u2019\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,20);}
function given(){return clean(read('fos-tv-name'));}
function name(){return given()||(g.parent&&g.parent!==g?'TV Simulator':'')||'New TV '+id.slice(0,3).toUpperCase();}
var VIEWS={cubiverse:'Cubiverse',grandma:'Grandma\u2019s Birthday',louder:'Louder',lovehouse:'Love To Your House',lightson:'Leave the Lights On',myanchor:'Jesus, My Anchor',lightsvideo:'Lights On: The Video',anchor:'Anchor Still Holds',butterflii:'Butterflii',christmas:'Christmas',entertainment:'Entertainment',watch:'Watch',academy:'Academy',elsie:'Elsie\u2019s World',emma:'Emma\u2019s World'};
function showing(){if(g.FOSCubiverse&&g.FOSCubiverse.isOpen())return VIEWS.cubiverse;
  for(var k in VIEWS){var e=document.getElementById('view-'+k);if(e&&g.getComputedStyle(e).display!=='none')return VIEWS[k];}return 'Home';}
function send(m){if(up&&chan)chan.send({type:'broadcast',event:'m',payload:m});}
function here(){last=showing();send({t:'here',id:id,name:name(),on:last});}
function label(){var e=document.getElementById('realtime-label');if(e)e.textContent=text();}
function text(){return 'Family OS'+(given()?' \u00b7 '+given():'');}
function flash(){var e=document.getElementById('fos-tv-flash');if(!e){e=document.createElement('div');e.id='fos-tv-flash';
    e.style.cssText='position:fixed;inset:0;z-index:2000;background:rgba(6,10,6,.88);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2vh;font-weight:800;pointer-events:none;';
    e.appendChild(document.createElement('div')).style.cssText='color:#C9A84C;font-size:3.4vh;';e.appendChild(document.createElement('div')).style.cssText='font-size:13vh;line-height:1.1;';document.body.appendChild(e);}
  e.children[0].textContent='This TV is';e.children[1].textContent=name();e.style.display='flex';clearTimeout(timer);timer=setTimeout(function(){e.style.display='none';},6000);}
function hear(m){if(!m||typeof m!=='object')return;
  if(m.t==='who')here();
  else if(m.t==='flash'&&(!m.id||m.id===id))flash();
  else if(m.t==='name'&&m.id===id&&clean(m.name)){write('fos-tv-name',clean(m.name));label();flash();here();}}
function connect(){if(chan){try{sb.removeChannel(chan);}catch(e){}}up=false;
  var c=chan=sb.channel('fos-tvs',{config:{broadcast:{self:false,ack:false}}});
  c.on('broadcast',{event:'m'},function(e){hear(e&&e.payload);}).subscribe(function(s){if(c!==chan)return;up=s==='SUBSCRIBED';if(up)here();else if(s==='CHANNEL_ERROR'||s==='CLOSED'){chan=null;setTimeout(function(){if(!chan)connect();},5000);}});}
g.FOSTv={
  start:function(client){if(sb||!client)return;sb=client;label();connect();setInterval(function(){if(up&&!document.hidden&&showing()!==last)here();},2000);
    document.addEventListener('visibilitychange',function(){if(document.hidden)send({t:'gone',id:id});else here();});},
  /* A command with no TV named on it is for every TV. */
  mine:function(cmd){var t=cmd&&cmd.payload&&cmd.payload.tv;return !t||t===id;},
  hear:hear,text:text,id:id,name:name};
})(window);
