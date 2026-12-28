/* Unicorn and Butterfly Land on Family TV Home: a card straight after Home and a feature slide after the welcome.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. */
(function(g){'use strict';
var D='ubland';
var card={label:'Unicorn and Butterfly Land',dest:D,img:'/hub/ubland/card.jpg',hero:'/hub/ubland/home.jpg',heading:'Unicorn and Butterfly Land',meta:'With Elsie and Emma. Have picnics, squish slime and build your own land.'};
var slide={welcome:false,eyebrow:'With Elsie and Emma',title:'Unicorn and Butterfly Land',meta:'Have picnics, squish slime and build your own land. Up to four can play.',thumb:'/hub/ubland/home.jpg',cta:'Play',dest:D,action:null};
function has(list){return list.some(function(c){return c.dest===D;});}
g.FOSUblandHome={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
