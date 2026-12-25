/* The Louder card on Family TV Home: straight after Home until it has its own saved row in home_cards
   (made the first time it is changed in Control). The card art has no family photos. */
(function(g){'use strict';
var card={label:'Louder',dest:'louder',img:'/hub/louder/card.jpg',hero:'/hub/louder/home.jpg',heading:'Louder',meta:'A song for Funmi, from all of us'};
g.FOSLouderCard={card:card,place:function(list,row){
 if(list.some(function(c){return c.dest==='louder';}))return list;
 var at=list.findIndex(function(c){return c.dest==='home';});list.splice(at+1,0,Object.assign({},card,row));return list;}};
})(window);
