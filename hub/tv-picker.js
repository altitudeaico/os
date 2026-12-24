/* The "Which TV?" picker used in Control. The choice is shared by every Control page on this phone. */
(function(g){'use strict';
var chan=null,sb=null,up=0,box=null,changed=null,tvs={},pick='',editing='';
try{tvs=JSON.parse(g.localStorage.getItem('fos-tvs'))||{};pick=g.localStorage.getItem('fos-tv-pick')||'';}catch(e){}
function save(){try{g.localStorage.setItem('fos-tvs',JSON.stringify(tvs));g.localStorage.setItem('fos-tv-pick',pick);}catch(e){}}
function on(t){return !!t&&!t.off&&Date.now()-t.at<22000;}
function list(){return Object.keys(tvs).map(function(k){return Object.assign({id:k},tvs[k]);}).filter(function(t){return Date.now()-t.at<14*864e5||t.id===pick;}).sort(function(a,b){return a.name.localeCompare(b.name);});}
function all(){return list().length===2?'Both TVs':'All TVs';}
function label(){return pick&&tvs[pick]?tvs[pick].name:all();}
function send(m){if(up)chan.send({type:'broadcast',event:'m',payload:m});}
function hear(m){if(!m||typeof m.id!=='string'||!/^[a-z0-9]{8}$/.test(m.id))return;
  if(m.t==='here')tvs[m.id]={name:String(m.name||'TV').slice(0,24),show:String(m.on||'').slice(0,24),at:Date.now()};
  else if(m.t==='gone'&&tvs[m.id])tvs[m.id].off=true;else return;save();draw();}
function connect(){if(chan){try{sb.removeChannel(chan);}catch(e){}}up=0;
  var c=chan=sb.channel('fos-tvs',{config:{broadcast:{self:false,ack:false}}});
  c.on('broadcast',{event:'m'},function(e){hear(e&&e.payload);}).subscribe(function(s){if(c!==chan)return;up=s==='SUBSCRIBED'?Date.now():0;if(up)send({t:'who'});else if(s==='CHANNEL_ERROR'||s==='CLOSED'){chan=null;setTimeout(function(){if(!chan)connect();},4000);}});}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function choose(id){pick=id;editing='';save();draw();}
function draw(){if(!box)return;if(changed)changed(label());if(editing&&box.querySelector('input'))return;
  box.textContent='';box.appendChild(el('div','tvp-h','Which TV?'));var row=box.appendChild(el('div','tvp-r')),L=list();
  [{id:'',name:all(),sub:'Same thing on each'}].concat(L).forEach(function(t){var b=el('button','tvp-b'+(pick===t.id?' on':''));b.type='button';b.setAttribute('aria-pressed',pick===t.id);
    b.appendChild(el('b','',t.name));b.appendChild(el('span',t.id&&on(t)?'live':'',t.id?(on(t)?'\u25cf '+t.show:'Not on right now'):t.sub));b.onclick=function(){choose(t.id);};row.appendChild(b);});
  if(!L.length)box.appendChild(el('p','tvp-n','Looking for TVs. Open Family OS on each TV.'));
  if(editing&&tvs[editing]){var f=el('form','tvp-f'),i=el('input');i.value=/^New TV /.test(tvs[editing].name)?'':tvs[editing].name;i.maxLength=20;i.placeholder='e.g. Living Room';i.setAttribute('aria-label','Name for this TV');
    var ok=el('button','','Save');f.append(i,ok);f.onsubmit=function(e){e.preventDefault();var n=i.value.trim();if(!n)return;send({t:'name',id:editing,name:n});editing='';i.remove();draw();};box.appendChild(f);i.focus();}
  var a=box.appendChild(el('div','tvp-a')),w=el('button','','Show names on the TVs');w.type='button';w.onclick=function(){send({t:'flash'});};a.appendChild(w);
  if(pick&&on(tvs[pick])&&!editing){var r=el('button','','Rename '+tvs[pick].name);r.type='button';r.onclick=function(){editing=pick;draw();};a.appendChild(r);}}
var css='.tvp{margin:0 0 12px;padding:14px;border-radius:16px;background:#1c1c1e;color:#fff;font:15px/1.35 -apple-system,BlinkMacSystemFont,sans-serif}.tvp-h{font-weight:700;margin-bottom:10px}.tvp-r{display:flex;flex-wrap:wrap;gap:8px}.tvp-b{flex:1 1 40%;min-height:56px;padding:10px 12px;border-radius:12px;border:2px solid #3a3a3c;background:#2c2c2e;color:#fff;text-align:left;font:inherit;cursor:pointer}.tvp-b.on{border-color:#e0bd72;background:#3a3020}.tvp-b b,.tvp-b span{display:block;overflow-wrap:anywhere}.tvp-b span{font-size:13px;color:#b8b8bd}.tvp-b span.live{color:#4cd964}.tvp-n{margin:10px 0 0;color:#b8b8bd;font-size:13px}.tvp-a{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:6px}.tvp-a button{min-height:40px;padding:0;border:0;background:none;color:#e0bd72;font:inherit;font-size:14px;cursor:pointer}.tvp-f{display:flex;gap:8px;margin-top:10px}.tvp-f input{flex:1;min-width:0;padding:12px;border-radius:10px;border:1px solid #636366;background:#000;color:#fff;font-size:16px}.tvp-f button{padding:0 18px;border:0;border-radius:10px;background:#e0bd72;color:#1a1408;font:inherit;font-weight:700}';
g.FOSTvs={
  mount:function(where,client,onChange){if(sb||!where||!client)return;sb=client;changed=onChange||null;box=where;box.classList.add('tvp');var s=el('style');s.textContent=css;document.head.appendChild(s);draw();connect();
    setInterval(function(){if(!document.hidden){send({t:'who'});draw();}},8000);document.addEventListener('visibilitychange',function(){if(!document.hidden)send({t:'who'});});},
  label:label,
  /* Adds the chosen TV to a command. With no choice it goes to every TV, as before. */
  payload:function(p){p=Object.assign({},p);if(pick&&tvs[pick])p.tv=pick;return p;},
  problem:function(){return pick&&tvs[pick]&&up&&Date.now()-up>4000&&!on(tvs[pick])?tvs[pick].name+' is not on right now. Open Family OS on it, or pick another TV.':'';},
  hear:hear};
})(window);
