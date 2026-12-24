// Talking unicorn, train set and Christmas film: command limits, routing, recordings and page policy.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const listeners={},messages=[];let iframe,back=0;const origin='https://example.test';
const g={location:{origin},addEventListener:(n,f)=>listeners[n]=f};
vm.runInNewContext(read('hub/fos-atmosphere.js'),{window:g,document:{createElement:()=>({style:{},remove(){},contentWindow:{postMessage:m=>messages.push(m)}})},Map,Promise,Error,setTimeout,clearTimeout});
const A=g.FOSAtmosphere,receive=(data,source=iframe.contentWindow,o=origin)=>listeners.message({data,source,origin:o});
const ack=()=>receive({type:'fos-atmosphere-ack',id:messages.at(-1).id,ok:true});
async function main(){
 // The command table is publicly writable, so no words, line choices, URLs or files may pass.
 for(const v of ['any words',{text:'hi'},3,'https://elsewhere.invalid/x.mp3'])for(const a of ['unicornTalk','trainToot','film','filmStop'])assert.throws(()=>A.validate({action:a,value:v}));
 assert.throws(()=>A.validate({action:'unicornSay',value:'hi'}));assert.throws(()=>A.validate({action:'trainFast',value:'yes'}));
 assert.deepEqual({...A.validate({action:'unicornTalk',text:'extra',url:'x'})},{action:'unicornTalk'});
 A.open({appendChild:f=>iframe=f},()=>back++);receive({type:'fos-atmosphere-ready'});
 for(const p of [{action:'unicornTalk'},{action:'trainToot'},{action:'trainFast',value:true},{action:'film'}]){const c=A.command(p);assert.equal(messages.at(-1).action,p.action);ack();await c;}
 // Films play by name from one fixed list, and every name has its file.
 const list=JSON.parse(read('hub/atmosphere/index.html').match(/const FILMS=(\{[^}]+\})/)[1].replace(/'/g,'"'));for(const [n,f] of Object.entries(list)){assert.deepEqual({...A.validate({action:'film',value:n})},{action:'film',value:n});assert(fs.statSync('.'+f).size<50e6);assert(read('control/index.html').includes('data-val="'+n+'"'));}
 // During the film Back stops the film first; a second Back leaves Atmosphere. Arrows do nothing.
 receive({type:'fos-atmosphere-film',open:true},{});A.keys('ArrowRight',39);assert.equal(messages.at(-1).action,'relativeScene');ack();
 receive({type:'fos-atmosphere-film',open:true});let n=messages.length;A.keys('ArrowRight',39);assert.equal(messages.length,n);
 A.keys('GoBack',4);assert.equal(messages.at(-1).action,'filmStop');assert(A.isOpen());ack();A.keys('GoBack',4);assert.equal(back,1);assert(!A.isOpen());
 // A slow page must not lose the command: it waits, then the 10 second limit starts when the page is ready.
 {const timers=[],l={},out=[];let f;const w={location:{origin},addEventListener:(n,h)=>l[n]=h};
  vm.runInNewContext(read('hub/fos-atmosphere.js'),{window:w,document:{createElement:()=>f={style:{},remove(){},contentWindow:{postMessage:m=>out.push(m)}}},Map,Promise,Error,JSON,encodeURIComponent,setTimeout:(h,ms)=>timers.push({h,ms}),clearTimeout:n=>{if(n)timers[n-1].h=null}});
  const Q=w.FOSAtmosphere;Q.open({appendChild(){}},()=>{},{action:'film',value:'unicorn-butterfly'});assert.match(f.src,/&first=%7B%22action%22%3A%22film%22/);
  assert.throws(()=>Q.open({appendChild(){}},()=>{},{action:'film',value:'https://x'}));
  Q.open({appendChild(){}},()=>{});const c=Q.command({action:'unicornTalk'});for(const x of timers)if(x.h&&x.ms<=60000)x.h();assert.equal(out.length,0);
  l.message({data:{type:'fos-atmosphere-ready'},source:f.contentWindow,origin});assert.equal(out[0].action,'unicornTalk');assert.equal(timers.at(-1).ms,10000);l.message({data:{type:'fos-atmosphere-ack',id:out[0].id,ok:true},source:f.contentWindow,origin});await c;}
 // One tap on the phone opens Atmosphere for the new actions too.
 const surface=read('hub/surface.js'),route=surface.slice(surface.indexOf('async function handleHubCommand'),surface.indexOf('async function runRefreshCommand'));
 let opened=0,open=false,last;const ctx={log(){},warn(){},HOUSEHOLD_ID:'h',window:{FOSAtmosphere:{validate:A.validate,isOpen:()=>open,command:async()=>{}},FOSChristmas:{active:()=>true}},openDestination(){open=true;opened++},_sb:{from:()=>({update:x=>{last=x;return{eq:()=>Promise.resolve()}}})},Date,Error};
 vm.createContext(ctx);vm.runInContext(route,ctx);
 const cmd=payload=>({id:'t',status:'pending',command_type:'navigate',target_id:'atmosphere',household_id:'h',surface_id:'58f16a85-5af2-4371-8745-5fcd97abfd67',issued_at:new Date().toISOString(),payload});
 for(const a of ['unicornTalk','trainToot','film']){open=false;await ctx.handleHubCommand(cmd({action:a}));assert.equal(last.status,'completed');}assert.equal(opened,3);
 open=false;await ctx.handleHubCommand(cmd({action:'unicornTalk',value:'say something else'}));assert.equal(last.status,'failed');assert.equal(opened,3);
 // Every line has a recording; the countdown line is right on each date.
 const w={};vm.runInNewContext(read('hub/atmosphere/unicorn-live.js'),{window:w,Date});const U=w.UnicornLive;
 for(const l of U.LINES){assert(fs.statSync('hub/atmosphere/unicorn/'+l.id+'.mp3').size>5000);assert.match(l.open,/^\d{20,}$/);}
 for(const id of U.ORDER)assert(id==='count'||U.LINES.some(l=>l.id===id));
 for(const [d,id] of [['2026-12-23','soon'],['2026-12-24','eve'],['2026-12-25','day'],['2026-12-26','after'],['2027-01-05','after']])assert.equal(U.countLine(new Date(d+'T12:00:00')),id);
 for(const f of ['unicorn/toot.mp3','christmas-film.mp4','vendor/three-0.160.0.min.js','vendor/three-LICENSE.txt'])assert(fs.existsSync('hub/atmosphere/'+f));
 // Only this site's own scripts and media were added to the page policy.
 const csp=read('hub/atmosphere/index.html').match(/Content-Security-Policy" content="([^"]+)"/)[1];
 assert.match(csp,/script-src 'self' 'unsafe-inline';/);assert.match(csp,/media-src 'self' blob: data:;/);assert.match(csp,/connect-src 'none'/);
 for(const a of ['unicornTalk','trainToot','trainFast','film','filmStop'])assert(read('control/index.html').includes('data-atm="'+a+'"'));
 console.log('PASS: unicorn, train and film commands reject outside words, URLs and files; film Back handling; one-tap opening; recordings, countdown dates, page policy and phone buttons.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
