/* Cubiverse on Family TV Home: a card after Emma's World and a feature slide after the welcome.
   Each shows from here until it has its own saved row (made the first time it is changed in Control),
   which then decides words, picture, place and hiding. */
(function(g){'use strict';
var card={label:'Cubiverse',dest:'cubiverse',img:'/hub/cubiverse/card.jpg',hero:'/hub/cubiverse/home.jpg',heading:'Cubiverse',meta:'Made by Elsie and Emma. Play together with your phones.'};
var slide={welcome:false,eyebrow:'Made by Elsie and Emma',title:'Cubiverse',meta:'Up to four players. Scan the code with your phone to join.',thumb:'/hub/cubiverse/home.jpg',cta:'Play',dest:'cubiverse',action:null};
function has(list){return list.some(function(c){return c.dest==='cubiverse';});}
g.FOSCubiverseHome={card:card,slide:slide,
 place:function(list,row){if(has(list))return list;var at=list.findIndex(function(c){return c.dest==='emma';});list.splice(at<0?list.length:at+1,0,Object.assign({},card,row));return list;},
 placeSlide:function(list,row){if(has(list))return list;var at=list.length&&list[0].welcome?1:0;
  /* Control already lists the Christmas slide; the TV adds it afterwards, in front. Same order in both. */
  if(list[at]&&list[at].dest==='christmas'&&list[at].action==='atmosphere')at++;list.splice(at,0,Object.assign({},slide,row));return list;}};
})(window);
