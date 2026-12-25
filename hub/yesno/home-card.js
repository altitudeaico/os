/* The Yes No Game on Family TV Home: a card straight after Home and a feature slide after the welcome.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. */
(function(g){'use strict';
var D='yesno';
var card={label:'The Yes No Game',dest:D,img:'/hub/yesno/card.jpg',hero:'/hub/yesno/home.jpg',heading:'The Yes No Game',meta:'Say yes or no and you lose a life. Play with your phones.'};
var slide={welcome:false,eyebrow:'Family game',title:'The Yes No Game',meta:'Say yes or no and you lose a life. Scan the code to join.',thumb:'/hub/yesno/home.jpg',cta:'Play',dest:D,action:null};
function has(list){return list.some(function(c){return c.dest===D;});}
g.FOSYesNoHome={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
