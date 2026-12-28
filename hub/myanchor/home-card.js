/* Jesus, My Anchor on Family TV Home: a card straight after Home and a feature slide after the welcome.
   Both start the music video straight away.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. */
(function(g){'use strict';
var D='myanchor';
var card={label:'Jesus, My Anchor',dest:D,img:'/hub/myanchor/card.jpg',hero:'/hub/myanchor/home.jpg',heading:'Jesus, My Anchor',meta:'The music video. HOPE stands, whatever the sea does'};
var slide={welcome:false,eyebrow:'New music video',title:'Jesus, My Anchor',meta:'The music video. HOPE stands, whatever the sea does',thumb:'/hub/myanchor/home.jpg',cta:'Play',dest:D,action:'play'};
function has(list){return list.some(function(c){return c.dest===D;});}
g.FOSMyanchorHome={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
