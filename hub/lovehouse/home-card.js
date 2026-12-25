/* Love To Your House on Family TV Home: a card straight after Home and a feature slide after the welcome.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. The artwork has no family photos. */
(function(g){'use strict';
var D='lovehouse';
var card={label:'Love To Your House',dest:D,img:'/hub/lovehouse/card.jpg',hero:'/hub/lovehouse/home.jpg',heading:'Love To Your House',meta:'Our Christmas song, with a dancing snowman'};
var slide={welcome:false,eyebrow:'Merry Christmas from the Olatoyes',title:'Love To Your House',meta:'Our Christmas song, with a dancing snowman',thumb:'/hub/lovehouse/home.jpg',cta:'Play',dest:D,action:'play'};
function has(list){return list.some(function(c){return c.dest===D;});}
g.FOSLoveHouse={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
