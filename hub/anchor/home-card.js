/* Anchor Still Holds on Family TV Home: a card straight after Home until it has its own saved row in
   home_cards (made the first time it is changed in Control). The artwork shows nobody. */
(function(g){'use strict';
var card={label:'Anchor Still Holds',dest:'anchor',img:'/hub/anchor/card.jpg',hero:'/hub/anchor/home.jpg',heading:'Anchor Still Holds',meta:'Our new Calvary song for 2027'};
g.FOSAnchorCard={card:card,place:function(list,row){
 if(list.some(function(c){return c.dest==='anchor';}))return list;
 var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
