// Christmas on Home: living-room card, one seasonal slide, straight in and straight back.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let active=true,exits=0,opened=0,leave;
const el=()=>({style:{},setAttribute(){},appendChild(){},append(){},replaceChildren(){},classList:{toggle(){}}}),probe=el();
const w={FOSChristmas:{active:()=>active,countdown:()=>'1 sleep',config:{art:'a',title:'t',sections:[]}},FOSAtmosphere:{open:(v,cb)=>{opened++;leave=cb},isOpen:()=>false,cleanup(){}},onWatchExit:()=>exits++};
vm.runInNewContext(fs.readFileSync('hub/fos-christmas.js','utf8'),{window:w,document:{createElement:el,getElementById:id=>id==='fos-probe'?probe:el(),documentElement:el(),body:el()},setInterval(){},_inDestination:false});
const cards=[{dest:'home'},{dest:'emma'}];w.fosChristmasRail(cards);w.fosChristmasRail(cards);
assert.equal(cards.map(c=>c.dest).join(),'home,christmas,emma');for(const f of [cards[1].img,cards[1].hero])assert(fs.existsSync('.'+f),f);
const items=[{welcome:true,title:'Welcome home.'},{title:'Other'}];w.fosChristmasSpotlight(items);w.fosChristmasSpotlight(items);
assert.equal(items.map(i=>i.title).join(),'Welcome home.,Christmas at Home,Other');const s=items[1];assert.equal(s.meta,'1 sleep');assert(fs.existsSync('.'+s.thumb));assert.equal(s.dest,'christmas');
w.fosChristmasOpen({action:s.action});assert.equal(opened,1);assert.equal(probe.style.visibility,'hidden');leave();assert.equal(exits,1);assert.equal(probe.style.visibility,'');
active=false;w.fosChristmasSpotlight(items);w.fosChristmasRail(cards);assert.equal(items.length,2);assert.equal(cards.length,2);
const other=[{title:'No welcome'}];active=true;w.fosChristmasSpotlight(other);assert.equal(other[0].title,'Christmas at Home');
assert.match(fs.readFileSync('hub/surface.js','utf8'),/fosChristmasSpotlight\(SPOTLIGHT_ITEMS\)/);
// Countdown wording on the last days.
for(const [d,t] of [['2026-12-23','2 days until Christmas'],['2026-12-24','1 day until Christmas'],['2026-12-25','Merry Christmas!']]){const RD=Date,g={};class D extends RD{constructor(...a){a.length?super(...a):super(d+'T12:00:00Z')}}vm.runInNewContext(fs.readFileSync('hub/christmas/season.js','utf8'),{window:g,Date:D,Intl,localStorage:{getItem:()=>null}});assert.equal(g.FOSChristmas.countdown(),t);}
console.log('PASS: Christmas card picture, single in-season slide, open and return, label hidden, off-season removal.');
