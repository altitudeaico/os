/* Leave the Lights On on Family TV Home: a card straight after Home and a feature slide after the welcome.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. The artwork has no family photos. */
(function(g){'use strict';
var D='lightson';
var card={label:'Leave the Lights On',dest:D,img:'/hub/lightson/card.jpg',hero:'/hub/lightson/home.jpg',heading:'Leave the Lights On',meta:'Our Christmas 2026, in one song'};
var slide={welcome:false,eyebrow:'The new family film',title:'Leave the Lights On',meta:'Our Christmas 2026, in one song',thumb:'/hub/lightson/home.jpg',cta:'Play',dest:D,action:'play'};
function has(list){return list.some(function(c){return c.dest===D;});}
g.FOSLightsOn={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
