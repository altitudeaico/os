/* Atmosphere TV adapter. Only enum/boolean commands; never accepts remote URLs or files. */
(function(g){
'use strict';
const scenes=['heritage','butterflii','unicorn'],films=['unicorn-butterfly','christmas-at-home'],effects=['snow','magical','memories','branding','paused'];
let film=false,frame=null,ready=false,back=null,queue=[],pending=new Map(),serial=0;
const origin=g.location.origin, src='/hub/atmosphere/?tv=1&v=20261224105500';
function validate(p){
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid Atmosphere command');
 const a=p.action,v=p.value;
 if(a==='scene'&&scenes.includes(v))return {action:a,value:v};
 if(effects.includes(a)&&typeof v==='boolean')return {action:a,value:v};
 if(a==='volume'&&Number.isInteger(v)&&v>=0&&v<=100)return {action:a,value:v};
 if(a==='film'&&films.includes(v))return {action:a,value:v};
 if(a==='trainFast'&&typeof v==='boolean')return {action:a,value:v};
 if(['unicornTalk','trainToot','film','filmStop','play','pause','next','previous','nextMemory','booth','localMemories','setup','display'].includes(a)&&v===undefined)return {action:a};
 throw Error('Unsupported Atmosphere command');
}
function send(p){
 if(!frame)return Promise.reject(Error('Open Atmosphere on the TV first'));
 const id=++serial;
 return new Promise((resolve,reject)=>{
  // The page itself can take a while to load on a TV, so a waiting command keeps its place;
  // the 10 second limit starts once the page is ready.
  const late=()=>{pending.delete(id);queue=queue.filter(x=>x.id!==id);reject(Error('Atmosphere TV did not respond'));};
  pending.set(id,{resolve,reject,late,deadline:setTimeout(late,ready?10000:120000)});
  const m={type:'fos-atmosphere-command',id,...p};
  if(ready)frame.contentWindow.postMessage(m,origin);else queue.push(m);
 });
}
function cleanup(){
 film=false;ready=false;queue=[];for(const x of pending.values()){clearTimeout(x.deadline);x.reject(Error('Atmosphere closed'));}pending.clear();
 if(frame){frame.remove();frame=null;}back=null;
}
// first: what to show straight away (a scene, the unicorn or a film), so the default scene never flashes up.
function open(host,onBack,first){
 cleanup();const p=first?validate(first):null;if(p&&p.action==='film')film=true;back=onBack;frame=document.createElement('iframe');frame.title='Olatoye Atmosphere';frame.src=src+(p?'&first='+encodeURIComponent(JSON.stringify(p)):'');frame.tabIndex=-1;frame.allow='autoplay';frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#101412;';
 host.appendChild(frame);
}
async function command(raw){
 const p=validate(raw);
 if(p.action==='booth'){
  if(!frame)throw Error('Open Atmosphere on the TV first');
  const active=frame;
  const items=await g.FOSChristmasMedia.load('booth');
  if(frame!==active)throw Error('Atmosphere closed while loading');
  const urls=items.filter(x=>!x.video).slice(0,20).map(x=>x.url);
  if(!urls.length)throw Error('No approved Photo Booth photos yet');
  return send({action:'publishedPhotos',value:urls});
 }
 return send(p);
}
function keys(key,code){
 if(['Escape','Backspace','GoBack'].includes(key)||[4,27,461].includes(code)){if(film){film=false;send({action:'filmStop'}).catch(()=>{});return true;}const fn=back;cleanup();if(fn)fn();return true;}
 let p;
 if(film&&([37,38,39,40].includes(code)||/^Arrow/.test(key)))return true;
 if(key==='ArrowLeft'||code===37)p={action:'relativeScene',value:-1};
 if(key==='ArrowRight'||code===39)p={action:'relativeScene',value:1};
 if(key==='ArrowUp'||code===38)p={action:'relativeVolume',value:10};
 if(key==='ArrowDown'||code===40)p={action:'relativeVolume',value:-10};
 if(['Enter','OK'].includes(key)||[13,23,66].includes(code))p={action:'toggleMotion'};
 if(key==='m'||key==='M')p={action:'setup'};
 if(p)send(p).catch(()=>{});
 return true;
}
g.addEventListener('message',e=>{
 if(!frame||e.origin!==origin||e.source!==frame.contentWindow||!e.data)return;
 const m=e.data;
 if(m.type==='fos-atmosphere-ready'){ready=true;queue.forEach(x=>{const w=pending.get(x.id);if(w){clearTimeout(w.deadline);w.deadline=setTimeout(w.late,10000);}frame.contentWindow.postMessage(x,origin);});queue=[];}
 if(m.type==='fos-atmosphere-film')film=m.open===true;
 if(m.type==='fos-atmosphere-key')keys(m.key,m.code);
 if(m.type==='fos-atmosphere-ack'){const x=pending.get(m.id);if(x){pending.delete(m.id);clearTimeout(x.deadline);m.ok?x.resolve():x.reject(Error(String(m.error||'TV command failed').slice(0,180)));}}
});
g.FOSAtmosphere={open,cleanup,keys,command,validate,isOpen:()=>!!frame,busy:()=>!!frame};
})(window);
