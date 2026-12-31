/* The New Year 2027 card on Family TV Home: straight after Home until it has its own saved row in home_cards
   (made the first time it is changed in Control). The card and its art show nobody. */
(function(g){'use strict';
var D='newyear';
var card={label:'New Year 2027',dest:D,img:'/hub/newyear/card.jpg',hero:'/hub/newyear/home.jpg',heading:'New Year 2027',meta:'Our vision boards and our 2026 film'};
g.FOSNewYearCard={card:card,place:function(list,row){if(list.some(function(c){return c.dest===D;}))return list;var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
