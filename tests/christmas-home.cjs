// Christmas on Home: living-room card, one seasonal slide, straight in and straight back.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const realConfig=()=>{const g={};vm.runInNewContext(fs.readFileSync('hub/christmas/season.js','utf8'),{window:g,Intl,Date,localStorage:{getItem:()=>null}});return g.FOSChristmas.config;};
let active=true,exits=0,opened=0,leave;
const el=()=>{const e={style:{},kids:[],setAttribute(){},appendChild(c){e.kids.push(c)},append(...c){e.kids.push(...c)},replaceChildren(){e.kids=[]},querySelector:()=>el(),classList:{toggle(k,on){if(k==='xm-focused')e.on=on}},click(){e.onclick()}};return e};const sent=[];
const w={FOSChristmas:{active:()=>active,countdown:()=>'1 sleep',config:{...realConfig(),sections:[{id:'ambience',name:'Christmas ambience',icon:'',description:''}]}},FOSAtmosphere:{open:(v,cb,first)=>{opened++;leave=cb;if(first)sent.push(first)},isOpen:()=>false,cleanup(){},command:async p=>{sent.push(p)}},onWatchExit:()=>exits++};
vm.runInNewContext(fs.readFileSync('hub/fos-christmas.js','utf8'),{window:w,document:{createElement:el,getElementById:()=>el(),documentElement:el(),body:el()},setInterval(){},_inDestination:false});
const cards=[{dest:'home'},{dest:'emma'}];w.fosChristmasRail(cards);w.fosChristmasRail(cards);
assert.equal(cards.map(c=>c.dest).join(),'home,christmas,emma');for(const f of [cards[1].img,cards[1].hero])assert(fs.existsSync('.'+f),f);
const items=[{welcome:true,title:'Welcome home.'},{title:'Other'}];w.fosChristmasSpotlight(items);w.fosChristmasSpotlight(items);
assert.equal(items.map(i=>i.title).join(),'Welcome home.,Christmas at Home,Other');const s=items[1];assert.equal(s.meta,'1 sleep');assert(fs.existsSync('.'+s.thumb));assert.equal(s.dest,'christmas');
w.fosChristmasOpen({action:s.action});assert.equal(opened,1);leave();assert.equal(exits,1);
// Ambience menu: four pictures, two by two, each sending an allowed command; Back keeps your place.
const real={};vm.runInNewContext(fs.readFileSync('hub/fos-atmosphere.js','utf8'),{window:Object.assign(real,{location:{origin:'x'},addEventListener(){}}),Map,Promise,Error});
w.fosChristmasOpen();w.fosChristmasKey('Enter',13);const go=(...k)=>k.forEach(x=>w.fosChristmasKey(x));
const from=opened;go('Enter');leave();go('ArrowRight','Enter');leave();go('ArrowLeft','ArrowDown','Enter');leave();go('ArrowRight','Enter');leave();assert.equal(opened-from,4);
assert.equal(JSON.stringify(sent),JSON.stringify([{action:'scene',value:'heritage'},{action:'scene',value:'butterflii'},{action:'unicornTalk'},{action:'film',value:'unicorn-butterfly'}]));for(const c of sent)real.FOSAtmosphere.validate(c);
const src=fs.readFileSync('hub/fos-christmas.js','utf8');for(const m of src.matchAll(/img:'(\/hub\/christmas\/[^']+)'/g))assert(fs.existsSync('.'+m[1]),m[1]);assert(!/Winter evening|Christmas fireplace/.test(src));assert.match(src,/Silent Night/);
assert.match(fs.readFileSync('hub/index.html','utf8'),/#fos-probe \{ display: none; \}/);
active=false;w.fosChristmasSpotlight(items);w.fosChristmasRail(cards);assert.equal(items.length,2);assert.equal(cards.length,2);
const other=[{title:'No welcome'}];active=true;w.fosChristmasSpotlight(other);assert.equal(other[0].title,'Christmas at Home');
assert.match(fs.readFileSync('hub/surface.js','utf8'),/fosChristmasSpotlight\(SPOTLIGHT_ITEMS\)/);
// Saved settings from Control: words, picture, place and hiding, for the card and the slide.
active=true;const saved=(row,at,list=[{dest:'home',welcome:true},{dest:'emma'},{dest:'elsie'}])=>{list.season={row,at};return list;};
let c=saved({dest:'christmas',label:'Xmas',img:null,active:true},2);w.fosChristmasRail(c);w.fosChristmasRail(c);assert.equal(c.map(x=>x.dest).join(),'home,emma,christmas,elsie');assert.equal(c[2].label,'Xmas');assert.equal(c[2].img,'/hub/christmas/home-tree-card.jpg');assert.equal(c[2].meta,'1 sleep');
c=saved({dest:'christmas',active:false},1);w.fosChristmasRail(c);w.fosChristmasRail(c);assert.equal(c.length,3);
c=saved({title:'Hello',meta:'Mine',active:true},1);w.fosChristmasSpotlight(c);assert.equal(c[1].title+c[1].meta+c[1].action,'HelloMineatmosphere');
// Control page: no unescaped database text, both lists editable, old addresses still work.
const page=fs.readFileSync('hub/home-control.html','utf8');assert(!/innerHTML/.test(page));for(const f of ['cards','spotlight'])assert.match(fs.readFileSync('hub/'+f+'-control.html','utf8'),/home-control\.html#/);
new vm.Script(page.match(/<script>\n([\s\S]*?)<\/script>\n<\/body>/)[1]);
// Countdown wording on the last days.
for(const [d,t] of [['2026-12-23','2 days until Christmas'],['2026-12-24','1 day until Christmas'],['2026-12-25','Merry Christmas!']]){const RD=Date,g={};class D extends RD{constructor(...a){a.length?super(...a):super(d+'T12:00:00Z')}}vm.runInNewContext(fs.readFileSync('hub/christmas/season.js','utf8'),{window:g,Date:D,Intl,localStorage:{getItem:()=>null}});assert.equal(g.FOSChristmas.countdown(),t);}
console.log('PASS: Christmas card picture, single in-season slide, open and return, ambience pictures and keys, debug text off, off-season removal.');
