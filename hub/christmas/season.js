/* Single shared season definition; change mode to 'off' for immediate global rollback on reload. */
(function(g){
'use strict';
var c={id:'christmas-2026',title:'Our Family Christmas',mode:'auto',starts:'2026-12-01',ends:'2027-01-06',christmas:'2026-12-25',
art:'/hub/christmas/art.svg',booth:'/hub/family-booth/',portal:'/hub/christmas/',
activities:[
{id:'movie',title:'Christmas cinema night',detail:'Choose a film, make popcorn and watch together.'},
{id:'bake',title:'Christmas bake-off',detail:'Make something festive and capture the best bits.'},
{id:'lights',title:'Christmas lights adventure',detail:'Choose an evening to enjoy the lights together.'},
{id:'craft',title:'Christmas creative afternoon',detail:'Make cards, ornaments or a little Christmas film.'},
{id:'giving',title:'An act of kindness',detail:'Choose something thoughtful to do for someone.'},
{id:'eve',title:'Christmas Eve traditions',detail:'Read, sing, pray and enjoy some quiet family time.'},
{id:'day',title:'Christmas Day',detail:'Enjoy the day together and capture a few memories.'},
{id:'review',title:'Our year in memories',detail:'Choose favourite moments to revisit before New Year.'}],
// Defaults for the Christmas card and slide on Home. A row in home_cards (dest christmas) or spotlight
// (dest christmas, action atmosphere) overrides any of these, its order, or hides it. Empty meta = countdown.
homeCard:{label:'Christmas',dest:'christmas',img:'/hub/christmas/home-tree-card.jpg',hero:'/hub/christmas/home-tree.webp',heading:'Our Family Christmas',meta:null},
homeSlide:{welcome:false,eyebrow:'The Olatoye Family',title:'Christmas at Home',meta:null,thumb:'/hub/christmas/home-tree.webp',cta:'Open',dest:'christmas',action:'atmosphere'},
films:[{title:'The Muppet Christmas Carol',detail:'Music, laughter and a classic Christmas story.'},{title:'Arthur Christmas',detail:'A family-friendly animated adventure.'},{title:'The Grinch',detail:'A colourful Christmas comedy.'},{title:'The Snowman',detail:'A short, gentle festive classic.'},{title:'Klaus',detail:'An animated story about kindness and friendship.'},{title:'A Charlie Brown Christmas',detail:'A short Christmas classic about the meaning of the season.'}],
sections:[{id:'schedule',name:'Christmas plans',icon:'✦',description:'Make time for the moments that matter.'},{id:'watch',name:'Christmas cinema',icon:'▷',description:'Choose something to watch together.'},{id:'booth',name:'Photo Booth',icon:'✧',description:'Capture and create festive memories.'},{id:'gallery',name:'Christmas memories',icon:'▧',description:'Our photographs, films and adventures.'},{id:'faith',name:'Faith & family',icon:'✦',description:'Celebrate the meaning of Christmas.'},{id:'ambience',name:'Christmas ambience',icon:'☕',description:'Firelight, winter evenings and festive lights.'},{id:'carols',name:'Christmas singalong',icon:'♫',description:'Sing together with carol words and gentle accompaniment.'},{id:'games',name:'Christmas games',icon:'★',description:'Quizzes, charades and family challenges.'},{id:'settings',name:'Season settings',icon:'⚙',description:'Return this screen to regular Family TV.'}]};
function londonDay(d){try{var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),v={};p.forEach(function(x){v[x.type]=x.value;});return v.year+'-'+v.month+'-'+v.day;}catch(e){return d.toISOString().slice(0,10);}}
function mode(){try{var m=localStorage.getItem('fos-christmas-mode');return m==='off'||m==='on'?m:'auto';}catch(e){return 'auto';}}
function active(d,m){var day=londonDay(d||new Date());m=m||mode();return c.mode!=='off'&&(m==='off'?false:m==='on'?true:c.mode==='on'||(day>=c.starts&&day<=c.ends));}
function days(d){return Math.round((Date.parse(c.christmas)-Date.parse(londonDay(d||new Date())))/86400000);}
function countdown(){var n=days();return n===1?'1 day until Christmas':n>0?n+' days until Christmas':n===0?'Merry Christmas!':'Christmas memories';}
function setMode(m){try{if(m==='auto')localStorage.removeItem('fos-christmas-mode');else if(m==='on'||m==='off')localStorage.setItem('fos-christmas-mode',m);}catch(e){}}
try{var q=new URLSearchParams(location.search).get('christmas');if(q==='on'||q==='off'||q==='auto'){setMode(q);var url=new URL(location.href);url.searchParams.delete('christmas');history.replaceState(null,'',url.toString());}}catch(e){}
g.FOSChristmas={config:c,active:active,mode:mode,setMode:setMode,days:days,countdown:countdown,londonDay:londonDay};
})(window);
